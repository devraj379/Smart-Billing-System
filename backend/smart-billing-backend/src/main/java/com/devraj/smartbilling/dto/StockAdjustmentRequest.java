package com.devraj.smartbilling.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StockAdjustmentRequest {

    @NotNull
    private Long productId;

    @NotNull
    @Min(0)
    private Integer newQuantity;

    private String reason;
}