import React, { useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
    DEFAULT_SHOP_SETTINGS,
    fetchShopSettings,
    getBrandAttributionParts,
    getCachedShopSettings,
    resolveBillShopProfile,
    saveShopSettings
} from "../utils/shopSettings";

import "../styles/ShopSettings.css";

const resizeLogoToDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed to read logo file."));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("Invalid image file."));
            img.onload = () => {
                const maxDim = 240;
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const width = Math.max(1, Math.round(img.width * scale));
                const height = Math.max(1, Math.round(img.height * scale));

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    reject(new Error("Canvas unavailable."));
                    return;
                }
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/png"));
            };
            img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
    });

const ShopSettings = () => {
    const logoInputRef = useRef(null);
    const [formData, setFormData] = useState(() => getCachedShopSettings());
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                setLoading(true);
                const data = await fetchShopSettings();
                if (mounted) {
                    setFormData({ ...DEFAULT_SHOP_SETTINGS, ...data });
                }
            } catch (err) {
                console.error("Load shop settings error:", err);
                if (mounted) {
                    setError("Unable to load saved shop settings from server.");
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };
        load();
        return () => {
            mounted = false;
        };
    }, []);

    const handleChange = (e) => {
        const { name, type, value, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleLogoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        try {
            setError("");
            const resizedDataUrl = await resizeLogoToDataUrl(file);
            setFormData((prev) => ({
                ...prev,
                shopLogo: resizedDataUrl,
                useShopBranding: true
            }));
        } catch (err) {
            setError(err.message || "Could not process selected logo image.");
        } finally {
            if (e.target) {
                e.target.value = "";
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);
        try {
            const saved = await saveShopSettings(formData);
            setFormData(saved);
            setSuccess("Shop & brand settings saved! Updated across bills, invoices, and footer.");
            setTimeout(() => setSuccess(""), 4000);
        } catch (err) {
            console.error("Save shop settings error:", err);
            setError(
                err.response?.data?.message ||
                    "Unable to save settings. Make sure you are signed in as Admin."
            );
        } finally {
            setSaving(false);
        }
    };

    const previewShop = resolveBillShopProfile(formData);
    const previewBrand = getBrandAttributionParts(formData);

    return (
        <div className="dashboard-container">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <div className="shop-settings-content">
                    <div className="shop-settings-header">
                        <div>
                            <h1>Shop &amp; Brand Settings</h1>
                            <p>
                                Customize your shop name, logo, and mobile number shown on bills &amp; invoices, plus the qenzio brand contact footer
                            </p>
                        </div>
                    </div>

                    {error && <div className="shop-alert error">{error}</div>}
                    {success && <div className="shop-alert success">{success}</div>}

                    {loading ? (
                        <div className="shop-settings-loading">Loading settings...</div>
                    ) : (
                        <div className="shop-settings-grid">
                            <form className="shop-settings-form-card" onSubmit={handleSubmit}>
                                <div className="shop-toggle-banner">
                                    <label className="shop-toggle-label">
                                        <input
                                            type="checkbox"
                                            name="useShopBranding"
                                            checked={Boolean(formData.useShopBranding)}
                                            onChange={handleChange}
                                        />
                                        <div>
                                            <strong>Use Custom Shop Name, Logo &amp; Mobile on Bill &amp; Invoice</strong>
                                            <span>
                                                When enabled, thermal bills, A4 invoices, and WhatsApp bills show your shop details instead of the default placeholder.
                                            </span>
                                        </div>
                                    </label>
                                </div>

                                <h3 className="shop-section-heading">Shop Details (For Bills &amp; Invoices)</h3>

                                <div className="shop-logo-upload-row">
                                    <div className="shop-logo-preview-box">
                                        {formData.shopLogo ? (
                                            <img
                                                src={formData.shopLogo}
                                                alt="Shop Logo Preview"
                                                className="shop-logo-thumb"
                                            />
                                        ) : (
                                            <span className="shop-logo-placeholder">No Logo</span>
                                        )}
                                    </div>

                                    <div className="shop-logo-controls">
                                        <input
                                            ref={logoInputRef}
                                            type="file"
                                            accept="image/*"
                                            style={{ display: "none" }}
                                            onChange={handleLogoUpload}
                                        />
                                        <div className="shop-logo-btn-row">
                                            <button
                                                type="button"
                                                className="shop-btn-secondary"
                                                onClick={() => logoInputRef.current?.click()}
                                            >
                                                🖼️ {formData.shopLogo ? "Change Logo" : "Upload Shop Logo"}
                                            </button>
                                            {formData.shopLogo && (
                                                <button
                                                    type="button"
                                                    className="shop-btn-danger"
                                                    onClick={() =>
                                                        setFormData((prev) => ({
                                                            ...prev,
                                                            shopLogo: ""
                                                        }))
                                                    }
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        <small>PNG or JPG recommended. Automatically sized cleanly for receipts and A4 invoices.</small>
                                    </div>
                                </div>

                                <div className="shop-form-two-col">
                                    <div className="shop-field">
                                        <label>Shop Name</label>
                                        <input
                                            type="text"
                                            name="shopName"
                                            value={formData.shopName || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. Royal Garments"
                                        />
                                    </div>

                                    <div className="shop-field">
                                        <label>Shop Mobile Number</label>
                                        <input
                                            type="text"
                                            name="shopPhone"
                                            value={formData.shopPhone || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. 9876543210"
                                        />
                                    </div>

                                    <div className="shop-field">
                                        <label>Tagline / Category</label>
                                        <input
                                            type="text"
                                            name="shopTagline"
                                            value={formData.shopTagline || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. Family Garment Store"
                                        />
                                    </div>

                                    <div className="shop-field">
                                        <label>GSTIN (Optional)</label>
                                        <input
                                            type="text"
                                            name="shopGstin"
                                            value={formData.shopGstin || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. 27ABCDE1234F1Z5"
                                        />
                                    </div>

                                    <div className="shop-field full">
                                        <label>Shop Address</label>
                                        <input
                                            type="text"
                                            name="shopAddress"
                                            value={formData.shopAddress || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. Shop 12, Main Market Road, Pune"
                                        />
                                    </div>
                                </div>

                                <h3 className="shop-section-heading" style={{ marginTop: "22px" }}>
                                    Software Brand Footer (Lowercase <code>qenzio</code> + Contact)
                                </h3>

                                <div className="shop-form-two-col">
                                    <div className="shop-field">
                                        <label>Brand Email</label>
                                        <input
                                            type="email"
                                            name="brandEmail"
                                            value={formData.brandEmail || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. support@qenzio.com"
                                        />
                                    </div>

                                    <div className="shop-field">
                                        <label>Brand Contact Number</label>
                                        <input
                                            type="text"
                                            name="brandPhone"
                                            value={formData.brandPhone || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. +91 9876543210"
                                        />
                                    </div>
                                </div>

                                <div className="shop-form-actions">
                                    <button
                                        type="submit"
                                        className="shop-btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save Shop & Brand Settings"}
                                    </button>
                                </div>
                            </form>

                            {/* Live Preview Panel */}
                            <div className="shop-preview-card">
                                <h3>Live Bill &amp; Footer Preview</h3>
                                <div className="shop-preview-paper">
                                    {previewShop.shopLogo && (
                                        <img
                                            src={previewShop.shopLogo}
                                            alt="Preview Logo"
                                            className="preview-receipt-logo"
                                        />
                                    )}
                                    <h4>{previewShop.shopName}</h4>
                                    {previewShop.shopTagline && <p>{previewShop.shopTagline}</p>}
                                    {previewShop.shopAddress && <p>{previewShop.shopAddress}</p>}
                                    {previewShop.shopPhone && <p>Mobile: {previewShop.shopPhone}</p>}
                                    {previewShop.shopGstin && <p>GSTIN: {previewShop.shopGstin}</p>}

                                    <div className="preview-divider">--------------------------------</div>
                                    <div className="preview-sample-line">
                                        <span>Item x 1</span>
                                        <strong>₹999.00</strong>
                                    </div>
                                    <div className="preview-divider">--------------------------------</div>

                                    <p className="preview-thanks">Thank you for shopping with us!</p>
                                    <div className="preview-brand-footer">
                                        <span className="brand-lowercase">{previewBrand.brandName}</span>
                                        {previewBrand.brandEmail && (
                                            <span> • {previewBrand.brandEmail}</span>
                                        )}
                                        {previewBrand.brandPhone && (
                                            <span> • {previewBrand.brandPhone}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShopSettings;
