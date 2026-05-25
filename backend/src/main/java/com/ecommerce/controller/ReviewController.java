package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Review;
import com.ecommerce.service.ReviewService;
import com.ecommerce.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {
    private final ReviewService reviewService;
    private final SecurityUtil securityUtil;

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<Page<Review>>> getProductReviews(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getProductReviews(productId, PageRequest.of(page, size))));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Review>> addReview(@RequestBody Map<String, Object> body) {
        Long productId = Long.valueOf(body.get("productId").toString());
        int rating = Integer.parseInt(body.get("rating").toString());
        String comment = (String) body.get("comment");
        String title = (String) body.get("title");
        return ResponseEntity.ok(ApiResponse.success("Review added",
                reviewService.addReview(securityUtil.getCurrentUserId(), productId, rating, title, comment)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id, securityUtil.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.success("Review deleted", null));
    }
}
