package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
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
    private String customerPhone;

    private Long userId;
    private String userName;

    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal gstAmount;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal dueAmount;
    private LocalDate dueDate;
    private String creditNote;

    private String paymentStatus;
    private String paymentMethod;
    private LocalDateTime billDate;
}