package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.dto.DashboardResponse;
import com.devraj.smartbilling.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.devraj.smartbilling.dto.SalesOverviewResponse;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:3000")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(
            DashboardService dashboardService) {

        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard() {

        return ResponseEntity.ok(
                dashboardService.getDashboard()
        );
    }

    @GetMapping("/sales")
    public ResponseEntity<List<SalesOverviewResponse>> getSalesOverview() {

        return ResponseEntity.ok(
                dashboardService.getSalesOverview()
        );
    }
}