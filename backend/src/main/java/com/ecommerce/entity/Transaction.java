package com.ecommerce.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "transactions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Transaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "transaction", "items", "user", "address", "coupon"})
    private Order order;

    @Column(name = "razorpay_order_id") private String razorpayOrderId;
    @Column(name = "razorpay_payment_id") private String razorpayPaymentId;
    @Column(name = "razorpay_signature") private String razorpaySignature;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal amount;
    private String currency = "INR";
    @Enumerated(EnumType.STRING) private TransactionStatus status = TransactionStatus.INITIATED;
    @Column(name = "payment_method") private String paymentMethod;
    @CreationTimestamp @Column(name = "created_at", updatable = false) private LocalDateTime createdAt;
    @UpdateTimestamp @Column(name = "updated_at") private LocalDateTime updatedAt;

    public enum TransactionStatus { INITIATED, SUCCESS, FAILED, REFUNDED }
}
