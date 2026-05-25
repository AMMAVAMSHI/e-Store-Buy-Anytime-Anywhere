package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Wishlist;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.repository.WishlistRepository;
import com.ecommerce.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final SecurityUtil securityUtil;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Wishlist>>> getWishlist() {
        Long userId = securityUtil.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.success(wishlistRepository.findByUserId(userId)));
    }

    @PostMapping("/add/{productId}")
    public ResponseEntity<ApiResponse<Wishlist>> addToWishlist(@PathVariable Long productId) {
        Long userId = securityUtil.getCurrentUserId();
        if (wishlistRepository.existsByUserIdAndProductId(userId, productId))
            throw new BadRequestException("Product already in wishlist");
        Wishlist w = Wishlist.builder()
                .user(userRepository.findById(userId).orElseThrow())
                .product(productRepository.findById(productId)
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found")))
                .build();
        return ResponseEntity.ok(ApiResponse.success("Added to wishlist", wishlistRepository.save(w)));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeFromWishlist(@PathVariable Long productId) {
        Long userId = securityUtil.getCurrentUserId();
        wishlistRepository.deleteByUserIdAndProductId(userId, productId);
        return ResponseEntity.ok(ApiResponse.success("Removed from wishlist", null));
    }
}
