package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Cart;
import com.ecommerce.service.CartService;
import com.ecommerce.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {
    private final CartService cartService;
    private final SecurityUtil securityUtil;

    @GetMapping
    public ResponseEntity<ApiResponse<Cart>> getCart() {
        return ResponseEntity.ok(ApiResponse.success(cartService.getCart(securityUtil.getCurrentUserId())));
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Cart>> addToCart(@RequestBody Map<String, Object> body) {
        Long productId = Long.valueOf(body.get("productId").toString());
        int qty = body.containsKey("quantity") ? Integer.parseInt(body.get("quantity").toString()) : 1;
        return ResponseEntity.ok(ApiResponse.success("Added to cart",
                cartService.addToCart(securityUtil.getCurrentUserId(), productId, qty)));
    }

    @PutMapping("/update/{itemId}")
    public ResponseEntity<ApiResponse<Cart>> updateQty(@PathVariable Long itemId,
                                                        @RequestParam int quantity) {
        return ResponseEntity.ok(ApiResponse.success("Updated",
                cartService.updateQuantity(securityUtil.getCurrentUserId(), itemId, quantity)));
    }

    @DeleteMapping("/remove/{itemId}")
    public ResponseEntity<ApiResponse<Cart>> removeItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.success("Removed",
                cartService.removeFromCart(securityUtil.getCurrentUserId(), itemId)));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        cartService.clearCart(securityUtil.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.success("Cart cleared", null));
    }

    @PostMapping("/apply-coupon")
    public ResponseEntity<ApiResponse<Map<String, Object>>> applyCoupon(@RequestParam String code) {
        return ResponseEntity.ok(ApiResponse.success("Coupon applied",
                cartService.applyCoupon(securityUtil.getCurrentUserId(), code)));
    }
}
