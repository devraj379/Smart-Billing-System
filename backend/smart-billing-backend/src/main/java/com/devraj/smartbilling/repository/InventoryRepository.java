package com.devraj.smartbilling.repository;

import com.devraj.smartbilling.entity.Inventory;
import com.devraj.smartbilling.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    List<Inventory> findByProduct(Product product);

    List<Inventory> findByType(String type);
}