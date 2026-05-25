package com.ecommerce.repository;
import com.ecommerce.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Optional<Transaction> findByOrderId(Long orderId);
    Optional<Transaction> findByRazorpayOrderId(String razorpayOrderId);
}
