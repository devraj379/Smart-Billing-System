package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.BillItemRequest;
import com.devraj.smartbilling.dto.BillItemResponse;
import com.devraj.smartbilling.dto.BillRequest;
import com.devraj.smartbilling.dto.BillResponse;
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
import com.devraj.smartbilling.dto.BillSummaryResponse;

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

    private BillSummaryResponse mapToSummaryResponse(Bill bill) {

        String paymentMethod = paymentRepository.findByBill(bill)
                .stream()
                .findFirst()
                .map(Payment::getPaymentMethod)
                .orElse("CASH");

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

        // 5. Process each product
        for (BillItemRequest itemRequest : request.getItems()) {

            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Product not found with id: "
                                            + itemRequest.getProductId()
                            ));

            int requestedQuantity = itemRequest.getQuantity();

            if (requestedQuantity <= 0) {
                throw new RuntimeException(
                        "Quantity must be greater than zero for product: "
                                + product.getName()
                );
            }

            // 6. Check stock
            if (product.getQuantity() < requestedQuantity) {
                throw new RuntimeException(
                        "Insufficient stock for product: "
                                + product.getName()
                                + ". Available: "
                                + product.getQuantity()
                );
            }

            // 6. Calculate product discount
            // 6. Calculate product discount

            BigDecimal originalPrice =
                    product.getPrice();

            BigDecimal productDiscount =
                    product.getDiscount() != null
                            ? product.getDiscount()
                            : BigDecimal.ZERO;

            DiscountType productDiscountType =
                    product.getDiscountType() != null
                            ? product.getDiscountType()
                            : DiscountType.NONE;

            BigDecimal productDiscountAmount =
                    BigDecimal.ZERO;

            BigDecimal unitPriceAfterDiscount =
                    originalPrice;


            switch (productDiscountType) {

                case PERCENTAGE:

                    if (productDiscount.compareTo(
                            BigDecimal.ZERO
                    ) > 0) {

                        if (productDiscount.compareTo(
                                BigDecimal.valueOf(100)
                        ) > 0) {

                            throw new RuntimeException(
                                    "Product percentage discount cannot exceed 100% for: "
                                            + product.getName()
                            );
                        }

                        productDiscountAmount =
                                originalPrice
                                        .multiply(productDiscount)
                                        .divide(
                                                BigDecimal.valueOf(100),
                                                2,
                                                RoundingMode.HALF_UP
                                        );

                        unitPriceAfterDiscount =
                                originalPrice.subtract(
                                        productDiscountAmount
                                );
                    }

                    break;


                case FIXED:

                    productDiscountAmount =
                            productDiscount;

                    unitPriceAfterDiscount =
                            originalPrice.subtract(
                                    productDiscountAmount
                            );

                    break;


                case NONE:

                default:

                    productDiscountAmount =
                            BigDecimal.ZERO;

                    unitPriceAfterDiscount =
                            originalPrice;

                    break;
            }


// Prevent negative selling price

            if (
                    unitPriceAfterDiscount.compareTo(
                            BigDecimal.ZERO
                    ) < 0
            ) {

                throw new RuntimeException(
                        "Discount cannot be greater than product price for: "
                                + product.getName()
                );
            }


// Normalize values

            originalPrice =
                    originalPrice.setScale(
                            2,
                            RoundingMode.HALF_UP
                    );

            productDiscount =
                    productDiscount.setScale(
                            2,
                            RoundingMode.HALF_UP
                    );

            productDiscountAmount =
                    productDiscountAmount.setScale(
                            2,
                            RoundingMode.HALF_UP
                    );

            unitPriceAfterDiscount =
                    unitPriceAfterDiscount.setScale(
                            2,
                            RoundingMode.HALF_UP
                    );



// Calculate item subtotal

            BigDecimal itemSubtotal =
                    unitPriceAfterDiscount
                            .multiply(
                                    BigDecimal.valueOf(
                                            requestedQuantity
                                    )
                            );


// GST

            BigDecimal gstRate =
                    product.getGst() != null
                            ? product.getGst()
                            : BigDecimal.ZERO;

            BigDecimal itemGst =
                    itemSubtotal
                            .multiply(gstRate)
                            .divide(
                                    BigDecimal.valueOf(100),
                                    2,
                                    RoundingMode.HALF_UP
                            );


// Final item total

            BigDecimal itemTotal =
                    itemSubtotal.add(itemGst);


// Add to bill totals

            subtotal =
                    subtotal.add(itemSubtotal);

            gstAmount =
                    gstAmount.add(itemGst);


// Create BillItem

            BillItem billItem =
                    new BillItem();

            billItem.setBill(bill);

            billItem.setProduct(product);

            billItem.setQuantity(
                    requestedQuantity
            );


// Original price before product discount
            billItem.setOriginalPrice(
                    originalPrice
            );


// Product discount value
// Example: 15 for 15%
            billItem.setDiscount(
                    productDiscount
            );


// Product discount type
// NONE / PERCENTAGE / FIXED
            billItem.setDiscountType(
                    productDiscountType
            );


// Actual discount amount in rupees
// Example: ₹74.85
            billItem.setDiscountAmount(
                    productDiscountAmount
            );


// Final selling price after product discount
            billItem.setPrice(
                    unitPriceAfterDiscount
            );


// GST
            billItem.setGst(
                    gstRate
            );


// Final item total
            billItem.setTotal(
                    itemTotal.setScale(
                            2,
                            RoundingMode.HALF_UP
                    )
            );


            billItems.add(billItem);



            // 8. Reduce product stock
            product.setQuantity(
                    product.getQuantity() - requestedQuantity
            );

            productRepository.save(product);

            // 9. Inventory SALE record
            Inventory inventory = new Inventory();

            inventory.setProduct(product);
            inventory.setQuantity(requestedQuantity);
            inventory.setType("SALE");
            inventory.setReference(invoiceNumber);

            inventoryRepository.save(inventory);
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

        // 12. Save bill
        Bill savedBill = billRepository.save(bill);

        // 13. Save bill items
        for (BillItem billItem : billItems) {
            billItem.setBill(savedBill);
        }

        billItemRepository.saveAll(billItems);

        // 14. Create payment
        Payment payment = new Payment();

        payment.setBill(savedBill);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setAmount(totalAmount);
        payment.setStatus("SUCCESS");

        paymentRepository.save(payment);

        // 15. Build response
        return buildBillResponse(savedBill, billItems, payment);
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

            BillItemResponse response =
                    BillItemResponse.builder()
                            .productId(item.getProduct().getId())
                            .productName(item.getProduct().getName())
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
                .subtotal(bill.getSubtotal())
                .discount(bill.getDiscount())
                .gstAmount(bill.getGstAmount())
                .totalAmount(bill.getTotalAmount())
                .paymentStatus(bill.getPaymentStatus())
                .paymentMethod(
                        payment != null
                                ? payment.getPaymentMethod()
                                : null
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

        Payment payment =
                paymentRepository.findByBill(bill)
                        .stream()
                        .findFirst()
                        .orElse(null);

        return buildBillResponse(
                bill,
                billItems,
                payment
        );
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