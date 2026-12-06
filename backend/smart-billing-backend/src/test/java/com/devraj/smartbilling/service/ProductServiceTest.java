package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.ProductResponse;
import com.devraj.smartbilling.entity.Category;
import com.devraj.smartbilling.entity.DiscountType;
import com.devraj.smartbilling.entity.Product;
import com.devraj.smartbilling.repository.CategoryRepository;
import com.devraj.smartbilling.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private ProductService productService;

    private Product sampleProduct;
    private Category sampleCategory;

    @BeforeEach
    void setUp() {
        sampleCategory = Category.builder()
                .id(1L)
                .name("Groceries")
                .description("Food and grocery")
                .build();

        sampleProduct = Product.builder()
                .id(1L)
                .name("Basmati Rice 5kg")
                .sku("GROC-RIC-001")
                .barcode("890103000001")
                .category(sampleCategory)
                .price(new BigDecimal("450.00"))
                .gst(new BigDecimal("5.00"))
                .discount(new BigDecimal("20.00"))
                .discountType(DiscountType.FIXED)
                .quantity(40)
                .reorderLevel(10)
                .description("Long grain rice")
                .build();
    }

    @Test
    @DisplayName("Should return all products as response DTOs")
    void shouldReturnAllProducts() {
        when(productRepository.findAll()).thenReturn(List.of(sampleProduct));

        List<ProductResponse> products = productService.getAllProducts();

        assertNotNull(products);
        assertEquals(1, products.size());
        assertEquals("Basmati Rice 5kg", products.get(0).getName());
        assertEquals("GROC-RIC-001", products.get(0).getSku());
    }

    @Test
    @DisplayName("Should find product by barcode")
    void shouldFindProductByBarcode() {
        when(productRepository.findByBarcode("890103000001")).thenReturn(Optional.of(sampleProduct));

        ProductResponse response = productService.getProductByBarcode("890103000001");

        assertNotNull(response);
        assertEquals("Basmati Rice 5kg", response.getName());
        assertEquals("890103000001", response.getBarcode());
    }

    @Test
    @DisplayName("Should throw exception when creating product with duplicate SKU")
    void shouldThrowWhenDuplicateSku() {
        when(productRepository.existsBySku("GROC-RIC-001")).thenReturn(true);

        assertThrows(RuntimeException.class, () -> productService.createProduct(sampleProduct));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Should throw exception when creating product with duplicate barcode")
    void shouldThrowWhenDuplicateBarcode() {
        when(productRepository.existsBySku("GROC-RIC-001")).thenReturn(false);
        when(productRepository.existsByBarcode("890103000001")).thenReturn(true);

        assertThrows(RuntimeException.class, () -> productService.createProduct(sampleProduct));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Should create product successfully with managed category")
    void shouldCreateProductSuccessfully() {
        when(productRepository.existsBySku("GROC-RIC-001")).thenReturn(false);
        when(productRepository.existsByBarcode("890103000001")).thenReturn(false);
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(sampleCategory));
        when(productRepository.save(any(Product.class))).thenReturn(sampleProduct);

        Product created = productService.createProduct(sampleProduct);

        assertNotNull(created);
        assertEquals("Basmati Rice 5kg", created.getName());
        verify(productRepository, times(1)).save(sampleProduct);
    }
}
