package com.devraj.smartbilling.repository;

import com.devraj.smartbilling.entity.Bill;
import com.devraj.smartbilling.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BillRepository extends JpaRepository<Bill, Long> {

    Optional<Bill> findByInvoiceNumber(String invoiceNumber);

    List<Bill> findByCustomer(Customer customer);

    List<Bill> findByBillDateBetween(
            LocalDateTime startDate,
            LocalDateTime endDate
    );

    long countByPaymentStatus(String paymentStatus);


    // ==========================================
    // Total Sales
    // ==========================================

    @Query("""
        SELECT COALESCE(SUM(COALESCE(b.paidAmount, b.totalAmount)), 0)
        FROM Bill b
        WHERE b.paymentStatus IN ('PAID', 'PARTIAL')
        """)
    BigDecimal getTotalSales();


    // ==========================================
    // Sales Between Dates
    // ==========================================

    @Query("""
        SELECT COALESCE(SUM(COALESCE(b.paidAmount, b.totalAmount)), 0)
        FROM Bill b
        WHERE b.paymentStatus IN ('PAID', 'PARTIAL')
        AND b.billDate >= :start
        AND b.billDate < :end
        """)
    BigDecimal getSalesBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );


    // ==========================================
    // Paid Bills Between Dates
    // ==========================================

    @Query("""
        SELECT COUNT(b)
        FROM Bill b
        WHERE b.paymentStatus = 'PAID'
        AND b.billDate >= :start
        AND b.billDate < :end
        """)
    long countPaidBillsBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );


    // ==========================================
    // GST Between Dates
    // ==========================================

    @Query("""
        SELECT COALESCE(SUM(b.gstAmount), 0)
        FROM Bill b
        WHERE b.paymentStatus = 'PAID'
        AND b.billDate >= :start
        AND b.billDate < :end
        """)
    BigDecimal getGstBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );


    // ==========================================
    // Discount Between Dates
    // ==========================================

    @Query("""
        SELECT COALESCE(SUM(b.discount), 0)
        FROM Bill b
        WHERE b.paymentStatus = 'PAID'
        AND b.billDate >= :start
        AND b.billDate < :end
        """)
    BigDecimal getDiscountBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    // ==========================================
    // Udhar (Credit / Pending Due)
    // ==========================================

    @Query("""
        SELECT COALESCE(SUM(COALESCE(b.dueAmount, 0)), 0)
        FROM Bill b
        WHERE b.paymentStatus IN ('UNPAID', 'PARTIAL')
        """)
    BigDecimal getTotalUdharDue();

    @Query("""
        SELECT COUNT(b)
        FROM Bill b
        WHERE b.paymentStatus IN ('UNPAID', 'PARTIAL')
        """)
    long countPendingUdharBills();

}