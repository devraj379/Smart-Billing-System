package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesReportResponse {

    private BigDecimal totalSales;
    private long totalBills;
}