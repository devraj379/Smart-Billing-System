import React, { useEffect, useState } from "react";
import {
    fetchShopSettings,
    getBrandAttributionParts,
    getCachedShopSettings,
    SHOP_SETTINGS_EVENT
} from "../utils/shopSettings";

/**
 * Renders lowercase brand name ("qenzio") alongside configured support email and phone number.
 */
const BrandAttributionFooter = ({
    settings: externalSettings,
    variant = "print",
    className = ""
}) => {
    const [settings, setSettings] = useState(
        () => externalSettings || getCachedShopSettings()
    );

    useEffect(() => {
        if (externalSettings) {
            setSettings(externalSettings);
            return undefined;
        }

        let mounted = true;
        fetchShopSettings()
            .then((data) => {
                if (mounted) {
                    setSettings(data);
                }
            })
            .catch(() => {
                // Keep cached/default values silently if offline
            });

        const handleUpdate = (event) => {
            if (mounted && event.detail) {
                setSettings(event.detail);
            }
        };

        window.addEventListener(SHOP_SETTINGS_EVENT, handleUpdate);
        return () => {
            mounted = false;
            window.removeEventListener(SHOP_SETTINGS_EVENT, handleUpdate);
        };
    }, [externalSettings]);

    const { brandName, brandEmail, brandPhone } =
        getBrandAttributionParts(settings);

    const isLight = variant === "light";
    const textColor = isLight ? "rgba(224, 242, 254, 0.9)" : "#64748b";
    const brandColor = isLight ? "#ffffff" : "#0369a1";

    return (
        <div
            className={`brand-attribution-footer ${variant} ${className}`.trim()}
            style={{
                fontSize: "11px",
                color: textColor,
                lineHeight: 1.5,
                wordBreak: "break-word"
            }}
        >
            <span
                style={{
                    textTransform: "lowercase",
                    fontWeight: 700,
                    letterSpacing: "0.3px",
                    color: brandColor
                }}
            >
                {brandName}
            </span>
            {brandEmail && <span> • {brandEmail}</span>}
            {brandPhone && <span> • {brandPhone}</span>}
        </div>
    );
};

export default BrandAttributionFooter;
