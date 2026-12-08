package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.DashboardResponse;
import com.devraj.smartbilling.repository.BillRepository;
import com.devraj.smartbilling.repository.CustomerRepository;
import com.devraj.smartbilling.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.devraj.smartbilling.dto.SalesOverviewResponse;
import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import com.devraj.smartbilling.entity.Bill;

import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final BillRepository billRepository;

    public DashboardService(
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            BillRepository billRepository) {

        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.billRepository = billRepository;
    }

    public DashboardResponse getDashboard() {

        long totalProducts = productRepository.count();

        long totalCustomers = customerRepository.count();

        long totalBills = billRepository.count();

        BigDecimal totalSales =
                billRepository.getTotalSales();

        BigDecimal totalUdharDue =
                billRepository.getTotalUdharDue();

        long pendingUdharBills =
                billRepository.countPendingUdharBills();

        LocalDate today = LocalDate.now();

        LocalDateTime start =
                today.atStartOfDay();

        LocalDateTime end =
                today.plusDays(1).atStartOfDay();

        BigDecimal todaySales =
                billRepository.getSalesBetween(start, end);

        long lowStockProducts =
                productRepository
                        .findByQuantityLessThanEqual(5)
                        .size();

        return DashboardResponse.builder()
                .totalProducts(totalProducts)
                .totalCustomers(totalCustomers)
                .totalBills(totalBills)
                .totalSales(totalSales)
                .todaySales(todaySales)
                .totalUdharDue(totalUdharDue)
                .pendingUdharBills(pendingUdharBills)
                .lowStockProducts(lowStockProducts)
                .build();
    }

    public List<SalesOverviewResponse> getSalesOverview() {

        LocalDate today = LocalDate.now();

        LocalDate startDate = today.minusDays(6);

        LocalDateTime start = startDate.atStartOfDay();

        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<Bill> bills =
                billRepository.findByBillDateBetween(start, end);

        Map<LocalDate, BigDecimal> dailySales =
                bills.stream()
                        .filter(bill ->
                                "PAID".equalsIgnoreCase(bill.getPaymentStatus())
                                        || "PARTIAL".equalsIgnoreCase(bill.getPaymentStatus())
                        )
                        .filter(bill ->
                                bill.getBillDate() != null
                        )
                        .collect(Collectors.groupingBy(
                                bill -> bill.getBillDate().toLocalDate(),
                                Collectors.reducing(
                                        BigDecimal.ZERO,
                                        bill -> bill.getPaidAmount() != null
                                                ? bill.getPaidAmount()
                                                : bill.getTotalAmount(),
                                        BigDecimal::add
                                )
                        ));

        return dailySales.entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry ->
                        SalesOverviewResponse.builder()
                                .date(entry.getKey())
                                .sales(entry.getValue())
                                .build()
                )
                .toList();
    }
}