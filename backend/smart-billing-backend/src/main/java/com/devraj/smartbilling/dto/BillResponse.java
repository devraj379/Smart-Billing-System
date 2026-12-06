package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillResponse {

    private Long billId;
    private String invoiceNumber;

    private Long customerId;
    private String customerName;

    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal gstAmount;
    private BigDecimal totalAmount;

    private String paymentStatus;
    private String paymentMethod;

    private LocalDateTime billDate;

    private List<BillItemResponse> items;
}