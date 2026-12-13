package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.BillItemRequest;
import com.devraj.smartbilling.dto.BillRequest;
import com.devraj.smartbilling.dto.BillResponse;
import com.devraj.smartbilling.dto.BillSummaryResponse;
import com.devraj.smartbilling.dto.CollectUdharRequest;
import com.devraj.smartbilling.entity.*;
import com.devraj.smartbilling.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BillServiceTest {

    @Mock private BillRepository billRepository;
    @Mock private BillItemRepository billItemRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private UserRepository userRepository;
    @Mock private ProductRepository productRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private InventoryRepository inventoryRepository;

    @InjectMocks
    private BillService billService;

    private Customer customer;
    private User user;
    private Product product;

    @BeforeEach
    void setUp() {
        customer = Customer.builder()
                .id(1L)
                .name("Ramesh Kumar")
                .phone("9876543210")
                .build();

        user = User.builder()
                .id(1L)
                .name("Admin User")
                .email("admin@smartbilling.com")
                .role("ADMIN")
                .build();

        product = Product.builder()
                .id(10L)
                .name("Cotton Shirt")
                .sku("SHIRT-10")
                .barcode("2001000000010")
                .price(new BigDecimal("500.00"))
                .gst(BigDecimal.ZERO)
                .discount(BigDecimal.ZERO)
                .discountType(DiscountType.NONE)
                .quantity(20)
                .reorderLevel(5)
                .build();
    }

    @Test
    @DisplayName("Should create UNPAID Udhar bill without saving a Payment record")
    void shouldCreateFullUdharBill() {
        BillItemRequest item = new BillItemRequest();
        item.setProductId(10L);
        item.setQuantity(1);

        BillRequest request = new BillRequest();
        request.setCustomerId(1L);
        request.setUserId(1L);
        request.setPaymentMethod("UDHAR");
        request.setDiscount(BigDecimal.ZERO);
        request.setDiscountType(DiscountType.NONE);
        request.setDueDate(LocalDate.now().plusDays(7));
        request.setCreditNote("Will settle next week");
        request.setItems(List.of(item));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> {
            Bill b = inv.getArgument(0);
            b.setId(100L);
            return b;
        });

        BillResponse response = billService.createBill(request);

        assertEquals("UNPAID", response.getPaymentStatus());
        assertEquals(new BigDecimal("0.00"), response.getPaidAmount());
        assertEquals(new BigDecimal("500.00"), response.getDueAmount());
        assertEquals("UDHAR", response.getPaymentMethod());
        assertEquals("Will settle next week", response.getCreditNote());
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Should create PARTIAL bill and record initial payment received")
    void shouldCreatePartialPaymentBill() {
        BillItemRequest item = new BillItemRequest();
        item.setProductId(10L);
        item.setQuantity(1);

        BillRequest request = new BillRequest();
        request.setCustomerId(1L);
        request.setUserId(1L);
        request.setPaymentMethod("UPI");
        request.setPaidAmount(new BigDecimal("200.00"));
        request.setDiscount(BigDecimal.ZERO);
        request.setDiscountType(DiscountType.NONE);
        request.setItems(List.of(item));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> {
            Bill b = inv.getArgument(0);
            b.setId(101L);
            return b;
        });

        BillResponse response = billService.createBill(request);

        assertEquals("PARTIAL", response.getPaymentStatus());
        assertEquals(new BigDecimal("200.00"), response.getPaidAmount());
        assertEquals(new BigDecimal("300.00"), response.getDueAmount());

        ArgumentCaptor<Payment> paymentCaptor = ArgumentCaptor.forClass(Payment.class);
        verify(paymentRepository, times(1)).save(paymentCaptor.capture());
        assertEquals(new BigDecimal("200.00"), paymentCaptor.getValue().getAmount());
        assertEquals("UPI", paymentCaptor.getValue().getPaymentMethod());
    }

    @Test
    @DisplayName("Should collect partial and final Udhar installments cleanly")
    void shouldCollectUdharDueInstallments() {
        Bill unpaidBill = Bill.builder()
                .id(105L)
                .invoiceNumber("INV-20261208001")
                .customer(customer)
                .user(user)
                .subtotal(new BigDecimal("500.00"))
                .discount(BigDecimal.ZERO)
                .gstAmount(BigDecimal.ZERO)
                .totalAmount(new BigDecimal("500.00"))
                .paidAmount(BigDecimal.ZERO)
                .dueAmount(new BigDecimal("500.00"))
                .paymentStatus("UNPAID")
                .build();

        when(billRepository.findById(105L)).thenReturn(Optional.of(unpaidBill));
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.findByBill(any(Bill.class))).thenReturn(List.of(
                Payment.builder().paymentMethod("CASH").amount(new BigDecimal("200.00")).build()
        ));

        CollectUdharRequest partialReq = new CollectUdharRequest(new BigDecimal("200.00"), "CASH");
        BillSummaryResponse afterPartial = billService.collectDuePayment(105L, partialReq);

        assertEquals("PARTIAL", afterPartial.getPaymentStatus());
        assertEquals(new BigDecimal("200.00"), afterPartial.getPaidAmount());
        assertEquals(new BigDecimal("300.00"), afterPartial.getDueAmount());

        CollectUdharRequest overpayReq = new CollectUdharRequest(new BigDecimal("400.00"), "UPI");
        assertThrows(RuntimeException.class, () -> billService.collectDuePayment(105L, overpayReq));

        CollectUdharRequest finalReq = new CollectUdharRequest(new BigDecimal("300.00"), "UPI");
        BillSummaryResponse afterFull = billService.collectDuePayment(105L, finalReq);

        assertEquals("PAID", afterFull.getPaymentStatus());
        assertEquals(new BigDecimal("500.00"), afterFull.getPaidAmount());
        assertEquals(new BigDecimal("0.00"), afterFull.getDueAmount());
        verify(paymentRepository, times(2)).save(any(Payment.class));
    }

    @Test
    @DisplayName("Should create bill mixing listed catalog product and unlisted custom POS item without deducting stock for custom item")
    void shouldCreateBillWithCatalogAndCustomUnlistedItems() {
        BillItemRequest catalogItem = new BillItemRequest();
        catalogItem.setProductId(10L);
        catalogItem.setQuantity(1);

        BillItemRequest customItem = new BillItemRequest();
        customItem.setProductId(null);
        customItem.setCustomName("Carry Bag");
        customItem.setCustomPrice(new BigDecimal("10.00"));
        customItem.setGst(new BigDecimal("5"));
        customItem.setQuantity(2);

        BillRequest request = new BillRequest();
        request.setCustomerId(1L);
        request.setUserId(1L);
        request.setPaymentMethod("CASH");
        request.setDiscount(BigDecimal.ZERO);
        request.setDiscountType(DiscountType.NONE);
        request.setItems(List.of(catalogItem, customItem));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> {
            Bill b = inv.getArgument(0);
            b.setId(106L);
            return b;
        });

        BillResponse response = billService.createBill(request);

        assertEquals(new BigDecimal("520.00"), response.getSubtotal());
        assertEquals(new BigDecimal("1.00"), response.getGstAmount());
        assertEquals(new BigDecimal("521.00"), response.getTotalAmount());
        assertEquals(2, response.getItems().size());
        assertEquals("Cotton Shirt", response.getItems().get(0).getProductName());
        assertEquals(10L, response.getItems().get(0).getProductId());
        assertNull(response.getItems().get(1).getProductId());
        assertEquals("Carry Bag", response.getItems().get(1).getProductName());
        assertEquals(new BigDecimal("21.00"), response.getItems().get(1).getTotal());

        // Only catalog product triggers stock deduction and inventory log
        verify(productRepository, times(1)).save(any(Product.class));
        verify(inventoryRepository, times(1)).save(any(Inventory.class));
    }

    @Test
    @DisplayName("Should reject unlisted custom item without item name")
    void shouldRejectCustomItemWithoutName() {
        BillItemRequest invalidCustomItem = new BillItemRequest();
        invalidCustomItem.setProductId(null);
        invalidCustomItem.setCustomName("   ");
        invalidCustomItem.setCustomPrice(new BigDecimal("25.00"));
        invalidCustomItem.setQuantity(1);

        BillRequest request = new BillRequest();
        request.setCustomerId(1L);
        request.setUserId(1L);
        request.setPaymentMethod("CASH");
        request.setItems(List.of(invalidCustomItem));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        assertThrows(RuntimeException.class, () -> billService.createBill(request));
    }

    @Test
    @DisplayName("Should apply percentage or fixed discount on unlisted custom POS items")
    void shouldApplyDiscountOnCustomUnlistedItem() {
        BillItemRequest customDiscountItem = new BillItemRequest();
        customDiscountItem.setProductId(null);
        customDiscountItem.setCustomName("Tailoring Alteration");
        customDiscountItem.setCustomPrice(new BigDecimal("100.00"));
        customDiscountItem.setDiscountType(DiscountType.PERCENTAGE);
        customDiscountItem.setDiscount(new BigDecimal("10"));
        customDiscountItem.setGst(new BigDecimal("5"));
        customDiscountItem.setQuantity(2);

        BillRequest request = new BillRequest();
        request.setCustomerId(1L);
        request.setUserId(1L);
        request.setPaymentMethod("CASH");
        request.setDiscount(BigDecimal.ZERO);
        request.setDiscountType(DiscountType.NONE);
        request.setItems(List.of(customDiscountItem));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> {
            Bill b = inv.getArgument(0);
            b.setId(107L);
            return b;
        });

        BillResponse response = billService.createBill(request);

        assertEquals(new BigDecimal("180.00"), response.getSubtotal());
        assertEquals(new BigDecimal("9.00"), response.getGstAmount());
        assertEquals(new BigDecimal("189.00"), response.getTotalAmount());
        assertEquals("PERCENTAGE", response.getItems().get(0).getDiscountType());
        assertEquals(new BigDecimal("10.00"), response.getItems().get(0).getDiscountAmount());
        assertEquals(new BigDecimal("90.00"), response.getItems().get(0).getPrice());
    }
}
