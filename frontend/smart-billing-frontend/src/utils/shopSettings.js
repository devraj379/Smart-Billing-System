import api from "../services/api";

export const SHOP_SETTINGS_STORAGE_KEY = "qenzio_shop_settings";
export const SHOP_SETTINGS_EVENT = "shopSettingsUpdated";

export const DEFAULT_SHOP_SETTINGS = {
    shopName: "SMART BILLING",
    shopTagline: "Garment Store",
    shopPhone: "9876543210",
    shopAddress: "Your Address",
    shopGstin: "YOUR GSTIN",
    shopLogo: "",
    useShopBranding: false,
    brandEmail: "",
    brandPhone: ""
};

export const getCachedShopSettings = () => {
    try {
        const raw = localStorage.getItem(SHOP_SETTINGS_STORAGE_KEY);
        if (!raw) {
            return DEFAULT_SHOP_SETTINGS;
        }
        return {
            ...DEFAULT_SHOP_SETTINGS,
            ...JSON.parse(raw)
        };
    } catch (_) {
        return DEFAULT_SHOP_SETTINGS;
    }
};

export const cacheShopSettings = (settings) => {
    const normalized = {
        ...DEFAULT_SHOP_SETTINGS,
        ...(settings || {})
    };
    try {
        localStorage.setItem(
            SHOP_SETTINGS_STORAGE_KEY,
            JSON.stringify(normalized)
        );
        window.dispatchEvent(
            new CustomEvent(SHOP_SETTINGS_EVENT, { detail: normalized })
        );
    } catch (_) {
        // Ignore storage quota issues
    }
    return normalized;
};

export const fetchShopSettings = async () => {
    const response = await api.get("/shop-settings");
    return cacheShopSettings(response.data);
};

export const saveShopSettings = async (settings) => {
    const response = await api.put("/shop-settings", settings);
    return cacheShopSettings(response.data);
};

/**
 * Resolves the shop header details displayed on printed bills, invoices, and WhatsApp shares.
 */
export const resolveBillShopProfile = (settings, overrideUseCustom) => {
    const current = { ...DEFAULT_SHOP_SETTINGS, ...(settings || {}) };
    const useCustom =
        overrideUseCustom !== undefined
            ? Boolean(overrideUseCustom)
            : Boolean(current.useShopBranding);

    if (!useCustom) {
        return {
            ...DEFAULT_SHOP_SETTINGS,
            shopLogo: "",
            useShopBranding: false
        };
    }

    return {
        shopName: current.shopName?.trim() || DEFAULT_SHOP_SETTINGS.shopName,
        shopTagline:
            current.shopTagline?.trim() || DEFAULT_SHOP_SETTINGS.shopTagline,
        shopPhone: current.shopPhone?.trim() || "",
        shopAddress: current.shopAddress?.trim() || "",
        shopGstin: current.shopGstin?.trim() || "",
        shopLogo: current.shopLogo || "",
        useShopBranding: true
    };
};

/**
 * Formats lowercase brand attribution line: "qenzio" + brand email + brand phone.
 */
export const getBrandAttributionParts = (settings) => {
    const current = { ...DEFAULT_SHOP_SETTINGS, ...(settings || {}) };
    return {
        brandName: "qenzio",
        brandEmail: current.brandEmail?.trim() || "",
        brandPhone: current.brandPhone?.trim() || ""
    };
};
