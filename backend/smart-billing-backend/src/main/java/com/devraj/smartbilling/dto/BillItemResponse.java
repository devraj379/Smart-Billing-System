package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillItemResponse {

    private Long productId;
    private String productName;

    private Integer quantity;

    private BigDecimal originalPrice;

    private BigDecimal discount;
    private String discountType;
    private BigDecimal discountAmount;

    private BigDecimal price;
    private BigDecimal gst;
    private BigDecimal total;
}