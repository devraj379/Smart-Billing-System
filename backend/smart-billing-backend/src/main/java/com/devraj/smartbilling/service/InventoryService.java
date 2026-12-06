package com.devraj.smartbilling.service;

import com.devraj.smartbilling.entity.Inventory;
import com.devraj.smartbilling.entity.Product;
import com.devraj.smartbilling.repository.InventoryRepository;
import com.devraj.smartbilling.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.devraj.smartbilling.dto.StockInRequest;
import java.util.List;
import com.devraj.smartbilling.dto.StockAdjustmentRequest;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductRepository productRepository;

    public InventoryService(
            InventoryRepository inventoryRepository,
            ProductRepository productRepository) {

        this.inventoryRepository = inventoryRepository;
        this.productRepository = productRepository;
    }

    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    @Transactional
    public Inventory addInventory(Inventory inventory) {

        if (inventory.getProduct() == null ||
                inventory.getProduct().getId() == null) {

            throw new RuntimeException("Product ID is required");
        }

        if (inventory.getQuantity() == null ||
                inventory.getQuantity() <= 0) {

            throw new RuntimeException(
                    "Inventory quantity must be greater than zero"
            );
        }

        Product product = productRepository.findById(
                inventory.getProduct().getId()
        ).orElseThrow(() ->
                new RuntimeException(
                        "Product not found with id: "
                                + inventory.getProduct().getId()
                ));

        String type = inventory.getType();

        if (type == null || type.isBlank()) {
            throw new RuntimeException(
                    "Inventory type is required"
            );
        }

        type = type.toUpperCase();

        int currentStock = product.getQuantity();
        int transactionQuantity = inventory.getQuantity();

        switch (type) {

            case "STOCK_IN":
                product.setQuantity(
                        currentStock + transactionQuantity
                );
                break;

            case "RETURN":
                product.setQuantity(
                        currentStock + transactionQuantity
                );
                break;

            case "SALE":

                if (currentStock < transactionQuantity) {
                    throw new RuntimeException(
                            "Insufficient stock for product: "
                                    + product.getName()
                    );
                }

                product.setQuantity(
                        currentStock - transactionQuantity
                );
                break;

            case "ADJUSTMENT":
                // For adjustment, quantity is treated
                // as the new stock value.
                product.setQuantity(transactionQuantity);
                break;

            default:
                throw new RuntimeException(
                        "Invalid inventory type: " + type
                );
        }

        productRepository.save(product);

        inventory.setProduct(product);
        inventory.setType(type);

        return inventoryRepository.save(inventory);
    }

    public List<Inventory> getInventoryByProduct(Product product) {
        return inventoryRepository.findByProduct(product);
    }

    public List<Inventory> getInventoryByType(String type) {
        return inventoryRepository.findByType(
                type.toUpperCase()
        );
    }

    @Transactional
    public Inventory receiveStock(StockInRequest request) {

        Product product =
                productRepository.findById(
                        request.getProductId()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: "
                                        + request.getProductId()
                        )
                );

        if (request.getQuantity() == null ||
                request.getQuantity() <= 0) {

            throw new RuntimeException(
                    "Stock quantity must be greater than zero"
            );
        }

        product.setQuantity(
                product.getQuantity()
                        + request.getQuantity()
        );

        productRepository.save(product);

        Inventory inventory =
                Inventory.builder()
                        .product(product)
                        .quantity(request.getQuantity())
                        .type("STOCK_IN")
                        .reference(request.getReference())
                        .build();

        return inventoryRepository.save(
                inventory
        );
    }

    @Transactional
    public Inventory adjustStock(
            StockAdjustmentRequest request
    ) {

        if (request.getProductId() == null) {
            throw new RuntimeException(
                    "Product ID is required"
            );
        }

        if (request.getNewQuantity() == null ||
                request.getNewQuantity() < 0) {

            throw new RuntimeException(
                    "Stock quantity cannot be negative"
            );
        }

        Product product =
                productRepository.findById(
                        request.getProductId()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: "
                                        + request.getProductId()
                        )
                );

        int oldQuantity =
                product.getQuantity();

        int newQuantity =
                request.getNewQuantity();

        product.setQuantity(
                newQuantity
        );

        productRepository.save(product);

        String reference =
                request.getReason() == null ||
                        request.getReason().isBlank()
                        ? "MANUAL_ADJUSTMENT"
                        : request.getReason().trim();

        return inventoryRepository.save(
                Inventory.builder()
                        .product(product)
                        .quantity(newQuantity)
                        .type("ADJUSTMENT")
                        .reference(
                                "OLD: "
                                        + oldQuantity
                                        + " | NEW: "
                                        + newQuantity
                                        + " | "
                                        + reference
                        )
                        .build()
        );
    }
}