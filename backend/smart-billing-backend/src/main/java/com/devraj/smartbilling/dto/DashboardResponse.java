package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardResponse {

    private long totalProducts;
    private long totalCustomers;
    private long totalBills;

    private BigDecimal totalSales;
    private BigDecimal todaySales;
    private BigDecimal totalUdharDue;
    private long pendingUdharBills;

    private long lowStockProducts;
}