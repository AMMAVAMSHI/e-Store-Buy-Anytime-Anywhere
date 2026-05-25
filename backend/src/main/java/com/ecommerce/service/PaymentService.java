package com.ecommerce.service;

import com.ecommerce.entity.Order;
import com.ecommerce.entity.Transaction;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.TransactionRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final OrderRepository orderRepository;
    private final TransactionRepository transactionRepository;

    @Value("${razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret}")
    private String razorpayKeySecret;

    @Transactional
    public Map<String, Object> createRazorpayOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject options = new JSONObject();
            options.put("amount", order.getTotalAmount().multiply(BigDecimal.valueOf(100)).intValue());
            options.put("currency", "INR");
            options.put("receipt", order.getOrderNumber());

            com.razorpay.Order razorpayOrder = client.orders.create(options);

            Transaction transaction = Transaction.builder()
                    .order(order)
                    .razorpayOrderId(razorpayOrder.get("id"))
                    .amount(order.getTotalAmount())
                    .currency("INR")
                    .status(Transaction.TransactionStatus.INITIATED)
                    .build();
            transactionRepository.save(transaction);

            Map<String, Object> result = new HashMap<>();
            result.put("razorpayOrderId", razorpayOrder.get("id"));
            result.put("amount", razorpayOrder.get("amount"));
            result.put("currency", razorpayOrder.get("currency"));
            result.put("keyId", razorpayKeyId);
            result.put("orderId", orderId);
            return result;
        } catch (RazorpayException e) {
            throw new BadRequestException("Payment initiation failed: " + e.getMessage());
        }
    }

    @Transactional
    public Map<String, Object> verifyPayment(Map<String, Object> data) {
        String razorpayOrderId = (String) data.get("razorpayOrderId");
        String razorpayPaymentId = (String) data.get("razorpayPaymentId");
        String razorpaySignature = (String) data.get("razorpaySignature");

        String generatedSignature = generateSignature(razorpayOrderId + "|" + razorpayPaymentId, razorpayKeySecret);

        Transaction txn = transactionRepository.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        if (generatedSignature.equals(razorpaySignature)) {
            txn.setRazorpayPaymentId(razorpayPaymentId);
            txn.setRazorpaySignature(razorpaySignature);
            txn.setStatus(Transaction.TransactionStatus.SUCCESS);
            transactionRepository.save(txn);

            Order order = txn.getOrder();
            order.setPaymentStatus(Order.PaymentStatus.PAID);
            order.setStatus(Order.OrderStatus.CONFIRMED);
            orderRepository.save(order);
        } else {
            txn.setStatus(Transaction.TransactionStatus.FAILED);
            transactionRepository.save(txn);
            throw new BadRequestException("Payment verification failed");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("orderId", txn.getOrder().getId());
        result.put("orderNumber", txn.getOrder().getOrderNumber());
        return result;
    }

    private String generateSignature(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new RuntimeException("Signature generation failed", e);
        }
    }
}
