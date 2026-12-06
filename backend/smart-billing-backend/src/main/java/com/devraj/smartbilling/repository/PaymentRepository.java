package com.devraj.smartbilling.repository;

import com.devraj.smartbilling.entity.Bill;
import com.devraj.smartbilling.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByBill(Bill bill);

    List<Payment> findByPaymentMethod(String paymentMethod);
}