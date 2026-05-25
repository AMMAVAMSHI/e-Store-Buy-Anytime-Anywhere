package com.ecommerce.repository;

import com.ecommerce.entity.Cart;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    /**
     * Load cart with all items, their products, and product images in one query.
     * This prevents LazyInitializationException when serializing cart to JSON
     * and ensures productImageUrl is populated correctly.
     */
    @EntityGraph(attributePaths = {"items", "items.product", "items.product.images"})
    Optional<Cart> findByUserId(Long userId);
}
