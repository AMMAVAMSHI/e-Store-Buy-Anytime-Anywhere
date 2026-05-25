package com.ecommerce.service;

import com.ecommerce.entity.*;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final CouponRepository couponRepository;
    private final ProductRepository productRepository;
    private final EmailService emailService;
    private final UserRepository userRepository;

    @Transactional
    public Order placeOrder(Long userId, Map<String, Object> data) {
        Object addressIdObj = data.get("addressId");
        if (addressIdObj == null) throw new BadRequestException("Address is required");
        Long addressId = Long.valueOf(addressIdObj.toString());

        String paymentMethodStr = (String) data.getOrDefault("paymentMethod", "COD");

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        List<CartItem> activeItems = cart.getItems().stream()
                .filter(i -> !i.isSavedForLater()).toList();
        if (activeItems.isEmpty()) throw new BadRequestException("Cart is empty");

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        BigDecimal subtotal = activeItems.stream()
                .map(i -> i.getProduct().getDiscountedPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discountAmount = BigDecimal.ZERO;
        Coupon coupon = null;

        // Null-safe coupon handling — couponId can be null/missing/"null"
        Object couponIdObj = data.get("couponId");
        if (couponIdObj != null && !"null".equals(couponIdObj.toString()) && !couponIdObj.toString().isBlank()) {
            try {
                Long couponId = Long.valueOf(couponIdObj.toString());
                coupon = couponRepository.findById(couponId).orElse(null);
                if (coupon != null) {
                    if (coupon.getDiscountType() == Coupon.DiscountType.PERCENT) {
                        discountAmount = subtotal.multiply(coupon.getDiscountValue())
                                .divide(BigDecimal.valueOf(100));
                        if (coupon.getMaxDiscount() != null && discountAmount.compareTo(coupon.getMaxDiscount()) > 0)
                            discountAmount = coupon.getMaxDiscount();
                    } else {
                        discountAmount = coupon.getDiscountValue();
                    }
                    coupon.setUsedCount(coupon.getUsedCount() + 1);
                    couponRepository.save(coupon);
                }
            } catch (NumberFormatException ignored) { }
        }

        BigDecimal shippingCharge = subtotal.compareTo(new BigDecimal("500")) >= 0
                ? BigDecimal.ZERO : new BigDecimal("49");
        BigDecimal total = subtotal.subtract(discountAmount).add(shippingCharge);

        Order order = Order.builder()
                .orderNumber("ORD-" + System.currentTimeMillis())
                .user(userRepository.findById(userId).orElseThrow())
                .address(address)
                .coupon(coupon)
                .subtotal(subtotal)
                .discountAmount(discountAmount)
                .shippingCharge(shippingCharge)
                .totalAmount(total)
                .status(Order.OrderStatus.PENDING)
                .paymentMethod(Order.PaymentMethod.valueOf(paymentMethodStr.toUpperCase()))
                .paymentStatus(Order.PaymentStatus.PENDING)
                .build();

        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : activeItems) {
            Product product = cartItem.getProduct();
            if (product.getStockQuantity() < cartItem.getQuantity())
                throw new BadRequestException("Insufficient stock for: " + product.getName());
            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);

            String imageUrl = product.getImages().stream()
                    .filter(ProductImage::isPrimary).findFirst()
                    .map(ProductImage::getImageUrl).orElse(
                    product.getImages().isEmpty() ? "" : product.getImages().get(0).getImageUrl());

            orderItems.add(OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(product.getName())
                    .productImage(imageUrl)
                    .price(product.getDiscountedPrice())
                    .quantity(cartItem.getQuantity())
                    .total(product.getDiscountedPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())))
                    .build());
        }
        order.setItems(orderItems);
        Order saved = orderRepository.save(order);

        if (order.getPaymentMethod() == Order.PaymentMethod.COD) {
            saved.setPaymentStatus(Order.PaymentStatus.PAID);
            saved.setStatus(Order.OrderStatus.CONFIRMED);
            orderRepository.save(saved);
        }

        // Clear only the ordered items from cart
        cart.getItems().removeAll(activeItems);
        cartRepository.save(cart);

        emailService.sendOrderConfirmation(saved.getUser().getEmail(), saved.getOrderNumber(), total);
        return saved;
    }

    public Page<Order> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable);
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    @Transactional
    public Order cancelOrder(Long id, Long userId) {
        Order order = getOrderById(id);
        if (!order.getUser().getId().equals(userId)) throw new BadRequestException("Unauthorized");
        if (order.getStatus() == Order.OrderStatus.SHIPPED ||
                order.getStatus() == Order.OrderStatus.DELIVERED)
            throw new BadRequestException("Cannot cancel at this stage");
        order.setStatus(Order.OrderStatus.CANCELLED);
        order.getItems().forEach(item -> {
            Product p = item.getProduct();
            p.setStockQuantity(p.getStockQuantity() + item.getQuantity());
            productRepository.save(p);
        });
        return orderRepository.save(order);
    }

    @Transactional
    public Order requestReturn(Long id, Long userId) {
        Order order = getOrderById(id);
        if (!order.getUser().getId().equals(userId)) throw new BadRequestException("Unauthorized");
        if (order.getStatus() != Order.OrderStatus.DELIVERED)
            throw new BadRequestException("Return only allowed for delivered orders");
        order.setStatus(Order.OrderStatus.RETURN_REQUESTED);
        return orderRepository.save(order);
    }

    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    @Transactional
    public Order updateOrderStatus(Long id, String status) {
        Order order = getOrderById(id);
        order.setStatus(Order.OrderStatus.valueOf(status.toUpperCase()));
        return orderRepository.save(order);
    }
}
