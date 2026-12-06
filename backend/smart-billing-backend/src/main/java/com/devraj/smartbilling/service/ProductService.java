package com.devraj.smartbilling.service;

import com.devraj.smartbilling.entity.Category;
import com.devraj.smartbilling.entity.Product;
import com.devraj.smartbilling.repository.CategoryRepository;
import com.devraj.smartbilling.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.devraj.smartbilling.dto.ProductResponse;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }


    // ==============================
    // Get All Products
    // ==============================

    public List<ProductResponse> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==============================
    // Get Product Response By ID
    // ==============================

    public ProductResponse getProductResponseById(Long id) {

        return mapToResponse(
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found with id: " + id
                                ))
        );
    }


    // ==============================
    // Get Product Entity By ID
    // ==============================

    public Product getProductById(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: " + id
                        ));
    }


    // ==============================
    // Create Product
    // ==============================

    public Product createProduct(Product product) {

        if (productRepository.existsBySku(product.getSku())) {

            throw new RuntimeException(
                    "Product with SKU already exists"
            );
        }

        if (productRepository.existsByBarcode(product.getBarcode())) {

            throw new RuntimeException(
                    "Product with barcode already exists"
            );
        }

        if (product.getCategory() != null && product.getCategory().getId() != null) {
            Category category = categoryRepository.findById(product.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Category not found with id: " + product.getCategory().getId()));
            product.setCategory(category);
        }

        return productRepository.save(product);
    }


    // ==============================
    // Update Product
    // ==============================

    public Product updateProduct(
            Long id,
            Product updatedProduct) {

        Product existingProduct =
                getProductById(id);


        existingProduct.setName(
                updatedProduct.getName()
        );

        existingProduct.setSku(
                updatedProduct.getSku()
        );

        existingProduct.setBarcode(
                updatedProduct.getBarcode()
        );

        if (updatedProduct.getCategory() != null && updatedProduct.getCategory().getId() != null) {
            Category category = categoryRepository.findById(updatedProduct.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Category not found with id: " + updatedProduct.getCategory().getId()));
            existingProduct.setCategory(category);
        }

        existingProduct.setPrice(
                updatedProduct.getPrice()
        );

        existingProduct.setGst(
                updatedProduct.getGst()
        );

        existingProduct.setDiscount(
                updatedProduct.getDiscount()
        );

        existingProduct.setDiscountType(
                updatedProduct.getDiscountType()
        );

        existingProduct.setQuantity(
                updatedProduct.getQuantity()
        );

        existingProduct.setReorderLevel(
                updatedProduct.getReorderLevel()
        );

        existingProduct.setDescription(
                updatedProduct.getDescription()
        );


        return productRepository.save(
                existingProduct
        );
    }


    // ==============================
    // Delete Product
    // ==============================

    public void deleteProduct(Long id) {

        Product product =
                getProductById(id);

        productRepository.delete(product);
    }


    // ==============================
    // Search Products
    // ==============================

    public List<ProductResponse> searchProducts(
            String name) {

        return productRepository
                .findByNameContainingIgnoreCase(name)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==============================
    // Get Low Stock Products
    // ==============================

    public List<ProductResponse> getLowStockProducts(
            Integer quantity) {

        return productRepository
                .findByQuantityLessThanEqual(quantity)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==============================
    // Map Product → ProductResponse
    // ==============================

    private ProductResponse mapToResponse(
            Product product) {

        return ProductResponse.builder()

                .id(product.getId())
                .name(product.getName())
                .sku(product.getSku())
                .barcode(product.getBarcode())

                .categoryId(
                        product.getCategory() != null
                                ? product.getCategory().getId()
                                : null
                )

                .categoryName(
                        product.getCategory() != null
                                ? product.getCategory().getName()
                                : null
                )

                .price(product.getPrice())

                .gst(product.getGst())

                .discount(product.getDiscount())

                .discountType(
                        product.getDiscountType() != null
                                ? product.getDiscountType().name()
                                : "NONE"
                )

                .quantity(product.getQuantity())

                .reorderLevel(
                        product.getReorderLevel()
                )

                .description(
                        product.getDescription()
                )

                .createdAt(
                        product.getCreatedAt()
                )

                .build();
    }


    // ==============================
    // Get Product By Barcode
    // ==============================

    public ProductResponse getProductByBarcode(
            String barcode) {

        Product product =
                productRepository
                        .findByBarcode(barcode)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found with barcode: "
                                                + barcode
                                ));

        return mapToResponse(product);
    }

}