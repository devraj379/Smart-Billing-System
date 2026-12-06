package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.entity.Inventory;
import com.devraj.smartbilling.entity.Product;
import com.devraj.smartbilling.service.InventoryService;
import com.devraj.smartbilling.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import com.devraj.smartbilling.dto.StockInRequest;
import java.util.List;
import com.devraj.smartbilling.dto.StockAdjustmentRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "http://localhost:3000")
public class InventoryController {

    private final InventoryService inventoryService;
    private final ProductService productService;

    public InventoryController(
            InventoryService inventoryService,
            ProductService productService) {
        this.inventoryService = inventoryService;
        this.productService = productService;
    }

    // Get all inventory records
    @GetMapping
    public ResponseEntity<List<Inventory>> getAllInventory() {
        return ResponseEntity.ok(inventoryService.getAllInventory());
    }

    // Get inventory by product
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<Inventory>> getInventoryByProduct(
            @PathVariable Long productId) {

        Product product = productService.getProductById(productId);

        return ResponseEntity.ok(
                inventoryService.getInventoryByProduct(product)
        );
    }

    // Get inventory by type
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Inventory>> getInventoryByType(
            @PathVariable String type) {

        return ResponseEntity.ok(
                inventoryService.getInventoryByType(type)
        );
    }

    // Add inventory record
    @PostMapping
    public ResponseEntity<Inventory> addInventory(
            @RequestBody Inventory inventory) {

        Inventory savedInventory =
                inventoryService.addInventory(inventory);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedInventory);
    }

    @PostMapping("/stock-in")
    public ResponseEntity<Inventory> receiveStock(
            @Valid @RequestBody StockInRequest request
    ) {

        Inventory inventory =
                inventoryService.receiveStock(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(inventory);
    }

    @PostMapping("/adjustment")
    public ResponseEntity<Inventory> adjustStock(
            @Valid @RequestBody StockAdjustmentRequest request
    ) {

        Inventory inventory =
                inventoryService.adjustStock(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(inventory);
    }
}