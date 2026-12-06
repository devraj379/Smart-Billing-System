package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.SalesReportResponse;
import com.devraj.smartbilling.repository.BillRepository;
import org.springframework.stereotype.Service;
import com.devraj.smartbilling.dto.TopProductResponse;
import com.devraj.smartbilling.repository.BillItemRepository;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class ReportService {

    private final BillRepository billRepository;

    private final BillItemRepository billItemRepository;

    public ReportService(
            BillRepository billRepository,
            BillItemRepository billItemRepository) {

        this.billRepository = billRepository;
        this.billItemRepository = billItemRepository;
    }

    public List<TopProductResponse> getTopSellingProducts() {

        return billItemRepository.findTopSellingProducts();
    }

    public SalesReportResponse getDailySales() {

        LocalDate today = LocalDate.now();

        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        return buildReport(start, end);
    }

    public SalesReportResponse getMonthlySales() {

        LocalDate firstDay = LocalDate.now()
                .withDayOfMonth(1);

        LocalDate firstDayNextMonth =
                firstDay.plusMonths(1);

        LocalDateTime start =
                firstDay.atStartOfDay();

        LocalDateTime end =
                firstDayNextMonth.atStartOfDay();

        return buildReport(start, end);
    }

    private SalesReportResponse buildReport(
            LocalDateTime start,
            LocalDateTime end) {

        BigDecimal totalSales =
                billRepository.getSalesBetween(start, end);

        long totalBills =
                billRepository.countPaidBillsBetween(start, end);

        return SalesReportResponse.builder()
                .totalSales(totalSales)
                .totalBills(totalBills)
                .build();
    }

    public SalesReportResponse getSalesBetweenDates(
            LocalDate startDate,
            LocalDate endDate
    ) {

        if (startDate == null || endDate == null) {
            throw new RuntimeException(
                    "Start date and end date are required"
            );
        }

        if (endDate.isBefore(startDate)) {
            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }

        LocalDateTime start =
                startDate.atStartOfDay();

        LocalDateTime end =
                endDate.plusDays(1).atStartOfDay();

        return buildReport(start, end);
    }
}