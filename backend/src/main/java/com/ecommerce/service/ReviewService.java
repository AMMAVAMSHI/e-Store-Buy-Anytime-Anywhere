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
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public Page<Review> getProductReviews(Long productId, Pageable pageable) {
        return reviewRepository.findByProductId(productId, pageable);
    }

    @Transactional
    public Review addReview(Long userId, Long productId, int rating, String title, String comment) {
        if (reviewRepository.findByUserIdAndProductId(userId, productId).isPresent())
            throw new BadRequestException("You have already reviewed this product");

        User user = userRepository.findById(userId).orElseThrow();
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        Review review = Review.builder()
                .user(user).product(product)
                .rating(rating).title(title).comment(comment)
                .build();
        reviewRepository.save(review);

        // Update average rating
        Double avg = reviewRepository.getAverageRating(productId);
        long count = reviewRepository.countByProductId(productId);
        product.setAverageRating(avg != null ? BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        product.setTotalReviews((int) count);
        productRepository.save(product);

        return review;
    }

    @Transactional
    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        if (!review.getUser().getId().equals(userId))
            throw new BadRequestException("Unauthorized to delete this review");
        reviewRepository.delete(review);

        Double avg = reviewRepository.getAverageRating(review.getProduct().getId());
        long count = reviewRepository.countByProductId(review.getProduct().getId());
        Product product = review.getProduct();
        product.setAverageRating(avg != null ? BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        product.setTotalReviews((int) count);
        productRepository.save(product);
    }
}
