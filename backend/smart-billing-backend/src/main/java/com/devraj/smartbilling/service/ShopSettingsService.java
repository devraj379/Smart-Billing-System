package com.devraj.smartbilling.service;

import com.devraj.smartbilling.entity.ShopSettings;
import com.devraj.smartbilling.repository.ShopSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShopSettingsService {

    private final ShopSettingsRepository shopSettingsRepository;

    public ShopSettingsService(ShopSettingsRepository shopSettingsRepository) {
        this.shopSettingsRepository = shopSettingsRepository;
    }

    public ShopSettings getSettings() {
        return shopSettingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(() -> ShopSettings.builder()
                        .shopName("SMART BILLING")
                        .shopTagline("Garment Store")
                        .shopPhone("9876543210")
                        .shopAddress("Your Address")
                        .shopGstin("YOUR GSTIN")
                        .shopLogo("")
                        .useShopBranding(false)
                        .brandEmail("")
                        .brandPhone("")
                        .build());
    }

    @Transactional
    public ShopSettings updateSettings(ShopSettings incoming) {
        ShopSettings existing = shopSettingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(ShopSettings::new);

        existing.setShopName(trimOrEmpty(incoming.getShopName()));
        existing.setShopTagline(trimOrEmpty(incoming.getShopTagline()));
        existing.setShopPhone(trimOrEmpty(incoming.getShopPhone()));
        existing.setShopAddress(trimOrEmpty(incoming.getShopAddress()));
        existing.setShopGstin(trimOrEmpty(incoming.getShopGstin()));
        existing.setShopLogo(incoming.getShopLogo() != null ? incoming.getShopLogo() : "");
        existing.setUseShopBranding(
                incoming.getUseShopBranding() != null ? incoming.getUseShopBranding() : Boolean.TRUE
        );
        existing.setBrandEmail(trimOrEmpty(incoming.getBrandEmail()));
        existing.setBrandPhone(trimOrEmpty(incoming.getBrandPhone()));

        return shopSettingsRepository.save(existing);
    }

    private String trimOrEmpty(String value) {
        return value != null ? value.trim() : "";
    }
}
