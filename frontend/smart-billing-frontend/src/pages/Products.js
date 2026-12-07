import React, { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AutoRefreshControl from "../components/AutoRefreshControl";
import useAutoRefresh from "../hooks/useAutoRefresh";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import "../styles/Products.css";


const Products = () => {

    // ==============================
    // State
    // ==============================

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [category, setCategory] = useState("");

    // Category modal
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [newCatName, setNewCatName] = useState("");
    const [newCatDesc, setNewCatDesc] = useState("");
    const [savingCategory, setSavingCategory] = useState(false);
    

    // ==============================
    // Fetch Products & Categories
    // ==============================

    useEffect(() => {
        fetchProducts(false);
        fetchCategories();
    }, []);

    useAutoRefresh(
        () => {
            fetchProducts(true);
            fetchCategories();
        },
        { pauseWhen: showCategoryModal }
    );

    const fetchCategories = async () => {
        try {
            const response = await api.get("/categories");
            setCategories(response.data || []);
        } catch (err) {
            console.error("Categories fetch error:", err);
        }
    };


    const fetchProducts = async (silent = false) => {

        try {

            if (!silent) setLoading(true);

            setError("");

            const response =
                await api.get("/products");

            setProducts(response.data || []);

        } catch (error) {

            console.error(
                "Products API Error:",
                error
            );

            if (error.response?.status === 401) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (error.response?.status === 403) {

                setError(
                    "You don't have permission to view products."
                );

            } else {

                setError(
                    "Unable to load products."
                );

            }

        } finally {

            setLoading(false);

        }
    };


    // ==============================
    // Filter Products
    // ==============================

    const filteredProducts =
        products.filter((product) => {

            const matchesSearch =
                product.name
                    ?.toLowerCase()
                    .includes(search.toLowerCase()) ||

                product.sku
                    ?.toLowerCase()
                    .includes(search.toLowerCase());


            const matchesCategory =
                category === "" ||
                product.categoryName === category;


            return matchesSearch &&
                matchesCategory;

        });


    // ==============================
    // Stock Status
    // ==============================

    const getStockStatus = (product) => {

        const quantity =
            Number(product.quantity || 0);

        const reorderLevel =
            Number(
                product.reorderLevel ?? 5
            );


        if (quantity === 0) {

            return "Out of Stock";

        }


        if (quantity <= reorderLevel) {

            return "Low Stock";

        }


        return "In Stock";

    };

    const navigate = useNavigate();

    const handleDelete = async (id) => {

    const confirmed = window.confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await api.delete(`/products/${id}`);

        setProducts((previousProducts) =>
            previousProducts.filter(
                (product) => product.id !== id
            )
        );

    } catch (error) {

        console.error(
            "Delete Product Error:",
            error
        );

        if (error.response?.status === 403) {

            setError(
                "You don't have permission to delete products."
            );

        } else if (error.response?.status === 409) {

            setError(
                "This product cannot be deleted because it is being used."
            );

        } else {

            setError(
                "Unable to delete product."
            );

        }

    }
};

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!newCatName.trim()) return;

        try {
            setSavingCategory(true);
            const res = await api.post("/categories", {
                name: newCatName.trim(),
                description: newCatDesc.trim()
            });
            setCategories((prev) => [...prev, res.data]);
            setNewCatName("");
            setNewCatDesc("");
            setSuccess("Category created successfully!");
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            console.error("Create category error:", err);
            setError("Failed to create category. Name may already exist.");
        } finally {
            setSavingCategory(false);
        }
    };

    const handleDeleteCategory = async (id, name) => {
        const ok = window.confirm(`Delete category "${name}"?`);
        if (!ok) return;

        try {
            await api.delete(`/categories/${id}`);
            setCategories((prev) => prev.filter((c) => c.id !== id));
            setSuccess(`Category "${name}" deleted.`);
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            console.error("Delete category error:", err);
            setError("Cannot delete category in use by products.");
        }
    };

    const handleExportCSV = () => {
        if (!filteredProducts || filteredProducts.length === 0) {
            alert("No products found matching your current filter.");
            return;
        }

        const headers = [
            "Product ID",
            "Name",
            "SKU",
            "Barcode",
            "Category",
            "Price (INR)",
            "Stock Quantity",
            "GST Rate (%)",
            "Discount Type",
            "Discount Value"
        ];

        const rows = filteredProducts.map((p) => [
            p.id,
            `"${(p.name || "").replace(/"/g, '""')}"`,
            `"${p.sku || ""}"`,
            `"${p.barcode || ""}"`,
            `"${(p.categoryName || p.category?.name || "General").replace(/"/g, '""')}"`,
            Number(p.price || 0).toFixed(2),
            p.quantity || 0,
            p.gst || 0,
            `"${p.discountType || "NONE"}"`,
            p.discount || 0
        ]);

        const csvString = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Products_Catalog_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    // ==============================
    // UI
    // ==============================

    return (

        <div className="dashboard-container">


            <Sidebar />


            <div className="dashboard-main">


                <Navbar />


                <div className="products-content">


                    {/* =========================
                        Header
                    ========================= */}

                    <div className="products-header">

                        <div>

                            <h1>
                                Products
                            </h1>

                            <p>
                                Manage your product catalog, pricing, and stock
                            </p>

                        </div>

                        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                            <AutoRefreshControl
                                onRefresh={() => {
                                    fetchProducts(false);
                                    fetchCategories();
                                }}
                                refreshing={loading}
                            />

                            <button
                                className="add-product-button"
                                style={{ background: "#059669" }}
                                onClick={handleExportCSV}
                                title="Download products list as CSV"
                            >
                                📥 Export CSV
                            </button>

                            <button
                                className="add-product-button"
                                style={{ background: "#4b5563" }}
                                onClick={() => setShowCategoryModal(true)}
                            >
                                🏷️ Categories
                            </button>

                            <button
                                className="add-product-button"
                                onClick={() => navigate("/products/add")}
                            >
                                + Add Product
                            </button>
                        </div>

                    </div>


                    {/* =========================
                        Error & Success
                    ========================= */}

                    {error && (

                        <div className="products-error">

                            {error}

                        </div>

                    )}

                    {success && (
                        <div className="products-error" style={{ background: "#dcfce7", color: "#166534", border: "1px solid #86efac" }}>
                            {success}
                        </div>
                    )}


                    {/* =========================
                        Search & Filter
                    ========================= */}

                    <div className="products-toolbar">


                        <div className="product-search">

                            <input
                                type="text"
                                placeholder="Search products by name or SKU..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                            />

                        </div>


                        <select
                            className="category-filter"
                            value={category}
                            onChange={(e) =>
                                setCategory(
                                    e.target.value
                                )
                            }
                        >

                            <option value="">
                                All Categories
                            </option>

                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.name}>
                                    {cat.name}
                                </option>
                            ))}

                        </select>

                    </div>


                    {/* =========================
                        Products Table
                    ========================= */}

                    <div className="products-table-section">


                        {loading ? (

                            <div className="products-message">

                                Loading products...

                            </div>

                        ) : filteredProducts.length === 0 ? (

                            <div className="products-message">

                                No products found.

                            </div>

                        ) : (

                            <table className="products-table">


                                <thead>

                                    <tr>

                                        <th>
                                            Product
                                        </th>

                                        <th>
                                            SKU
                                        </th>

                                        <th>
                                            Category
                                        </th>

                                        <th>
                                            Price
                                        </th>

                                        <th>
                                            Stock
                                        </th>

                                        <th>
                                            Reorder Level
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Actions
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredProducts.map(
                                        (product) => (

                                            <tr
                                                key={
                                                    product.id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            product.name
                                                        }
                                                    </strong>

                                                </td>


                                                <td>
                                                    {
                                                        product.sku
                                                    }
                                                </td>


                                                <td>
                                                    {
                                                        product.categoryName ||
                                                        "Garment"
                                                    }
                                                </td>


                                                <td>

                                                    ₹
                                                    {Number(
                                                        product.price ||
                                                        0
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}

                                                </td>


                                                <td>
                                                    {
                                                        product.quantity ??
                                                        0
                                                    }
                                                </td>


                                                <td>
                                                    {
                                                        product.reorderLevel ??
                                                        5
                                                    }
                                                </td>


                                                <td>

                                                    <span
                                                        className={
                                                            `stock-status ${getStockStatus(
                                                                product
                                                            )
                                                                .toLowerCase()
                                                                .replace(
                                                                    /\s+/g,
                                                                    "-"
                                                                )
                                                            }`
                                                        }
                                                    >
                                                        {
                                                            getStockStatus(
                                                                product
                                                            )
                                                        }
                                                    </span>

                                                </td>


                                                <td>

                                                    <div className="product-actions">

                                                        <button
                                                            onClick={() =>
                                                                navigate(`/products/edit/${product.id}`)
                                                            }
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(product.id)}
                                                        >
                                                            Delete
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        )}

                    </div>


                </div>

                {/* Categories Management Modal */}
                {showCategoryModal && (
                    <div
                        style={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            width: "100vw",
                            height: "100vh",
                            background: "rgba(17, 24, 39, 0.55)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 1050,
                            padding: "16px"
                        }}
                    >
                        <div
                            style={{
                                background: "#ffffff",
                                borderRadius: "14px",
                                width: "100%",
                                maxWidth: "560px",
                                maxHeight: "85vh",
                                display: "flex",
                                flexDirection: "column",
                                overflow: "hidden",
                                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    padding: "16px 20px",
                                    borderBottom: "1px solid #e5e7eb"
                                }}
                            >
                                <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700 }}>
                                    Manage Product Categories
                                </h3>
                                <button
                                    onClick={() => setShowCategoryModal(false)}
                                    style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}
                                >
                                    ✕
                                </button>
                            </div>

                            <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1 }}>
                                {/* Add category form */}
                                <form
                                    onSubmit={handleCreateCategory}
                                    style={{
                                        background: "#f9fafb",
                                        padding: "14px",
                                        borderRadius: "8px",
                                        marginBottom: "16px",
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "10px"
                                    }}
                                >
                                    <h4 style={{ margin: 0, fontSize: "0.95rem", color: "#374151" }}>
                                        + Add New Category
                                    </h4>
                                    <input
                                        type="text"
                                        placeholder="Category Name (e.g. Dairy, Beverages) *"
                                        value={newCatName}
                                        onChange={(e) => setNewCatName(e.target.value)}
                                        required
                                        style={{
                                            padding: "8px 12px",
                                            border: "1px solid #d1d5db",
                                            borderRadius: "6px"
                                        }}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Description (optional)"
                                        value={newCatDesc}
                                        onChange={(e) => setNewCatDesc(e.target.value)}
                                        style={{
                                            padding: "8px 12px",
                                            border: "1px solid #d1d5db",
                                            borderRadius: "6px"
                                        }}
                                    />
                                    <button
                                        type="submit"
                                        disabled={savingCategory}
                                        style={{
                                            alignSelf: "flex-end",
                                            background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                                            color: "#fff",
                                            border: "none",
                                            padding: "8px 16px",
                                            borderRadius: "8px",
                                            fontWeight: 600,
                                            cursor: "pointer"
                                        }}
                                    >
                                        {savingCategory ? "Adding..." : "Add Category"}
                                    </button>
                                </form>

                                {/* List existing */}
                                <h4 style={{ margin: "0 0 10px 0", fontSize: "0.95rem", color: "#374151" }}>
                                    Existing Categories ({categories.length})
                                </h4>
                                {categories.length === 0 ? (
                                    <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>No categories created yet.</p>
                                ) : (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                        {categories.map((c) => (
                                            <div
                                                key={c.id}
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    padding: "10px 12px",
                                                    border: "1px solid #e5e7eb",
                                                    borderRadius: "6px",
                                                    background: "#fff"
                                                }}
                                            >
                                                <div>
                                                    <strong style={{ fontSize: "0.95rem" }}>{c.name}</strong>
                                                    {c.description && (
                                                        <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#6b7280" }}>
                                                            {c.description}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteCategory(c.id, c.name)}
                                                    style={{
                                                        background: "#fee2e2",
                                                        color: "#dc2626",
                                                        border: "none",
                                                        padding: "4px 8px",
                                                        borderRadius: "4px",
                                                        fontSize: "0.8rem",
                                                        cursor: "pointer"
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div
                                style={{
                                    padding: "12px 20px",
                                    borderTop: "1px solid #e5e7eb",
                                    display: "flex",
                                    justifyContent: "flex-end"
                                }}
                            >
                                <button
                                    onClick={() => setShowCategoryModal(false)}
                                    style={{
                                        background: "#f3f4f6",
                                        border: "1px solid #d1d5db",
                                        padding: "8px 16px",
                                        borderRadius: "6px",
                                        cursor: "pointer",
                                        fontWeight: 600
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>

        </div>

    );
};


export default Products;