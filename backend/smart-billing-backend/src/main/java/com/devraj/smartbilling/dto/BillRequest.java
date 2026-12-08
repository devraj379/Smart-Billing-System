package com.devraj.smartbilling.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import com.devraj.smartbilling.entity.DiscountType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;


@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BillRequest {

    @NotNull
    private Long customerId;

    @NotNull
    private Long userId;

    @Min(0)
    private BigDecimal discount = BigDecimal.ZERO;


    @NotNull
    private DiscountType discountType = DiscountType.FIXED;

    @NotNull
    private String paymentMethod;

    @Min(0)
    private BigDecimal paidAmount;

    private LocalDate dueDate;

    private String creditNote;

    @NotNull
    @Valid
    private List<BillItemRequest> items;
}