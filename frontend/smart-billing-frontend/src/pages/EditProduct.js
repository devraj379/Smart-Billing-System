import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

import "../styles/AddProduct.css";

const EditProduct = () => {

    const navigate = useNavigate();
    const { id } = useParams();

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

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");


    // ==============================
    // Load Product + Categories
    // ==============================

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);


    const loadData = async () => {

        try {

            setLoading(true);
            setError("");

            const [productResponse, categoryResponse] =
                await Promise.all([
                    api.get(`/products/${id}`),
                    api.get("/categories")
                ]);

            const product = productResponse.data;

            setCategories(
                categoryResponse.data || []
            );

            setFormData({
                name: product.name || "",
                sku: product.sku || "",
                barcode: product.barcode || "",
                categoryId:
                    product.categoryId || "",
                price: product.price ?? "",
                gst: product.gst ?? "",
                discount: product.discount ?? "",
                discountType:
                    product.discountType || "NONE",
                quantity: product.quantity ?? "",
                reorderLevel:
                    product.reorderLevel ?? "",
                description:
                    product.description || ""
            });

        } catch (error) {

            console.error(
                "Edit Product Load Error:",
                error
            );

            if (error.response?.status === 404) {

                setError(
                    "Product not found."
                );

            } else if (
                error.response?.status === 403
            ) {

                setError(
                    "You don't have permission to edit products."
                );

            } else {

                setError(
                    "Unable to load product."
                );

            }

        } finally {

            setLoading(false);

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


    // ==============================
    // Update Product
    // ==============================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSaving(true);


        try {

            const product = {

                name: formData.name.trim(),

                sku: formData.sku.trim(),

                barcode: formData.barcode.trim(),

                category: {
                    id: Number(
                        formData.categoryId
                    )
                },

                price: Number(
                    formData.price
                ),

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
                    Number(
                        formData.reorderLevel
                    ),

                description:
                    formData.description.trim()
            };


            await api.put(
                `/products/${id}`,
                product
            );


            navigate("/products");


        } catch (error) {

            console.error(
                "Update Product Error:",
                error
            );

            if (error.response?.data?.message) {

                setError(
                    error.response.data.message
                );

            } else if (
                error.response?.status === 403
            ) {

                setError(
                    "You don't have permission to update this product."
                );

            } else if (
                error.response?.status === 409
            ) {

                setError(
                    "SKU or barcode already exists."
                );

            } else {

                setError(
                    "Unable to update product."
                );

            }

        } finally {

            setSaving(false);

        }
    };


    // ==============================
    // Loading
    // ==============================

    if (loading) {

        return (

            <div className="dashboard-container">

                <Sidebar />

                <div className="dashboard-main">

                    <Navbar />

                    <div className="add-product-content">

                        <div className="products-message">
                            Loading product...
                        </div>

                    </div>

                </div>

            </div>

        );
    }


    // ==============================
    // UI
    // ==============================

    return (

        <div className="dashboard-container">

            <Sidebar />

            <div className="dashboard-main">

                <Navbar />

                <div className="add-product-content">

                    <div className="add-product-header">

                        <div>

                            <h1>
                                Edit Product
                            </h1>

                            <p>
                                Update garment information
                            </p>

                        </div>

                    </div>


                    {error && (

                        <div className="form-error">
                            {error}
                        </div>

                    )}


                    <form
                        className="product-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-group">

                            <label>
                                Product Name *
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                SKU *
                            </label>

                            <input
                                type="text"
                                name="sku"
                                value={formData.sku}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Barcode *
                            </label>

                            <input
                                type="text"
                                name="barcode"
                                value={formData.barcode}
                                onChange={handleChange}
                                required
                            />

                        </div>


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
                                    Select category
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


                        <div className="form-group">

                            <label>
                                Price *
                            </label>

                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                GST (%)
                            </label>

                            <input
                                type="number"
                                name="gst"
                                value={formData.gst}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                            />

                        </div>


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


                        <div className="form-group">

                            <label>
                                Discount
                            </label>

                            <input
                                type="number"
                                name="discount"
                                value={formData.discount}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                disabled={
                                    formData.discountType ===
                                    "NONE"
                                }
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Quantity *
                            </label>

                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                min="0"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Reorder Level *
                            </label>

                            <input
                                type="number"
                                name="reorderLevel"
                                value={formData.reorderLevel}
                                onChange={handleChange}
                                min="0"
                                required
                            />

                        </div>


                        <div className="form-group full-width">

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                            />

                        </div>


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
                                disabled={saving}
                            >

                                {saving
                                    ? "Updating..."
                                    : "Update Product"
                                }

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );
};

export default EditProduct;