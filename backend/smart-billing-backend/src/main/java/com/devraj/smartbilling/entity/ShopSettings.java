package com.devraj.smartbilling.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "shop_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShopSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shop_name", length = 150)
    private String shopName;

    @Column(name = "shop_tagline", length = 150)
    private String shopTagline;

    @Column(name = "shop_phone", length = 30)
    private String shopPhone;

    @Column(name = "shop_address", length = 255)
    private String shopAddress;

    @Column(name = "shop_gstin", length = 30)
    private String shopGstin;

    @Lob
    @Column(name = "shop_logo", columnDefinition = "LONGTEXT")
    private String shopLogo;

    @Column(name = "use_shop_branding")
    private Boolean useShopBranding;

    @Column(name = "brand_email", length = 150)
    private String brandEmail;

    @Column(name = "brand_phone", length = 30)
    private String brandPhone;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        updatedAt = LocalDateTime.now();
    }
}
