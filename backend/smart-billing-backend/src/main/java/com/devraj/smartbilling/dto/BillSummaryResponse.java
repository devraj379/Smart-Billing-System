package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillSummaryResponse {

    private Long billId;
    private String invoiceNumber;

    private Long customerId;
    private String customerName;

    private Long userId;
    private String userName;

    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal gstAmount;
    private BigDecimal totalAmount;

    private String paymentStatus;
    private String paymentMethod;
    private LocalDateTime billDate;
}