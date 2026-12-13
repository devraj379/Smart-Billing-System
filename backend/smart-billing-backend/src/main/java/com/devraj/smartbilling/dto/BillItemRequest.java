package com.devraj.smartbilling.dto;

import com.devraj.smartbilling.entity.DiscountType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BillItemRequest {

    // Null when billing an unlisted/custom shop item directly at POS
    private Long productId;

    @Size(max = 150)
    private String customName;

    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal customPrice;

    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal discount;

    private DiscountType discountType;

    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal gst;

    @NotNull
    @Min(1)
    private Integer quantity;
}