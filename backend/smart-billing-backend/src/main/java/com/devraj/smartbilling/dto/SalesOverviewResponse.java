package com.devraj.smartbilling.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesOverviewResponse {

    private LocalDate date;
    private BigDecimal sales;
}