package com.devraj.smartbilling.service;

import com.devraj.smartbilling.entity.ShopSettings;
import com.devraj.smartbilling.repository.ShopSettingsRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ShopSettingsServiceTest {

    @Mock
    private ShopSettingsRepository shopSettingsRepository;

    @InjectMocks
    private ShopSettingsService shopSettingsService;

    @Test
    @DisplayName("Should return default shop settings when repository is empty")
    void shouldReturnDefaultsWhenEmpty() {
        when(shopSettingsRepository.findAll()).thenReturn(Collections.emptyList());

        ShopSettings result = shopSettingsService.getSettings();

        assertNotNull(result);
        assertEquals("SMART BILLING", result.getShopName());
        assertFalse(Boolean.TRUE.equals(result.getUseShopBranding()));
    }

    @Test
    @DisplayName("Should update existing singleton shop and brand settings")
    void shouldUpdateExistingSettings() {
        ShopSettings existing = ShopSettings.builder()
                .id(1L)
                .shopName("Old Shop")
                .build();

        when(shopSettingsRepository.findAll()).thenReturn(List.of(existing));
        when(shopSettingsRepository.save(any(ShopSettings.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        ShopSettings incoming = ShopSettings.builder()
                .shopName("  Royal Garments  ")
                .shopTagline("Men's & Ethnic Wear")
                .shopPhone(" 9876501234 ")
                .shopAddress("MG Road, Pune")
                .shopGstin("27ABCDE1234F1Z5")
                .shopLogo("data:image/png;base64,AAA")
                .useShopBranding(true)
                .brandEmail(" care@qenzio.in ")
                .brandPhone(" 9988776655 ")
                .build();

        ShopSettings saved = shopSettingsService.updateSettings(incoming);

        assertEquals(1L, saved.getId());
        assertEquals("Royal Garments", saved.getShopName());
        assertEquals("9876501234", saved.getShopPhone());
        assertTrue(saved.getUseShopBranding());
        assertEquals("care@qenzio.in", saved.getBrandEmail());
        assertEquals("9988776655", saved.getBrandPhone());
        verify(shopSettingsRepository, times(1)).save(existing);
    }
}
