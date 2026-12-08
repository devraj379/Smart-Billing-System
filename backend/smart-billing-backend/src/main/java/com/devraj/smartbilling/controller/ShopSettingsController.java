package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.entity.ShopSettings;
import com.devraj.smartbilling.service.ShopSettingsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shop-settings")
@CrossOrigin(origins = "http://localhost:3000")
public class ShopSettingsController {

    private final ShopSettingsService shopSettingsService;

    public ShopSettingsController(ShopSettingsService shopSettingsService) {
        this.shopSettingsService = shopSettingsService;
    }

    @GetMapping
    public ResponseEntity<ShopSettings> getShopSettings() {
        return ResponseEntity.ok(shopSettingsService.getSettings());
    }

    @PutMapping
    public ResponseEntity<ShopSettings> updateShopSettings(
            @RequestBody ShopSettings settings) {
        return ResponseEntity.ok(shopSettingsService.updateSettings(settings));
    }
}
