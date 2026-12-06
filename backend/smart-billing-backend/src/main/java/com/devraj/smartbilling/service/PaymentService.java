package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.PaymentResponse;
import com.devraj.smartbilling.entity.Bill;
import com.devraj.smartbilling.entity.Payment;
import com.devraj.smartbilling.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(
            PaymentRepository paymentRepository
    ) {
        this.paymentRepository = paymentRepository;
    }

    // ==========================================
    // Get all payments
    // ==========================================

    public List<PaymentResponse> getAllPayments() {

        return paymentRepository
                .findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==========================================
    // Get payment by ID
    // ==========================================

    public PaymentResponse getPaymentById(Long id) {

        Payment payment =
                paymentRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found with id: "
                                                + id
                                )
                        );

        return mapToResponse(payment);
    }


    // ==========================================
    // Get payments by Bill
    // ==========================================

    public List<PaymentResponse> getPaymentsByBill(
            Bill bill
    ) {

        return paymentRepository
                .findByBill(bill)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==========================================
    // Get payments by payment method
    // ==========================================

    public List<PaymentResponse> getPaymentsByMethod(
            String paymentMethod
    ) {

        return paymentRepository
                .findByPaymentMethod(paymentMethod)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==========================================
    // Convert Payment entity to DTO
    // ==========================================

    private PaymentResponse mapToResponse(
            Payment payment
    ) {

        return PaymentResponse.builder()

                .paymentId(
                        payment.getId()
                )

                .invoiceNumber(
                        payment.getBill() != null
                                ? payment.getBill()
                                .getInvoiceNumber()
                                : null
                )

                .paymentMethod(
                        payment.getPaymentMethod()
                )

                .amount(
                        payment.getAmount()
                )

                .paymentDate(
                        payment.getPaymentDate()
                )

                .status(
                        payment.getStatus()
                )

                .build();
    }
}