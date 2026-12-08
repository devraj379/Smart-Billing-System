package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.dto.BillRequest;
import com.devraj.smartbilling.dto.BillResponse;
import com.devraj.smartbilling.dto.CollectUdharRequest;
import com.devraj.smartbilling.entity.Bill;
import com.devraj.smartbilling.service.BillService;
import com.devraj.smartbilling.dto.BillSummaryResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "http://localhost:3000")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    // Create a new bill
    @PostMapping
    public ResponseEntity<BillResponse> createBill(
            @Valid @RequestBody BillRequest request) {

        BillResponse response = billService.createBill(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all bills
    @GetMapping
    public ResponseEntity<List<BillSummaryResponse>> getAllBills() {
        return ResponseEntity.ok(
                billService.getAllBills()
        );
    }

    // Get bill by ID
    @GetMapping("/{id}")
    public ResponseEntity<BillResponse> getBillById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                billService.getBillById(id)
        );
    }

    // Collect Udhar / pending due payment
    @PostMapping("/{id}/collect-due")
    public ResponseEntity<BillSummaryResponse> collectDuePayment(
            @PathVariable Long id,
            @Valid @RequestBody CollectUdharRequest request) {

        return ResponseEntity.ok(
                billService.collectDuePayment(id, request)
        );
    }

    // Get bill by invoice number
    @GetMapping("/invoice/{invoiceNumber}")
    public ResponseEntity<Bill> getBillByInvoiceNumber(
            @PathVariable String invoiceNumber) {

        return ResponseEntity.ok(
                billService.getBillByInvoiceNumber(invoiceNumber)
        );
    }
}