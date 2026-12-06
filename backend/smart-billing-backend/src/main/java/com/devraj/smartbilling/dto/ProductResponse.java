package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponse {

    private Long id;
    private String name;
    private String sku;
    private String barcode;
    private Long categoryId;
    private String categoryName;

    private BigDecimal price;
    private BigDecimal gst;

    private BigDecimal discount;
    private String discountType;

    private Integer quantity;
    private Integer reorderLevel;
    private String description;

    private LocalDateTime createdAt;
}