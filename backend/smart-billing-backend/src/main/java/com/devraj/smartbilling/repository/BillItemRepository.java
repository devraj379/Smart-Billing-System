package com.devraj.smartbilling.repository;

import com.devraj.smartbilling.entity.Bill;
import com.devraj.smartbilling.entity.BillItem;
import com.devraj.smartbilling.dto.TopProductResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BillItemRepository extends JpaRepository<BillItem, Long> {

    List<BillItem> findByBill(Bill bill);

    @Query("""
            SELECT new com.devraj.smartbilling.dto.TopProductResponse(
                bi.product.id,
                bi.product.name,
                SUM(bi.quantity)
            )
            FROM BillItem bi
            WHERE bi.bill.paymentStatus = 'PAID'
              AND bi.product IS NOT NULL
            GROUP BY bi.product.id, bi.product.name
            ORDER BY SUM(bi.quantity) DESC
            """)
    List<TopProductResponse> findTopSellingProducts();
}