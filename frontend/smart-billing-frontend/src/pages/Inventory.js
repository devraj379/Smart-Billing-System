import React, {
    useEffect,
    useMemo,
    useState
} from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AutoRefreshControl from "../components/AutoRefreshControl";
import useAutoRefresh from "../hooks/useAutoRefresh";
import api from "../services/api";

import "../styles/Inventory.css";


const Inventory = () => {

    // ==========================================
    // Inventory
    // ==========================================

    const [inventory, setInventory] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // ==========================================
    // Filters
    // ==========================================

    const [typeFilter, setTypeFilter] =
        useState("ALL");

    const [search, setSearch] =
        useState("");


    // ==========================================
    // Products
    // ==========================================

    const [products, setProducts] =
        useState([]);

    const [productsLoading, setProductsLoading] =
        useState(true);


    // ==========================================
    // Receive Stock
    // ==========================================

    const [showReceiveStock, setShowReceiveStock] =
        useState(false);

    const [selectedProductId, setSelectedProductId] =
        useState("");

    const [stockQuantity, setStockQuantity] =
        useState("");

    const [reference, setReference] =
        useState("");

    const [receivingStock, setReceivingStock] =
        useState(false);

    const [stockSuccess, setStockSuccess] =
        useState("");


    // ==========================================
    // Stock Adjustment
    // ==========================================

    const [showAdjustment, setShowAdjustment] =
        useState(false);

    const [adjustmentProductId, setAdjustmentProductId] =
        useState("");

    const [newStockQuantity, setNewStockQuantity] =
        useState("");

    const [adjustmentReason, setAdjustmentReason] =
        useState("");

    const [adjustingStock, setAdjustingStock] =
        useState(false);

    const [adjustmentSuccess, setAdjustmentSuccess] =
        useState("");


    // ==========================================
    // Load Data
    // ==========================================

    useEffect(() => {

        loadInventory(false);
        loadProducts(false);

    }, []);

    useAutoRefresh(
        () => {
            loadInventory(true);
            loadProducts(true);
        },
        { pauseWhen: showReceiveStock || showAdjustment }
    );


    // ==========================================
    // Load Inventory
    // ==========================================

    const loadInventory = async (silent = false) => {

        try {

            if (!silent) setLoading(true);
            setError("");

            const response =
                await api.get("/inventory");

            setInventory(
                response.data || []
            );

        } catch (error) {

            console.error(
                "Inventory API Error:",
                error
            );

            if (
                error.response?.status === 401
            ) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (
                error.response?.status === 403
            ) {

                setError(
                    "You don't have permission to view inventory."
                );

            } else {

                setError(
                    "Unable to load inventory."
                );

            }

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // Load Products
    // ==========================================

    const loadProducts = async (silent = false) => {

        try {

            if (!silent) setProductsLoading(true);

            const response =
                await api.get("/products");

            setProducts(
                response.data || []
            );

        } catch (error) {

            console.error(
                "Products API Error:",
                error
            );

            setError(
                "Unable to load products."
            );

        } finally {

            setProductsLoading(false);

        }

    };


    // ==========================================
    // Filter Inventory
    // ==========================================

    const filteredInventory =
        useMemo(() => {

            const searchText =
                search
                    .trim()
                    .toLowerCase();


            return inventory.filter(
                (record) => {

                    const productName =
                        record.product?.name
                            ?.toLowerCase() || "";

                    const sku =
                        record.product?.sku
                            ?.toLowerCase() || "";

                    const referenceText =
                        record.reference
                            ?.toLowerCase() || "";


                    const matchesSearch =
                        !searchText ||
                        productName.includes(
                            searchText
                        ) ||
                        sku.includes(
                            searchText
                        ) ||
                        referenceText.includes(
                            searchText
                        );


                    const matchesType =
                        typeFilter === "ALL" ||
                        record.type ===
                            typeFilter;


                    return (
                        matchesSearch &&
                        matchesType
                    );

                }
            );

        }, [
            inventory,
            search,
            typeFilter
        ]);


    // ==========================================
    // Inventory Type Class
    // ==========================================

    const getTypeClass = (
        type
    ) => {

        return `inventory-type ${
            type?.toLowerCase() || ""
        }`;

    };


    // ==========================================
    // Quantity Display
    // ==========================================

    const getQuantityDisplay = (
        record
    ) => {

        if (
            record.type === "SALE"
        ) {

            return `-${record.quantity}`;

        }


        if (
            record.type === "STOCK_IN" ||
            record.type === "RETURN"
        ) {

            return `+${record.quantity}`;

        }


        return record.quantity;

    };


    // ==========================================
    // Open Receive Stock
    // ==========================================

    const openReceiveStock = () => {

        setError("");
        setStockSuccess("");

        setSelectedProductId("");
        setStockQuantity("");
        setReference("");

        setShowReceiveStock(true);

    };


    // ==========================================
    // Close Receive Stock
    // ==========================================

    const closeReceiveStock = () => {

        if (receivingStock) {
            return;
        }

        setShowReceiveStock(false);

    };


    // ==========================================
    // Receive Stock
    // ==========================================

    const handleReceiveStock = async (
        e
    ) => {

        e.preventDefault();

        setError("");
        setStockSuccess("");


        if (!selectedProductId) {

            setError(
                "Please select a product."
            );

            return;

        }


        const quantity =
            Number(stockQuantity);


        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {

            setError(
                "Stock quantity must be greater than zero."
            );

            return;

        }


        try {

            setReceivingStock(true);


            await api.post(
                "/inventory/stock-in",
                {
                    productId:
                        Number(
                            selectedProductId
                        ),

                    quantity:
                        quantity,

                    reference:
                        reference.trim() ||
                        null
                }
            );


            setStockSuccess(
                "Stock received successfully."
            );


            setSelectedProductId("");
            setStockQuantity("");
            setReference("");


            await Promise.all([
                loadInventory(),
                loadProducts()
            ]);


            setTimeout(() => {

                setShowReceiveStock(
                    false
                );

                setStockSuccess("");

            }, 1000);


        } catch (error) {

            console.error(
                "Receive Stock Error:",
                error
            );


            if (
                error.response?.data?.message
            ) {

                setError(
                    error.response.data.message
                );

            } else if (
                error.response?.status === 401
            ) {

                setError(
                    "Session expired. Please login again."
                );

            } else {

                setError(
                    "Unable to receive stock."
                );

            }

        } finally {

            setReceivingStock(false);

        }

    };


    // ==========================================
    // Open Adjustment
    // ==========================================

    const openAdjustment = () => {

        setError("");
        setAdjustmentSuccess("");

        setAdjustmentProductId("");
        setNewStockQuantity("");
        setAdjustmentReason("");

        setShowAdjustment(true);

    };


    // ==========================================
    // Close Adjustment
    // ==========================================

    const closeAdjustment = () => {

        if (adjustingStock) {
            return;
        }

        setShowAdjustment(false);

    };


    // ==========================================
    // Adjust Stock
    // ==========================================

    const handleAdjustment = async (
        e
    ) => {

        e.preventDefault();

        setError("");
        setAdjustmentSuccess("");


        if (!adjustmentProductId) {

            setError(
                "Please select a product."
            );

            return;

        }


        const quantity =
            Number(newStockQuantity);


        if (
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {

            setError(
                "Stock quantity cannot be negative."
            );

            return;

        }


        try {

            setAdjustingStock(true);


            await api.post(
                "/inventory/adjustment",
                {
                    productId:
                        Number(
                            adjustmentProductId
                        ),

                    newQuantity:
                        quantity,

                    reason:
                        adjustmentReason.trim() ||
                        null
                }
            );


            setAdjustmentSuccess(
                "Stock adjusted successfully."
            );


            setAdjustmentProductId("");
            setNewStockQuantity("");
            setAdjustmentReason("");


            await Promise.all([
                loadInventory(),
                loadProducts()
            ]);


            setTimeout(() => {

                setShowAdjustment(false);
                setAdjustmentSuccess("");

            }, 1000);


        } catch (error) {

            console.error(
                "Stock Adjustment Error:",
                error
            );


            if (
                error.response?.data?.message
            ) {

                setError(
                    error.response.data.message
                );

            } else if (
                error.response?.status === 401
            ) {

                setError(
                    "Session expired. Please login again."
                );

            } else {

                setError(
                    "Unable to adjust stock."
                );

            }

        } finally {

            setAdjustingStock(false);

        }

    };


    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="dashboard-container">

            <Sidebar />


            <div className="dashboard-main">

                <Navbar />


                <div className="inventory-content">


                    {/* =================================
                        Header
                    ================================= */}

                    <div className="inventory-header">

                        <div>

                            <h1>
                                Inventory
                            </h1>

                            <p>
                                Track garment stock
                                movements
                            </p>

                        </div>


                        <div className="inventory-header-actions">
                            <AutoRefreshControl
                                onRefresh={() => {
                                    loadInventory(false);
                                    loadProducts(false);
                                }}
                                refreshing={loading}
                            />

                            <button
                                type="button"
                                className="receive-stock-button"
                                onClick={
                                    openReceiveStock
                                }
                            >
                                + Receive Stock
                            </button>


                            <button
                                type="button"
                                className="adjust-stock-button"
                                onClick={
                                    openAdjustment
                                }
                            >
                                Adjust Stock
                            </button>

                        </div>

                    </div>


                    {/* =================================
                        Error
                    ================================= */}

                    {error && (

                        <div className="inventory-error">

                            {error}

                        </div>

                    )}


                    {/* =================================
                        Success
                    ================================= */}

                    {stockSuccess && (

                        <div className="inventory-success">

                            {stockSuccess}

                        </div>

                    )}


                    {adjustmentSuccess && (

                        <div className="inventory-success">

                            {adjustmentSuccess}

                        </div>

                    )}


                    {/* =================================
                        Summary
                    ================================= */}

                    <div className="inventory-summary">


                        <div className="inventory-summary-card">

                            <span>
                                Total Records
                            </span>

                            <strong>
                                {inventory.length}
                            </strong>

                        </div>


                        <div className="inventory-summary-card">

                            <span>
                                Stock In
                            </span>

                            <strong>
                                {
                                    inventory.filter(
                                        (item) =>
                                            item.type ===
                                            "STOCK_IN"
                                    ).length
                                }
                            </strong>

                        </div>


                        <div className="inventory-summary-card">

                            <span>
                                Sales
                            </span>

                            <strong>
                                {
                                    inventory.filter(
                                        (item) =>
                                            item.type ===
                                            "SALE"
                                    ).length
                                }
                            </strong>

                        </div>


                        <div className="inventory-summary-card">

                            <span>
                                Returns
                            </span>

                            <strong>
                                {
                                    inventory.filter(
                                        (item) =>
                                            item.type ===
                                            "RETURN"
                                    ).length
                                }
                            </strong>

                        </div>

                    </div>


                    {/* =================================
                        Filters
                    ================================= */}

                    <div className="inventory-filters">

                        <input
                            type="text"
                            placeholder="Search product, SKU or reference..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                        />


                        <select
                            value={typeFilter}
                            onChange={(e) =>
                                setTypeFilter(
                                    e.target.value
                                )
                            }
                        >

                            <option value="ALL">
                                All Types
                            </option>

                            <option value="STOCK_IN">
                                Stock In
                            </option>

                            <option value="SALE">
                                Sale
                            </option>

                            <option value="RETURN">
                                Return
                            </option>

                            <option value="ADJUSTMENT">
                                Adjustment
                            </option>

                        </select>


                        <button
                            type="button"
                            onClick={() => {

                                setSearch("");
                                setTypeFilter("ALL");

                            }}
                        >
                            Reset
                        </button>

                    </div>


                    {/* =================================
                        Inventory Table
                    ================================= */}

                    {loading ? (

                        <div className="inventory-empty">

                            Loading inventory...

                        </div>

                    ) : filteredInventory.length === 0 ? (

                        <div className="inventory-empty">

                            <h3>
                                No inventory records
                            </h3>

                            <p>
                                Stock movements will
                                appear here.
                            </p>

                        </div>

                    ) : (

                        <div className="inventory-table-card">

                            <div className="inventory-table-wrapper">

                                <table className="inventory-table">

                                    <thead>

                                        <tr>

                                            <th>
                                                Date
                                            </th>

                                            <th>
                                                Product
                                            </th>

                                            <th>
                                                SKU
                                            </th>

                                            <th>
                                                Type
                                            </th>

                                            <th>
                                                Quantity
                                            </th>

                                            <th>
                                                Reference
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {filteredInventory.map(
                                            (record) => (

                                                <tr
                                                    key={
                                                        record.id
                                                    }
                                                >

                                                    <td>

                                                        {record.createdAt

                                                            ? new Date(
                                                                record.createdAt
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )

                                                            : "-"
                                                        }

                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                record.product?.name ||
                                                                "-"
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>

                                                        {
                                                            record.product?.sku ||
                                                            "-"
                                                        }

                                                    </td>


                                                    <td>

                                                        <span
                                                            className={
                                                                getTypeClass(
                                                                    record.type
                                                                )
                                                            }
                                                        >

                                                            {
                                                                record.type ||
                                                                "-"
                                                            }

                                                        </span>

                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                getQuantityDisplay(
                                                                    record
                                                                )
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>

                                                        {
                                                            record.reference ||
                                                            "-"
                                                        }

                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    )}


                    {/* =================================
                        Receive Stock Modal
                    ================================= */}

                    {showReceiveStock && (

                        <div
                            className="inventory-modal-overlay"
                            onClick={
                                closeReceiveStock
                            }
                        >

                            <div
                                className="inventory-modal"
                                onClick={(e) =>
                                    e.stopPropagation()
                                }
                            >

                                <div
                                    className="inventory-modal-header"
                                >

                                    <div>

                                        <h2>
                                            Receive Stock
                                        </h2>

                                        <p>
                                            Add new stock to
                                            your inventory
                                        </p>

                                    </div>


                                    <button
                                        type="button"
                                        className="inventory-modal-close"
                                        onClick={
                                            closeReceiveStock
                                        }
                                        disabled={
                                            receivingStock
                                        }
                                    >
                                        ✕
                                    </button>

                                </div>


                                <form
                                    onSubmit={
                                        handleReceiveStock
                                    }
                                >

                                    <div
                                        className="inventory-form-group"
                                    >

                                        <label>
                                            Product *
                                        </label>


                                        <select
                                            value={
                                                selectedProductId
                                            }
                                            onChange={(e) =>
                                                setSelectedProductId(
                                                    e.target.value
                                                )
                                            }
                                            disabled={
                                                productsLoading ||
                                                receivingStock
                                            }
                                        >

                                            <option value="">

                                                {productsLoading
                                                    ? "Loading products..."
                                                    : "Select product"
                                                }

                                            </option>


                                            {products.map(
                                                (product) => (

                                                    <option
                                                        key={
                                                            product.id
                                                        }
                                                        value={
                                                            product.id
                                                        }
                                                    >

                                                        {
                                                            product.name
                                                        }

                                                        {" "}
                                                        (
                                                        {
                                                            product.sku
                                                        }
                                                        )

                                                        {" — Stock: "}
                                                        {
                                                            product.quantity
                                                        }

                                                    </option>

                                                )
                                            )}

                                        </select>

                                    </div>


                                    <div
                                        className="inventory-form-group"
                                    >

                                        <label>
                                            Quantity *
                                        </label>


                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={
                                                stockQuantity
                                            }
                                            onChange={(e) =>
                                                setStockQuantity(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter quantity"
                                            disabled={
                                                receivingStock
                                            }
                                        />

                                    </div>


                                    <div
                                        className="inventory-form-group"
                                    >

                                        <label>
                                            Reference
                                        </label>


                                        <input
                                            type="text"
                                            value={
                                                reference
                                            }
                                            onChange={(e) =>
                                                setReference(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Supplier / Purchase No."
                                            maxLength="100"
                                            disabled={
                                                receivingStock
                                            }
                                        />

                                    </div>


                                    <div
                                        className="inventory-modal-actions"
                                    >

                                        <button
                                            type="button"
                                            className="inventory-cancel-button"
                                            onClick={
                                                closeReceiveStock
                                            }
                                            disabled={
                                                receivingStock
                                            }
                                        >
                                            Cancel
                                        </button>


                                        <button
                                            type="submit"
                                            className="inventory-submit-button"
                                            disabled={
                                                receivingStock ||
                                                productsLoading
                                            }
                                        >

                                            {receivingStock
                                                ? "Adding Stock..."
                                                : "Add Stock"
                                            }

                                        </button>

                                    </div>

                                </form>

                            </div>

                        </div>

                    )}


                    {/* =================================
                        Adjustment Modal
                    ================================= */}

                    {showAdjustment && (

                        <div
                            className="inventory-modal-overlay"
                            onClick={
                                closeAdjustment
                            }
                        >

                            <div
                                className="inventory-modal"
                                onClick={(e) =>
                                    e.stopPropagation()
                                }
                            >

                                <div
                                    className="inventory-modal-header"
                                >

                                    <div>

                                        <h2>
                                            Adjust Stock
                                        </h2>

                                        <p>
                                            Correct the physical
                                            stock quantity
                                        </p>

                                    </div>


                                    <button
                                        type="button"
                                        className="inventory-modal-close"
                                        onClick={
                                            closeAdjustment
                                        }
                                        disabled={
                                            adjustingStock
                                        }
                                    >
                                        ✕
                                    </button>

                                </div>


                                {adjustmentSuccess && (

                                    <div className="inventory-success">

                                        {
                                            adjustmentSuccess
                                        }

                                    </div>

                                )}


                                <form
                                    onSubmit={
                                        handleAdjustment
                                    }
                                >


                                    {/* Product */}

                                    <div
                                        className="inventory-form-group"
                                    >

                                        <label>
                                            Product *
                                        </label>


                                        <select
                                            value={
                                                adjustmentProductId
                                            }
                                            onChange={(e) =>
                                                setAdjustmentProductId(
                                                    e.target.value
                                                )
                                            }
                                            disabled={
                                                productsLoading ||
                                                adjustingStock
                                            }
                                        >

                                            <option value="">

                                                {productsLoading
                                                    ? "Loading products..."
                                                    : "Select product"
                                                }

                                            </option>


                                            {products.map(
                                                (product) => (

                                                    <option
                                                        key={
                                                            product.id
                                                        }
                                                        value={
                                                            product.id
                                                        }
                                                    >

                                                        {
                                                            product.name
                                                        }

                                                        {" "}
                                                        (
                                                        {
                                                            product.sku
                                                        }
                                                        )

                                                        {" — Current Stock: "}
                                                        {
                                                            product.quantity
                                                        }

                                                    </option>

                                                )
                                            )}

                                        </select>

                                    </div>


                                    {/* New quantity */}

                                    <div
                                        className="inventory-form-group"
                                    >

                                        <label>
                                            New Physical Stock *
                                        </label>


                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={
                                                newStockQuantity
                                            }
                                            onChange={(e) =>
                                                setNewStockQuantity(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter actual stock quantity"
                                            disabled={
                                                adjustingStock
                                            }
                                        />

                                    </div>


                                    {/* Reason */}

                                    <div
                                        className="inventory-form-group"
                                    >

                                        <label>
                                            Reason
                                        </label>


                                        <select
                                            value={
                                                adjustmentReason
                                            }
                                            onChange={(e) =>
                                                setAdjustmentReason(
                                                    e.target.value
                                                )
                                            }
                                            disabled={
                                                adjustingStock
                                            }
                                        >

                                            <option value="">
                                                Select reason
                                            </option>

                                            <option value="Physical Count Correction">
                                                Physical Count Correction
                                            </option>

                                            <option value="Damaged">
                                                Damaged
                                            </option>

                                            <option value="Lost">
                                                Lost
                                            </option>

                                            <option value="Missing">
                                                Missing
                                            </option>

                                            <option value="Other">
                                                Other
                                            </option>

                                        </select>

                                    </div>


                                    {/* Buttons */}

                                    <div
                                        className="inventory-modal-actions"
                                    >

                                        <button
                                            type="button"
                                            className="inventory-cancel-button"
                                            onClick={
                                                closeAdjustment
                                            }
                                            disabled={
                                                adjustingStock
                                            }
                                        >
                                            Cancel
                                        </button>


                                        <button
                                            type="submit"
                                            className="inventory-submit-button"
                                            disabled={
                                                adjustingStock ||
                                                productsLoading
                                            }
                                        >

                                            {adjustingStock
                                                ? "Saving..."
                                                : "Save Adjustment"
                                            }

                                        </button>

                                    </div>

                                </form>

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
};


export default Inventory;