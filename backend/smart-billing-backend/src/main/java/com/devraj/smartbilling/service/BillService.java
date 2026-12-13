package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.BillItemRequest;
import com.devraj.smartbilling.dto.BillItemResponse;
import com.devraj.smartbilling.dto.BillRequest;
import com.devraj.smartbilling.dto.BillResponse;
import com.devraj.smartbilling.dto.BillSummaryResponse;
import com.devraj.smartbilling.dto.CollectUdharRequest;
import com.devraj.smartbilling.entity.*;
import com.devraj.smartbilling.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.devraj.smartbilling.entity.DiscountType;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class BillService {

    private final BillRepository billRepository;
    private final BillItemRepository billItemRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PaymentRepository paymentRepository;
    private final InventoryRepository inventoryRepository;

    public BillService(
            BillRepository billRepository,
            BillItemRepository billItemRepository,
            CustomerRepository customerRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            PaymentRepository paymentRepository,
            InventoryRepository inventoryRepository) {

        this.billRepository = billRepository;
        this.billItemRepository = billItemRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.paymentRepository = paymentRepository;
        this.inventoryRepository = inventoryRepository;
    }

    private BigDecimal effectivePaidAmount(Bill bill) {
        if (bill.getPaidAmount() != null) {
            return bill.getPaidAmount();
        }
        return "PAID".equalsIgnoreCase(bill.getPaymentStatus())
                ? bill.getTotalAmount()
                : BigDecimal.ZERO;
    }

    private BigDecimal effectiveDueAmount(Bill bill) {
        if (bill.getDueAmount() != null) {
            return bill.getDueAmount();
        }
        return "PAID".equalsIgnoreCase(bill.getPaymentStatus())
                ? BigDecimal.ZERO
                : bill.getTotalAmount();
    }

    private BillSummaryResponse mapToSummaryResponse(Bill bill) {

        List<Payment> payments = paymentRepository.findByBill(bill);
        String defaultMethod = "UNPAID".equalsIgnoreCase(bill.getPaymentStatus())
                ? "UDHAR"
                : "CASH";
        String paymentMethod = payments.isEmpty()
                ? defaultMethod
                : payments.get(payments.size() - 1).getPaymentMethod();

        return BillSummaryResponse.builder()
                .billId(bill.getId())
                .invoiceNumber(bill.getInvoiceNumber())

                .customerId(
                        bill.getCustomer() != null
                                ? bill.getCustomer().getId()
                                : null
                )

                .customerName(
                        bill.getCustomer() != null
                                ? bill.getCustomer().getName()
                                : null
                )

                .customerPhone(
                        bill.getCustomer() != null
                                ? bill.getCustomer().getPhone()
                                : null
                )

                .userId(
                        bill.getUser() != null
                                ? bill.getUser().getId()
                                : null
                )

                .userName(
                        bill.getUser() != null
                                ? bill.getUser().getName()
                                : null
                )

                .subtotal(bill.getSubtotal())
                .discount(bill.getDiscount())
                .gstAmount(bill.getGstAmount())
                .totalAmount(bill.getTotalAmount())
                .paidAmount(effectivePaidAmount(bill))
                .dueAmount(effectiveDueAmount(bill))
                .dueDate(bill.getDueDate())
                .creditNote(bill.getCreditNote())
                .paymentStatus(bill.getPaymentStatus())
                .paymentMethod(paymentMethod)
                .billDate(bill.getBillDate())
                .build();
    }

    @Transactional
    public BillResponse createBill(BillRequest request) {

        // 1. Validate customer
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() ->
                        new RuntimeException("Customer not found with id: "
                                + request.getCustomerId()));

        // 2. Validate user
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() ->
                        new RuntimeException("User not found with id: "
                                + request.getUserId()));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new RuntimeException("Bill must contain at least one item");
        }

        // 3. Create bill number
        String invoiceNumber = generateInvoiceNumber();

        // 4. Prepare bill
        Bill bill = new Bill();

        bill.setInvoiceNumber(invoiceNumber);
        bill.setCustomer(customer);
        bill.setUser(user);
        bill.setDiscount(
                request.getDiscount() != null
                        ? request.getDiscount()
                        : BigDecimal.ZERO
        );
        bill.setPaymentStatus("PAID");

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal gstAmount = BigDecimal.ZERO;

        List<BillItem> billItems = new ArrayList<>();

        // 5. Process each item (catalog product OR direct unlisted POS item)
        for (BillItemRequest itemRequest : request.getItems()) {
            int requestedQuantity = itemRequest.getQuantity() != null
                    ? itemRequest.getQuantity()
                    : 0;
            if (requestedQuantity <= 0) {
                throw new RuntimeException("Quantity must be greater than zero");
            }

            BillItem billItem = itemRequest.getProductId() != null
                    ? processCatalogItem(itemRequest.getProductId(), requestedQuantity, invoiceNumber)
                    : processCustomItem(itemRequest, requestedQuantity);

            billItem.setBill(bill);
            billItems.add(billItem);

            BigDecimal itemSubtotal = billItem.getPrice()
                    .multiply(BigDecimal.valueOf(requestedQuantity));
            BigDecimal itemGst = billItem.getTotal().subtract(itemSubtotal);

            subtotal = subtotal.add(itemSubtotal);
            gstAmount = gstAmount.add(itemGst);
        }

        // 10. Validate discount
        BigDecimal requestedDiscount =
                request.getDiscount() != null
                        ? request.getDiscount()
                        : BigDecimal.ZERO;

        if (requestedDiscount.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException(
                    "Discount cannot be negative"
            );
        }

        BigDecimal billAmountBeforeDiscount =
                subtotal.add(gstAmount);

        BigDecimal discountAmount =
                BigDecimal.ZERO;

        DiscountType discountType =
                request.getDiscountType() != null
                        ? request.getDiscountType()
                        : DiscountType.NONE;

        switch (discountType) {

            case PERCENTAGE:

                if (requestedDiscount.compareTo(
                        BigDecimal.valueOf(100)
                ) > 0) {

                    throw new RuntimeException(
                            "Percentage discount cannot exceed 100%"
                    );
                }

                discountAmount =
                        billAmountBeforeDiscount
                                .multiply(requestedDiscount)
                                .divide(
                                        BigDecimal.valueOf(100),
                                        2,
                                        RoundingMode.HALF_UP
                                );

                break;


            case FIXED:

                discountAmount = requestedDiscount;

                break;


            case NONE:

            default:

                discountAmount = BigDecimal.ZERO;

                break;
        }

        if (discountAmount.compareTo(
                billAmountBeforeDiscount
        ) > 0) {

            throw new RuntimeException(
                    "Discount cannot be greater than the bill amount"
            );
        }

        // 11. Calculate total
        BigDecimal totalAmount =
                billAmountBeforeDiscount
                        .subtract(discountAmount)
                        .setScale(
                                2,
                                RoundingMode.HALF_UP
                        );

        bill.setSubtotal(
                subtotal.setScale(2, RoundingMode.HALF_UP)
        );

        bill.setGstAmount(
                gstAmount.setScale(2, RoundingMode.HALF_UP)
        );

        bill.setDiscount(
                discountAmount.setScale(
                        2,
                        RoundingMode.HALF_UP
                )
        );

        bill.setTotalAmount(totalAmount);

        // Determine paid vs Udhar (due) amounts cleanly
        boolean isFullUdharMethod = "UDHAR".equalsIgnoreCase(request.getPaymentMethod());
        BigDecimal actualPaid;
        if (isFullUdharMethod && request.getPaidAmount() == null) {
            actualPaid = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        } else if (request.getPaidAmount() != null) {
            actualPaid = request.getPaidAmount().setScale(2, RoundingMode.HALF_UP);
        } else {
            actualPaid = totalAmount;
        }

        if (actualPaid.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Paid amount cannot be negative");
        }
        if (actualPaid.compareTo(totalAmount) > 0) {
            throw new RuntimeException("Paid amount cannot exceed total bill amount");
        }

        BigDecimal dueAmount = totalAmount.subtract(actualPaid).setScale(2, RoundingMode.HALF_UP);
        if (dueAmount.compareTo(BigDecimal.ZERO) > 0
                && (customer.getPhone() == null || customer.getPhone().isBlank())) {
            throw new RuntimeException("Customer phone number is required for Udhar bills");
        }

        String paymentStatus;
        if (dueAmount.compareTo(BigDecimal.ZERO) == 0) {
            paymentStatus = "PAID";
        } else if (actualPaid.compareTo(BigDecimal.ZERO) > 0) {
            paymentStatus = "PARTIAL";
        } else {
            paymentStatus = "UNPAID";
        }

        bill.setPaidAmount(actualPaid);
        bill.setDueAmount(dueAmount);
        bill.setPaymentStatus(paymentStatus);
        bill.setDueDate(dueAmount.compareTo(BigDecimal.ZERO) > 0 ? request.getDueDate() : null);
        bill.setCreditNote(
                request.getCreditNote() != null && !request.getCreditNote().isBlank()
                        ? request.getCreditNote().trim()
                        : null
        );

        // 12. Save bill
        Bill savedBill = billRepository.save(bill);

        // 13. Save bill items
        for (BillItem billItem : billItems) {
            billItem.setBill(savedBill);
        }

        billItemRepository.saveAll(billItems);

        // 14. Record actual payment received (skip when 0 paid on full Udhar)
        Payment payment = null;
        if (actualPaid.compareTo(BigDecimal.ZERO) > 0) {
            payment = new Payment();
            payment.setBill(savedBill);
            payment.setPaymentMethod(isFullUdharMethod ? "CASH" : request.getPaymentMethod());
            payment.setAmount(actualPaid);
            payment.setStatus("SUCCESS");
            paymentRepository.save(payment);
        }

        // 15. Build response
        return buildBillResponse(savedBill, billItems, payment);
    }

    private BillItem processCatalogItem(
            Long productId,
            int requestedQuantity,
            String invoiceNumber) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        if (product.getQuantity() < requestedQuantity) {
            throw new RuntimeException(
                    "Insufficient stock for product: " + product.getName()
                            + ". Available: " + product.getQuantity()
            );
        }

        BigDecimal gstRate = product.getGst() != null ? product.getGst() : BigDecimal.ZERO;
        BillItem billItem = buildDiscountedBillItem(
                product,
                null,
                product.getName(),
                requestedQuantity,
                product.getPrice(),
                product.getDiscount(),
                product.getDiscountType(),
                gstRate
        );

        // Update catalog stock & write inventory movement
        product.setQuantity(product.getQuantity() - requestedQuantity);
        productRepository.save(product);

        Inventory inventory = new Inventory();
        inventory.setProduct(product);
        inventory.setQuantity(requestedQuantity);
        inventory.setType("SALE");
        inventory.setReference(invoiceNumber);
        inventoryRepository.save(inventory);

        return billItem;
    }

    private BillItem processCustomItem(BillItemRequest itemRequest, int requestedQuantity) {
        String customName = itemRequest.getCustomName() != null
                ? itemRequest.getCustomName().trim()
                : "";
        if (customName.isBlank()) {
            throw new RuntimeException("Item name is required for an unlisted item");
        }

        BigDecimal customPrice = itemRequest.getCustomPrice();
        if (customPrice == null || customPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Valid non-negative price is required for: " + customName);
        }

        BigDecimal gstRate = itemRequest.getGst() != null ? itemRequest.getGst() : BigDecimal.ZERO;
        if (gstRate.compareTo(BigDecimal.ZERO) < 0 || gstRate.compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new RuntimeException("GST must be between 0% and 100% for: " + customName);
        }

        return buildDiscountedBillItem(
                null,
                customName,
                customName,
                requestedQuantity,
                customPrice,
                itemRequest.getDiscount(),
                itemRequest.getDiscountType(),
                gstRate
        );
    }

    private BillItem buildDiscountedBillItem(
            Product product,
            String customProductName,
            String displayName,
            int quantity,
            BigDecimal originalPrice,
            BigDecimal rawDiscount,
            DiscountType rawDiscountType,
            BigDecimal gstRate) {

        BigDecimal itemDiscount = rawDiscount != null ? rawDiscount : BigDecimal.ZERO;
        if (itemDiscount.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Discount cannot be negative for: " + displayName);
        }

        DiscountType discountType = rawDiscountType != null ? rawDiscountType : DiscountType.NONE;
        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal unitPriceAfterDiscount = originalPrice;

        switch (discountType) {
            case PERCENTAGE -> {
                if (itemDiscount.compareTo(BigDecimal.ZERO) > 0) {
                    if (itemDiscount.compareTo(BigDecimal.valueOf(100)) > 0) {
                        throw new RuntimeException(
                                "Product percentage discount cannot exceed 100% for: " + displayName
                        );
                    }
                    discountAmount = originalPrice
                            .multiply(itemDiscount)
                            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    unitPriceAfterDiscount = originalPrice.subtract(discountAmount);
                }
            }
            case FIXED -> {
                discountAmount = itemDiscount;
                unitPriceAfterDiscount = originalPrice.subtract(discountAmount);
            }
            case NONE -> {
                discountAmount = BigDecimal.ZERO;
                unitPriceAfterDiscount = originalPrice;
            }
        }

        if (unitPriceAfterDiscount.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException(
                    "Discount cannot be greater than product price for: " + displayName
            );
        }

        return buildFinalizedBillItem(
                product,
                customProductName,
                quantity,
                originalPrice,
                itemDiscount,
                discountType,
                discountAmount,
                unitPriceAfterDiscount,
                gstRate
        );
    }

    private BillItem buildFinalizedBillItem(
            Product product,
            String customProductName,
            int quantity,
            BigDecimal originalPrice,
            BigDecimal discount,
            DiscountType discountType,
            BigDecimal discountAmount,
            BigDecimal unitPriceAfterDiscount,
            BigDecimal gstRate) {

        BigDecimal normalizedOriginal = originalPrice.setScale(2, RoundingMode.HALF_UP);
        BigDecimal normalizedDiscount = discount.setScale(2, RoundingMode.HALF_UP);
        BigDecimal normalizedDiscountAmount = discountAmount.setScale(2, RoundingMode.HALF_UP);
        BigDecimal normalizedSellingPrice = unitPriceAfterDiscount.setScale(2, RoundingMode.HALF_UP);
        BigDecimal normalizedGst = gstRate.setScale(2, RoundingMode.HALF_UP);

        BigDecimal itemSubtotal = normalizedSellingPrice.multiply(BigDecimal.valueOf(quantity));
        BigDecimal itemGst = itemSubtotal
                .multiply(normalizedGst)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal itemTotal = itemSubtotal.add(itemGst).setScale(2, RoundingMode.HALF_UP);

        BillItem billItem = new BillItem();
        billItem.setProduct(product);
        billItem.setCustomProductName(customProductName);
        billItem.setQuantity(quantity);
        billItem.setOriginalPrice(normalizedOriginal);
        billItem.setDiscount(normalizedDiscount);
        billItem.setDiscountType(discountType);
        billItem.setDiscountAmount(normalizedDiscountAmount);
        billItem.setPrice(normalizedSellingPrice);
        billItem.setGst(normalizedGst);
        billItem.setTotal(itemTotal);
        return billItem;
    }

    private String generateInvoiceNumber() {

        String timestamp = LocalDateTime.now()
                .format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));

        return "INV-" + timestamp;
    }

    private BillResponse buildBillResponse(
            Bill bill,
            List<BillItem> billItems,
            Payment payment) {

        List<BillItemResponse> itemResponses = new ArrayList<>();

        for (BillItem item : billItems) {
            Long itemProductId = item.getProduct() != null ? item.getProduct().getId() : null;
            String itemProductName = item.getProduct() != null
                    ? item.getProduct().getName()
                    : item.getCustomProductName();

            BillItemResponse response =
                    BillItemResponse.builder()
                            .productId(itemProductId)
                            .productName(itemProductName)
                            .quantity(item.getQuantity())

                            .originalPrice(
                                    item.getOriginalPrice()
                            )

                            .discount(
                                    item.getDiscount()
                            )

                            .discountType(
                                    item.getDiscountType() != null
                                            ? item.getDiscountType().name()
                                            : "NONE"
                            )

                            .discountAmount(
                                    item.getDiscountAmount()
                            )

                            .price(
                                    item.getPrice()
                            )

                            .gst(
                                    item.getGst()
                            )

                            .total(
                                    item.getTotal()
                            )

                            .build();

            itemResponses.add(response);
        }

        return BillResponse.builder()
                .billId(bill.getId())
                .invoiceNumber(bill.getInvoiceNumber())
                .customerId(bill.getCustomer().getId())
                .customerName(bill.getCustomer().getName())
                .customerPhone(bill.getCustomer().getPhone())
                .subtotal(bill.getSubtotal())
                .discount(bill.getDiscount())
                .gstAmount(bill.getGstAmount())
                .totalAmount(bill.getTotalAmount())
                .paidAmount(effectivePaidAmount(bill))
                .dueAmount(effectiveDueAmount(bill))
                .dueDate(bill.getDueDate())
                .creditNote(bill.getCreditNote())
                .paymentStatus(bill.getPaymentStatus())
                .paymentMethod(
                        payment != null
                                ? payment.getPaymentMethod()
                                : ("UNPAID".equalsIgnoreCase(bill.getPaymentStatus())
                                        ? "UDHAR"
                                        : null)
                )
                .billDate(bill.getBillDate())
                .items(itemResponses)
                .build();
    }

    public List<BillSummaryResponse> getAllBills() {

        return billRepository.findAll()
                .stream()
                .map(this::mapToSummaryResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BillResponse getBillById(Long id) {

        Bill bill = billRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Bill not found with id: " + id
                        ));

        List<BillItem> billItems =
                billItemRepository.findAll()
                        .stream()
                        .filter(item ->
                                item.getBill() != null
                                        && item.getBill().getId().equals(id)
                        )
                        .toList();

        List<Payment> payments = paymentRepository.findByBill(bill);
        Payment payment = payments.isEmpty()
                ? null
                : payments.get(payments.size() - 1);

        return buildBillResponse(
                bill,
                billItems,
                payment
        );
    }

    @Transactional
    public BillSummaryResponse collectDuePayment(
            Long billId,
            CollectUdharRequest request) {

        Bill bill = billRepository.findById(billId)
                .orElseThrow(() ->
                        new RuntimeException("Bill not found with id: " + billId));

        BigDecimal currentDue = effectiveDueAmount(bill);
        if (currentDue.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("This bill has no pending Udhar balance.");
        }

        BigDecimal payAmount = request.getAmount().setScale(2, RoundingMode.HALF_UP);
        if (payAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Payment amount must be greater than zero.");
        }
        if (payAmount.compareTo(currentDue) > 0) {
            throw new RuntimeException("Payment amount cannot exceed pending due of ₹" + currentDue);
        }

        BigDecimal newPaidAmount = effectivePaidAmount(bill).add(payAmount).setScale(2, RoundingMode.HALF_UP);
        BigDecimal newDueAmount = currentDue.subtract(payAmount).setScale(2, RoundingMode.HALF_UP);

        bill.setPaidAmount(newPaidAmount);
        bill.setDueAmount(newDueAmount);
        bill.setPaymentStatus(
                newDueAmount.compareTo(BigDecimal.ZERO) == 0 ? "PAID" : "PARTIAL"
        );

        Bill savedBill = billRepository.save(bill);

        Payment payment = new Payment();
        payment.setBill(savedBill);
        payment.setPaymentMethod(request.getPaymentMethod().trim().toUpperCase());
        payment.setAmount(payAmount);
        payment.setStatus("SUCCESS");
        paymentRepository.save(payment);

        return mapToSummaryResponse(savedBill);
    }

    public Bill getBillEntityById(Long id) {

        return billRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Bill not found with id: " + id
                        ));
    }

    public Bill getBillByInvoiceNumber(String invoiceNumber) {
        return billRepository.findByInvoiceNumber(invoiceNumber)
                .orElseThrow(() ->
                        new RuntimeException("Bill not found with invoice: "
                                + invoiceNumber));
    }

    public List<Bill> getBillsByCustomer(Customer customer) {
        return billRepository.findByCustomer(customer);
    }

    public List<Bill> getBillsBetweenDates(
            LocalDateTime startDate,
            LocalDateTime endDate) {

        return billRepository.findByBillDateBetween(
                startDate,
                endDate
        );
    }


}