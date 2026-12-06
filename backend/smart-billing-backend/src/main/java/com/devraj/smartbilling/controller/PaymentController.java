package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.dto.PaymentResponse;
import com.devraj.smartbilling.entity.Bill;
import com.devraj.smartbilling.service.BillService;
import com.devraj.smartbilling.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:3000")
public class PaymentController {

    private final PaymentService paymentService;
    private final BillService billService;

    public PaymentController(
            PaymentService paymentService,
            BillService billService) {

        this.paymentService = paymentService;
        this.billService = billService;
    }

    // Get all payments
    @GetMapping
    public ResponseEntity<List<PaymentResponse>> getAllPayments() {

        return ResponseEntity.ok(
                paymentService.getAllPayments()
        );
    }

    // Get payment by ID
    @GetMapping("/{id}")
    public ResponseEntity<PaymentResponse> getPaymentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                paymentService.getPaymentById(id)
        );
    }

    // Get payments for a particular bill
    @GetMapping("/bill/{billId}")
    public ResponseEntity<List<PaymentResponse>> getPaymentsByBill(
            @PathVariable Long billId) {

        Bill bill =
                billService.getBillEntityById(billId);

        return ResponseEntity.ok(
                paymentService.getPaymentsByBill(bill)
        );
    }

    // Get payments by payment method
    @GetMapping("/method/{paymentMethod}")
    public ResponseEntity<List<PaymentResponse>> getPaymentsByMethod(
            @PathVariable String paymentMethod) {

        return ResponseEntity.ok(
                paymentService.getPaymentsByMethod(
                        paymentMethod
                )
        );
    }
}