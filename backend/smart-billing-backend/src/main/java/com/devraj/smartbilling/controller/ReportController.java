package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.dto.SalesReportResponse;
import com.devraj.smartbilling.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.devraj.smartbilling.dto.TopProductResponse;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:3000")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/sales/daily")
    public ResponseEntity<SalesReportResponse> getDailySales() {
        return ResponseEntity.ok(
                reportService.getDailySales()
        );
    }

    @GetMapping("/sales/monthly")
    public ResponseEntity<SalesReportResponse> getMonthlySales() {
        return ResponseEntity.ok(
                reportService.getMonthlySales()
        );
    }

    @GetMapping("/products/top-selling")
    public ResponseEntity<List<TopProductResponse>> getTopSellingProducts() {

        return ResponseEntity.ok(
                reportService.getTopSellingProducts()
        );
    }

    @GetMapping("/sales/range")
    public ResponseEntity<SalesReportResponse> getSalesBetweenDates(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate
    ) {

        return ResponseEntity.ok(
                reportService.getSalesBetweenDates(
                        startDate,
                        endDate
                )
        );
    }
}