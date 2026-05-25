package com.ecommerce.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "addresses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Address {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Column(name = "full_name", nullable = false) private String fullName;
    @Column(nullable = false) private String phone;
    @Column(name = "address_line1", nullable = false) private String addressLine1;
    @Column(name = "address_line2") private String addressLine2;
    @Column(nullable = false) private String city;
    @Column(nullable = false) private String state;
    @Column(name = "zip_code", nullable = false) private String zipCode;
    private String country = "India";
    @Column(name = "is_default") private boolean isDefault = false;
}
