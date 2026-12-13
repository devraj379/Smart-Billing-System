package com.devraj.smartbilling.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "bill_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bill_id", nullable = false)
    private Bill bill;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = true)
    private Product product;

    // Populated when billing an unlisted/custom item directly in POS without a Product SKU
    @Column(name = "custom_product_name", length = 150)
    private String customProductName;

    @Column(nullable = false)
    private Integer quantity;

    // Original product price before product discount
    @Column(name = "original_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal originalPrice;

    // Discount value configured in Product
    // Example: 15 for 15% or 50 for ₹50
    @Column(precision = 10, scale = 2)
    private BigDecimal discount;

    // NONE / PERCENTAGE / FIXED
    @Enumerated(EnumType.STRING)
    @Column(name = "discount_type", nullable = false, length = 20)
    private DiscountType discountType;

    // Actual discount amount in rupees
    // Example: ₹74.85 for 15% of ₹499
    @Column(name = "discount_amount", precision = 10, scale = 2)
    private BigDecimal discountAmount;

    // Final unit price after product discount
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(precision = 5, scale = 2)
    private BigDecimal gst;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;
}