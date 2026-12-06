package com.devraj.smartbilling.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopProductResponse {

    private Long productId;
    private String productName;
    private Long totalQuantitySold;
}