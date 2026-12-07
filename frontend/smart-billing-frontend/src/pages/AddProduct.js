import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BarcodeScannerModal from "../components/BarcodeScannerModal";
import BarcodeLabelPreview from "../components/BarcodeLabelPreview";
import { generateUniqueBarcode } from "../utils/barcodeGenerator";
import api from "../services/api";

import "../styles/AddProduct.css";

const AddProduct = () => {

    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);

    const [formData, setFormData] = useState({
    name: "",
    sku: "",
    barcode: "",
    categoryId: "",
    price: "",
    gst: "",
    discount: "",
    discountType: "NONE",
    quantity: "",
    reorderLevel: "",
    description: ""
    });
    
    const [loading, setLoading] = useState(false);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [scannerOpen, setScannerOpen] = useState(false);
    const [existingBarcodes, setExistingBarcodes] = useState(() => new Set());
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    // ==============================
    // Load Categories & Existing Barcodes
    // ==============================

    useEffect(() => {
        fetchCategories();
        fetchExistingBarcodes();
    }, []);

    const fetchExistingBarcodes = async () => {
        try {
            const response = await api.get("/products");
            const codes = new Set(
                (response.data || [])
                    .map((item) => item.barcode?.trim())
                    .filter(Boolean)
            );
            setExistingBarcodes(codes);
        } catch (err) {
            // Optional lookup for uniqueness; backend still enforces uniqueness on save
            console.warn("Unable to preload existing barcodes:", err);
        }
    };


    const fetchCategories = async () => {

        try {

            setCategoriesLoading(true);

            const response =
                await api.get("/categories");

            setCategories(response.data || []);

        } catch (error) {

            console.error(
                "Categories API Error:",
                error
            );

            setError(
                "Unable to load categories."
            );

        } finally {

            setCategoriesLoading(false);

        }
    };


    // ==============================
    // Handle Input
    // ==============================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

    };

    const handleGenerateBarcode = () => {
        setError("");
        const generated = generateUniqueBarcode(existingBarcodes);
        setFormData((previous) => ({
            ...previous,
            barcode: generated
        }));
    };

    const handleScannedBarcode = (decodedText) => {
        setError("");
        setFormData((previous) => ({
            ...previous,
            barcode: String(decodedText || "").trim()
        }));
    };


    // ==============================
    // Submit
    // ==============================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        setLoading(true);


        try {

            const product = {

                name: formData.name.trim(),

                sku: formData.sku.trim(),

                barcode: formData.barcode.trim(),

                category: {
                    id: Number(formData.categoryId)
                },

                price: Number(formData.price),

                gst:
                    formData.gst === ""
                    ? 0
                    : Number(formData.gst),

                discount:
                    formData.discount === ""
                    ? 0
                    : Number(formData.discount),

                discountType:
                    formData.discountType,

                quantity:
                    Number(formData.quantity),
                

                reorderLevel:
                    Number(formData.reorderLevel),

                description:
                    formData.description.trim()

            };


            await api.post(
                "/products",
                product
            );


            setSuccess(
                "Product added successfully."
            );


            setFormData({
                name: "",
                sku: "",
                barcode: "",
                categoryId: "",
                price: "",
                gst: "",
                discount: "",
                discountType: "NONE",
                quantity: "",
                reorderLevel: "",
                description: ""
            });


            setTimeout(() => {

                navigate("/products");

            }, 1000);


        } catch (error) {

            console.error(
                "Add Product Error:",
                error
            );


            if (error.response?.data?.message) {

                setError(
                    error.response.data.message
                );

            } else if (
                error.response?.status === 400
            ) {

                setError(
                    "Please check the product details."
                );

            } else if (
                error.response?.status === 409
            ) {

                setError(
                    "SKU or barcode already exists."
                );

            } else {

                setError(
                    "Unable to add product."
                );

            }

        } finally {

            setLoading(false);

        }
    };


    // ==============================
    // UI
    // ==============================

    return (

        <div className="dashboard-container">


            <Sidebar />


            <div className="dashboard-main">


                <Navbar />


                <div className="add-product-content">


                    {/* Header */}

                    <div className="add-product-header">

                        <div>

                            <h1>
                                Add Product
                            </h1>

                            <p>
                                Add a new garment to your inventory
                            </p>

                        </div>

                    </div>


                    {/* Error */}

                    {error && (

                        <div className="form-error">
                            {error}
                        </div>

                    )}


                    {/* Success */}

                    {success && (

                        <div className="form-success">
                            {success}
                        </div>

                    )}


                    {/* Form */}

                    <form
                        className="product-form"
                        onSubmit={handleSubmit}
                    >


                        {/* Product Name */}

                        <div className="form-group">

                            <label>
                                Product Name *
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Formal Shirt"
                                required
                            />

                        </div>


                        {/* SKU */}

                        <div className="form-group">

                            <label>
                                SKU *
                            </label>

                            <input
                                type="text"
                                name="sku"
                                value={formData.sku}
                                onChange={handleChange}
                                placeholder="e.g. SHIRT-001"
                                required
                            />

                        </div>


                        {/* Barcode */}

                        <div className="form-group">

                            <label>
                                Barcode *
                            </label>

                            <div className="barcode-input-group">
                                <input
                                    type="text"
                                    name="barcode"
                                    value={formData.barcode}
                                    onChange={handleChange}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                        }
                                    }}
                                    placeholder="Enter, scan, or generate barcode"
                                    required
                                />

                                <button
                                    type="button"
                                    className="barcode-tool-btn scan"
                                    onClick={() => setScannerOpen(true)}
                                    title="Scan barcode with camera or image"
                                >
                                    📷 Scan
                                </button>

                                <button
                                    type="button"
                                    className="barcode-tool-btn generate"
                                    onClick={handleGenerateBarcode}
                                    title="Generate a unique barcode if product has none"
                                >
                                    ✨ Generate
                                </button>
                            </div>

                            <small className="barcode-field-hint">
                                Type, scan with a USB/camera scanner, or click Generate to create a printable barcode label.
                            </small>

                        </div>


                        {/* Category */}

                        <div className="form-group">

                            <label>
                                Category *
                            </label>

                            <select
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleChange}
                                required
                            >

                                <option value="">
                                    {categoriesLoading
                                        ? "Loading categories..."
                                        : "Select category"
                                    }
                                </option>

                                {categories.map(
                                    (category) => (

                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>

                                    )
                                )}

                            </select>

                        </div>


                        {/* Printable Barcode Sticker Preview */}

                        {formData.barcode.trim() && (
                            <div className="form-group full-width">
                                <BarcodeLabelPreview
                                    code={formData.barcode}
                                    productName={formData.name}
                                    sku={formData.sku}
                                    price={formData.price}
                                />
                            </div>
                        )}


                        {/* Price */}

                        <div className="form-group">

                            <label>
                                Price *
                            </label>

                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="e.g. 799"
                                min="0"
                                step="0.01"
                                required
                            />

                        </div>


                        {/* GST */}

                        <div className="form-group">

                            <label>
                                GST (%)
                            </label>

                            <input
                                type="number"
                                name="gst"
                                value={formData.gst}
                                onChange={handleChange}
                                placeholder="e.g. 18"
                                min="0"
                                step="0.01"
                            />

                        </div>

                        {/* Discount Type */}

                        <div className="form-group">

                            <label>
                                Discount Type
                            </label>

                            <select
                                name="discountType"
                                value={formData.discountType}
                                onChange={handleChange}
                            >
                            
                                <option value="NONE">
                                    No Discount
                                </option>

                                <option value="PERCENTAGE">
                                    Percentage (%)
                                </option>

                                <option value="FIXED">
                                    Fixed Amount (₹)
                                </option>

                            </select>

                        </div>


                        {/* Discount */}

                        <div className="form-group">

                            <label>
                                Discount
                            </label>

                            <input
                                type="number"
                                name="discount"
                                value={formData.discount}
                                onChange={handleChange}
                                placeholder={
                                    formData.discountType === "PERCENTAGE"
                                        ? "e.g. 10"
                                        : "e.g. 50"
                                }
                                min="0"
                                step="0.01"
                                disabled={
                                    formData.discountType === "NONE"
                                }
                            />

                        </div>


                        {/* Quantity */}

                        <div className="form-group">

                            <label>
                                Quantity *
                            </label>

                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                placeholder="e.g. 20"
                                min="0"
                                required
                            />

                        </div>


                        {/* Reorder Level */}

                        <div className="form-group">

                            <label>
                                Reorder Level *
                            </label>

                            <input
                                type="number"
                                name="reorderLevel"
                                value={formData.reorderLevel}
                                onChange={handleChange}
                                placeholder="e.g. 5"
                                min="0"
                                required
                            />

                        </div>


                        {/* Description */}

                        <div className="form-group full-width">

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter product description"
                                rows="4"
                            />

                        </div>


                        {/* Buttons */}

                        <div className="form-actions">

                            <button
                                type="button"
                                className="cancel-button"
                                onClick={() =>
                                    navigate("/products")
                                }
                            >
                                Cancel
                            </button>


                            <button
                                type="submit"
                                className="save-product-button"
                                disabled={loading}
                            >

                                {loading
                                    ? "Saving..."
                                    : "Save Product"
                                }

                            </button>

                        </div>


                    </form>

                    <BarcodeScannerModal
                        isOpen={scannerOpen}
                        onClose={() => setScannerOpen(false)}
                        onDetected={handleScannedBarcode}
                        title="Scan Product Barcode"
                        subtitle="Scan an existing product barcode or upload its barcode image"
                    />

                </div>

            </div>

        </div>
    );
};

export default AddProduct;