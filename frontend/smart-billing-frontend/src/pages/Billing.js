import React, {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";


import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BarcodeScannerModal from "../components/BarcodeScannerModal";
import api from "../services/api";

import "../styles/Billing.css";


const Billing = () => {


    const navigate = useNavigate();
    // ==============================
    // Barcode / Scanner
    // ==============================

    const [barcode, setBarcode] = useState("");
    const [scannerOpen, setScannerOpen] = useState(false);


    // ==============================
    // Cart
    // ==============================

    const [cart, setCart] = useState([]);


    // ==============================
    // Customer
    // ==============================

    const [customers, setCustomers] = useState([]);
    const [customerId, setCustomerId] = useState("");


    // ==============================
    // Payment & Udhar
    // ==============================

    const [paymentMethod, setPaymentMethod] =
        useState("CASH");
    const [paymentMode, setPaymentMode] =
        useState("FULL"); // "FULL" | "PARTIAL" | "UDHAR"
    const [partialPaidAmount, setPartialPaidAmount] =
        useState("");
    const [dueDate, setDueDate] =
        useState("");
    const [creditNote, setCreditNote] =
        useState("");


    // ==============================
    // Bill Discount
    // ==============================

    const [billDiscount, setBillDiscount] =
        useState("0");

    const [billDiscountType, setBillDiscountType] =
        useState("FIXED");


    // ==============================
    // Loading / Messages
    // ==============================

    const [searching, setSearching] =
        useState(false);

    const [loadingCustomers, setLoadingCustomers] =
        useState(true);

    const [creatingBill, setCreatingBill] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    // Quick Product Picker & Quick Customer Modal States
    const [allProducts, setAllProducts] = useState([]);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [newCustomer, setNewCustomer] = useState({
        name: "",
        phone: "",
        email: "",
        address: ""
    });
    const [savingCustomer, setSavingCustomer] = useState(false);
    const [customerModalError, setCustomerModalError] = useState("");

    // Unlisted / Direct Item Entry
    const [showCustomItemForm, setShowCustomItemForm] = useState(false);
    const [customItem, setCustomItem] = useState({
        name: "",
        price: "",
        quantity: "1",
        discountType: "NONE",
        discount: "0",
        gst: "0"
    });

    // ==============================
    // Load Customers & Products
    // ==============================

    useEffect(() => {
        fetchCustomers();
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await api.get("/products");
            setAllProducts(response.data || []);
        } catch (err) {
            console.error("Products catalog fetch error:", err);
        }
    };

    const handleQuickCreateCustomer = async (e) => {
        e.preventDefault();
        if (!newCustomer.name?.trim()) {
            setCustomerModalError("Customer name is required.");
            return;
        }
        if (!newCustomer.phone?.trim()) {
            setCustomerModalError("Phone number is required.");
            return;
        }

        try {
            setSavingCustomer(true);
            setCustomerModalError("");
            const response = await api.post("/customers", {
                name: newCustomer.name.trim(),
                phone: newCustomer.phone.trim(),
                email: newCustomer.email?.trim() || null,
                address: newCustomer.address?.trim() || null
            });

            const created = response.data;
            setCustomers((prev) => [...prev, created]);
            setCustomerId(created.id);
            setShowCustomerModal(false);
            setNewCustomer({ name: "", phone: "", email: "", address: "" });
            setSuccess(`Customer "${created.name}" created and selected!`);
        } catch (err) {
            console.error("Quick Customer Create Error:", err);
            setCustomerModalError(
                err.response?.data?.message || "Failed to create customer."
            );
        } finally {
            setSavingCustomer(false);
        }
    };

    const fetchCustomers = async () => {

        try {

            setLoadingCustomers(true);

            const response =
                await api.get("/customers");

            setCustomers(
                response.data || []
            );

        } catch (error) {

            console.error(
                "Customers API Error:",
                error
            );

            if (error.response?.status === 401) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (error.response?.status === 403) {

                setError(
                    "You don't have permission to view customers."
                );

            } else {

                setError(
                    "Unable to load customers."
                );

            }

        } finally {

            setLoadingCustomers(false);

        }

    };


    // ==============================
    // Find Product By Barcode or Name / SKU
    // ==============================

    const findProductByBarcode = async (barcodeValue) => {
        if (!barcodeValue?.trim()) {
            return;
        }

        const query = barcodeValue.trim();

        try {
            setSearching(true);
            setError("");
            setSuccess("");

            // 1. Try exact barcode match first
            try {
                const response = await api.get(
                    `/products/barcode/${encodeURIComponent(query)}`
                );
                if (response.data) {
                    addProductToCart(response.data);
                    setBarcode("");
                    return;
                }
            } catch (barcodeErr) {
                // If 404, fall through to name/SKU search
            }

            // 2. Fallback search by product name / SKU
            const searchResponse = await api.get(
                `/products/search?name=${encodeURIComponent(query)}`
            );

            if (searchResponse.data && searchResponse.data.length > 0) {
                const matched = searchResponse.data.find(
                    (p) => p.sku?.toLowerCase() === query.toLowerCase() ||
                           p.name?.toLowerCase() === query.toLowerCase()
                ) || searchResponse.data[0];

                addProductToCart(matched);
                setBarcode("");
                return;
            }

            setError(`No product found matching barcode or name "${query}".`);
        } catch (error) {
            console.error("Product Search Error:", error);
            if (error.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else {
                setError("Unable to find product.");
            }
        } finally {
            setSearching(false);
        }
    };


    // ==============================
    // Manual / Physical Scanner
    // ==============================

    const handleBarcodeSearch = async (e) => {

        e.preventDefault();

        await findProductByBarcode(
            barcode
        );

    };


    const startBarcodeScanner = () => {
        setError("");
        setScannerOpen(true);
    };

    const handleScannedBarcode = async (decodedText) => {
        setBarcode(decodedText);
        await findProductByBarcode(decodedText);
    };


    // ==============================
    // Add Product To Cart
    // ==============================

    const addProductToCart = (product) => {

        setCart((previousCart) => {

            const existingProduct =
                previousCart.find(
                    (item) =>
                        item.id === product.id
                );

            const availableQuantity =
                Number(
                    product.quantity || 0
                );


            // Out of stock

            if (
                availableQuantity <= 0
            ) {

                setError(
                    `${product.name} is out of stock.`
                );

                return previousCart;

            }


            // Product already in cart

            if (existingProduct) {

                const currentQuantity =
                    Number(
                        existingProduct.quantity || 0
                    );

                const existingAvailableQuantity =
                    Number(
                        existingProduct
                            .availableQuantity ??
                        availableQuantity
                    );


                if (
                    currentQuantity >=
                    existingAvailableQuantity
                ) {

                    setError(
                        `Only ${existingAvailableQuantity} units of ${product.name} are available.`
                    );

                    return previousCart;

                }


                setError("");

                return previousCart.map(
                    (item) =>
                        item.id === product.id
                            ? {
                                ...item,
                                quantity:
                                    currentQuantity + 1
                            }
                            : item
                );

            }


            // New product

            setError("");

            return [
                ...previousCart,
                {
                    ...product,
                    quantity: 1,
                    availableQuantity:
                        availableQuantity
                }
            ];

        });

    };


    // ==============================
    // Change Quantity
    // ==============================

    const updateQuantity = (
        productId,
        value
    ) => {

        const requestedQuantity =
            Number(value);

        if (
            !Number.isInteger(
                requestedQuantity
            ) ||
            requestedQuantity < 1
        ) {

            return;

        }


        setCart(
            (previousCart) => {

                return previousCart.map(
                    (item) => {

                        if (
                            item.id !==
                            productId
                        ) {

                            return item;

                        }

                        // Unlisted/custom items have no catalog stock cap
                        if (item.isCustom) {
                            setError("");
                            return {
                                ...item,
                                quantity: requestedQuantity
                            };
                        }

                        const availableQuantity =
                            Number(
                                item.availableQuantity ||
                                0
                            );


                        const finalQuantity =
                            Math.min(
                                requestedQuantity,
                                availableQuantity
                            );


                        if (
                            requestedQuantity >
                            availableQuantity
                        ) {

                            setError(
                                `Only ${availableQuantity} units of ${item.name} are available.`
                            );

                        } else {

                            setError("");

                        }


                        return {
                            ...item,
                            quantity:
                                finalQuantity
                        };

                    }
                );

            }
        );

    };


    // ==============================
    // Remove Product
    // ==============================

    const removeFromCart = (
        productId
    ) => {

        setCart(
            (previousCart) =>
                previousCart.filter(
                    (item) =>
                        item.id !==
                        productId
                )
        );

    };

    // ==============================
    // Add Unlisted / Custom Item Directly
    // ==============================

    const handleAddCustomItem = (e) => {
        e.preventDefault();
        const trimmedName = customItem.name.trim();
        const parsedPrice = Number(customItem.price);
        const parsedQty = Number(customItem.quantity || 1);
        const discountType = customItem.discountType || "NONE";
        const parsedDiscount =
            discountType === "NONE" ? 0 : Number(customItem.discount || 0);
        const parsedGst = Number(customItem.gst || 0);

        if (!trimmedName) {
            setError("Please enter an item name for the unlisted item.");
            return;
        }
        if (
            customItem.price === "" ||
            Number.isNaN(parsedPrice) ||
            parsedPrice < 0
        ) {
            setError("Please enter a valid non-negative price for the unlisted item.");
            return;
        }
        if (!Number.isInteger(parsedQty) || parsedQty < 1) {
            setError("Quantity must be at least 1.");
            return;
        }
        if (Number.isNaN(parsedDiscount) || parsedDiscount < 0) {
            setError("Discount cannot be negative.");
            return;
        }
        if (discountType === "PERCENTAGE" && parsedDiscount > 100) {
            setError("Percentage discount cannot exceed 100%.");
            return;
        }
        if (discountType === "FIXED" && parsedDiscount > parsedPrice) {
            setError("Fixed discount cannot exceed item price.");
            return;
        }
        if (Number.isNaN(parsedGst) || parsedGst < 0 || parsedGst > 100) {
            setError("GST % must be between 0 and 100.");
            return;
        }

        const normalizedPrice = Number(parsedPrice.toFixed(2));
        const normalizedDiscount = Number(parsedDiscount.toFixed(2));
        const normalizedGst = Number(parsedGst.toFixed(2));

        setError("");
        setCart((previousCart) => {
            const matchingIndex = previousCart.findIndex(
                (entry) =>
                    entry.isCustom &&
                    entry.name.toLowerCase() === trimmedName.toLowerCase() &&
                    Number(entry.price) === normalizedPrice &&
                    (entry.discountType || "NONE") === discountType &&
                    Number(entry.discount || 0) === normalizedDiscount &&
                    Number(entry.gst || 0) === normalizedGst
            );

            if (matchingIndex >= 0) {
                return previousCart.map((entry, idx) =>
                    idx === matchingIndex
                        ? { ...entry, quantity: Number(entry.quantity || 0) + parsedQty }
                        : entry
                );
            }

            return [
                ...previousCart,
                {
                    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    isCustom: true,
                    name: trimmedName,
                    sku: "UNLISTED",
                    price: normalizedPrice,
                    discount: normalizedDiscount,
                    discountType,
                    gst: normalizedGst,
                    quantity: parsedQty,
                    availableQuantity: null
                }
            ];
        });

        setSuccess(`Added "${trimmedName}" directly to bill.`);
        setCustomItem({
            name: "",
            price: "",
            quantity: "1",
            discountType: "NONE",
            discount: "0",
            gst: "0"
        });
    };


    // ==============================
    // Product Selling Price
    // ==============================

    const getUnitSellingPrice = (
        product
    ) => {

        const price =
            Number(
                product.price || 0
            );

        const discount =
            Number(
                product.discount || 0
            );

        const discountType =
            product.discountType ||
            "NONE";


        if (
            discountType ===
            "PERCENTAGE"
        ) {

            return Math.max(
                price -
                    (
                        price *
                        discount
                    ) /
                        100,
                0
            );

        }


        if (
            discountType ===
            "FIXED"
        ) {

            return Math.max(
                price -
                    discount,
                0
            );

        }


        return price;

    };


    // ==============================
    // Item GST
    // ==============================

    const getItemGST = (
        item
    ) => {

        const sellingPrice =
            getUnitSellingPrice(
                item
            );

        const quantity =
            Number(
                item.quantity || 0
            );

        const gstRate =
            Number(
                item.gst || 0
            );


        const itemSubtotal =
            sellingPrice *
            quantity;


        return (
            itemSubtotal *
            gstRate /
            100
        );

    };


    // ==============================
    // Bill Subtotal
    // ==============================

    const subtotal =
        cart.reduce(
            (total, item) => {

                return (
                    total +
                    (
                        getUnitSellingPrice(
                            item
                        ) *
                        Number(
                            item.quantity ||
                            0
                        )
                    )
                );

            },
            0
        );


    // ==============================
    // GST Amount
    // ==============================

    const gstAmount =
        cart.reduce(
            (total, item) => {

                return (
                    total +
                    getItemGST(item)
                );

            },
            0
        );


    // ==============================
    // Additional Bill Discount
    // ==============================

    const requestedBillDiscount =
        Math.max(
            Number(
                billDiscount || 0
            ),
            0
        );


    const billAmountBeforeDiscount =
        subtotal +
        gstAmount;


    const additionalDiscount =
        billDiscountType ===
        "PERCENTAGE"

            ? Math.min(
                (
                    billAmountBeforeDiscount *
                    requestedBillDiscount
                ) /
                    100,

                billAmountBeforeDiscount
            )

            : billDiscountType ===
                "NONE"

                ? 0

                : Math.min(
                    requestedBillDiscount,
                    billAmountBeforeDiscount
                );


    // ==============================
    // Grand Total
    // ==============================

    const totalAmount =
        Math.max(
            billAmountBeforeDiscount -
                additionalDiscount,
            0
        );


    // ==============================
    // Create Bill
    // ==============================

    const handleCreateBill =
        async () => {

            if (
                cart.length === 0
            ) {

                setError(
                    "Add at least one product to the bill."
                );

                return;

            }


            if (!customerId) {

                setError(
                    "Please select a customer."
                );

                return;

            }


            try {

                setCreatingBill(
                    true
                );

                setError("");

                setSuccess("");


                const userId =
                    localStorage.getItem(
                        "userId"
                    );


                if (!userId) {

                    setError(
                        "User session information is missing."
                    );

                    return;

                }


                const selectedCustomer = customers.find(
                    (c) => String(c.id) === String(customerId)
                );

                let resolvedPaidAmount = totalAmount;
                let resolvedMethod = paymentMethod;

                if (paymentMode === "UDHAR") {
                    resolvedPaidAmount = 0;
                    resolvedMethod = "UDHAR";
                } else if (paymentMode === "PARTIAL") {
                    const parsedPartial = Number(partialPaidAmount || 0);
                    if (
                        Number.isNaN(parsedPartial) ||
                        parsedPartial < 0 ||
                        parsedPartial >= totalAmount
                    ) {
                        setError(
                            `For Partial Payment, enter Paid Now between ₹0 and ₹${totalAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}.`
                        );
                        setCreatingBill(false);
                        return;
                    }
                    resolvedPaidAmount = parsedPartial;
                }

                const estimatedDue = Math.max(0, Number((totalAmount - resolvedPaidAmount).toFixed(2)));
                if (
                    estimatedDue > 0 &&
                    (!selectedCustomer?.phone || !selectedCustomer.phone.trim())
                ) {
                    setError(
                        "Customer phone number is required for Udhar bills. Please update customer or add a new customer."
                    );
                    setCreatingBill(false);
                    return;
                }

                const request = {

                    customerId:
                        Number(
                            customerId
                        ),

                    userId:
                        Number(
                            userId
                        ),

                    discount:
                        requestedBillDiscount,

                    discountType:
                        billDiscountType,

                    paymentMethod: resolvedMethod,

                    paidAmount: resolvedPaidAmount,

                    dueDate: estimatedDue > 0 && dueDate ? dueDate : null,

                    creditNote: estimatedDue > 0 && creditNote.trim() ? creditNote.trim() : null,

                    items: cart.map((item) =>
                        item.isCustom
                            ? {
                                  productId: null,
                                  customName: item.name,
                                  customPrice: Number(item.price),
                                  discount: Number(item.discount || 0),
                                  discountType: item.discountType || "NONE",
                                  gst: Number(item.gst || 0),
                                  quantity: Number(item.quantity)
                              }
                            : {
                                  productId: item.id,
                                  quantity: Number(item.quantity)
                              }
                    )

                };


                const response =
                    await api.post(
                        "/bills",
                        request
                    );


                const createdBillId =
                    response.data.billId;
                                
                setCart([]);
                setBarcode("");
                setBillDiscount("0");
                setBillDiscountType("FIXED");
                setPaymentMode("FULL");
                setPartialPaidAmount("");
                setDueDate("");
                setCreditNote("");
                                
                navigate(
                    `/bills/${createdBillId}/receipt`
                );
                                                
                                


            } catch (error) {

                console.error(
                    "Create Bill Error:",
                    error
                );


                if (
                    error.response
                        ?.data
                        ?.message
                ) {

                    setError(
                        error.response
                            .data
                            .message
                    );

                } else if (
                    error.response
                        ?.status === 401
                ) {

                    setError(
                        "Session expired. Please login again."
                    );

                } else if (
                    error.response
                        ?.status === 403
                ) {

                    setError(
                        "You don't have permission to create bills."
                    );

                } else {

                    setError(
                        "Unable to create bill."
                    );

                }

            } finally {

                setCreatingBill(
                    false
                );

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


                <div className="billing-content">


                    {/* =========================
                        Header
                    ========================= */}

                    <div className="billing-header">

                        <div>

                            <h1>
                                Create Bill
                            </h1>

                            <p>
                                Scan garments and create
                                a customer bill
                            </p>

                        </div>

                    </div>


                    {/* =========================
                        Error
                    ========================= */}

                    {error && (

                        <div
                            className="billing-error"
                        >
                            {error}
                        </div>

                    )}


                    {/* =========================
                        Success
                    ========================= */}

                    {success && (

                        <div
                            className="billing-success"
                        >
                            {success}
                        </div>

                    )}


                    {/* =========================
                        Main Grid
                    ========================= */}

                    <div className="billing-grid">


                        {/* =========================
                            Left Side
                        ========================= */}

                        <div
                            className="billing-main-card"
                        >


                            {/* Barcode */}

                            <form
                                className="barcode-form"
                                onSubmit={
                                    handleBarcodeSearch
                                }
                            >

                                <label>
                                    Scan Barcode / Enter Product Name or SKU
                                </label>


                                <div
                                    className="barcode-input-wrapper"
                                >

                                    <input
                                        type="text"
                                        value={barcode}
                                        onChange={(e) =>
                                            setBarcode(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Scan barcode, or type name/SKU (e.g. Formal Shirt)..."
                                        autoFocus
                                    />


                                    <button
                                        type="submit"
                                        disabled={
                                            searching
                                        }
                                    >
                                        {searching
                                            ? "Searching..."
                                            : "Add Product"
                                        }
                                    </button>


                                    <button
                                        type="button"
                                        className="camera-scan-button"
                                        onClick={
                                            startBarcodeScanner
                                        }
                                    >
                                        📷 Scan
                                    </button>

                                </div>

                            </form>

                            {/* Quick Product Catalog Selector */}
                            <div className="quick-product-picker">
                                <label>⚡ Quick Select Product:</label>
                                <select
                                    value=""
                                    onChange={(e) => {
                                        const prod = allProducts.find(
                                            (p) => String(p.id) === e.target.value
                                        );
                                        if (prod) {
                                            addProductToCart(prod);
                                        }
                                    }}
                                >
                                    <option value="">-- Or choose from product catalog --</option>
                                    {allProducts.map((p) => (
                                        <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
                                            {p.name} {p.sku ? `(${p.sku})` : ""} — ₹{Number(p.price || 0).toLocaleString("en-IN")} {p.quantity <= 0 ? "(OUT OF STOCK)" : `(Stock: ${p.quantity})`}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Direct Unlisted / Custom Item Entry */}
                            <div className="custom-item-section">
                                <div className="custom-item-header">
                                    <span>📝 Product not in list? (Add little / unlisted item directly)</span>
                                    <button
                                        type="button"
                                        className="custom-item-toggle-btn"
                                        onClick={() => setShowCustomItemForm((prev) => !prev)}
                                        data-testid="toggle-custom-item-btn"
                                    >
                                        {showCustomItemForm ? "Hide Form" : "+ Add Unlisted Item"}
                                    </button>
                                </div>

                                {showCustomItemForm && (
                                    <form className="custom-item-form" onSubmit={handleAddCustomItem}>
                                        <div className="custom-item-field name-field">
                                            <label>Item Name *</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Carry Bag, Pin, Alteration"
                                                value={customItem.name}
                                                onChange={(e) =>
                                                    setCustomItem((prev) => ({ ...prev, name: e.target.value }))
                                                }
                                                data-testid="custom-item-name"
                                            />
                                        </div>

                                        <div className="custom-item-field">
                                            <label>Price (₹) *</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder="₹0.00"
                                                value={customItem.price}
                                                onChange={(e) =>
                                                    setCustomItem((prev) => ({ ...prev, price: e.target.value }))
                                                }
                                                data-testid="custom-item-price"
                                            />
                                        </div>

                                        <div className="custom-item-field">
                                            <label>Qty</label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={customItem.quantity}
                                                onChange={(e) =>
                                                    setCustomItem((prev) => ({ ...prev, quantity: e.target.value }))
                                                }
                                                data-testid="custom-item-qty"
                                            />
                                        </div>

                                        <div className="custom-item-field">
                                            <label>Discount Type</label>
                                            <select
                                                value={customItem.discountType}
                                                onChange={(e) =>
                                                    setCustomItem((prev) => ({
                                                        ...prev,
                                                        discountType: e.target.value,
                                                        discount:
                                                            e.target.value === "NONE" ? "0" : prev.discount
                                                    }))
                                                }
                                                data-testid="custom-item-discount-type"
                                            >
                                                <option value="NONE">None</option>
                                                <option value="PERCENTAGE">% Off</option>
                                                <option value="FIXED">₹ Off</option>
                                            </select>
                                        </div>

                                        <div className="custom-item-field">
                                            <label>
                                                Discount{" "}
                                                {customItem.discountType === "PERCENTAGE"
                                                    ? "(%)"
                                                    : customItem.discountType === "FIXED"
                                                      ? "(₹)"
                                                      : ""}
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                max={
                                                    customItem.discountType === "PERCENTAGE"
                                                        ? "100"
                                                        : undefined
                                                }
                                                step="0.01"
                                                disabled={customItem.discountType === "NONE"}
                                                value={customItem.discount}
                                                onChange={(e) =>
                                                    setCustomItem((prev) => ({
                                                        ...prev,
                                                        discount: e.target.value
                                                    }))
                                                }
                                                data-testid="custom-item-discount"
                                            />
                                        </div>

                                        <div className="custom-item-field">
                                            <label>GST %</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={customItem.gst}
                                                onChange={(e) =>
                                                    setCustomItem((prev) => ({ ...prev, gst: e.target.value }))
                                                }
                                                data-testid="custom-item-gst"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            className="custom-item-add-btn"
                                            data-testid="add-custom-item-submit"
                                        >
                                            + Add to Bill
                                        </button>
                                    </form>
                                )}
                            </div>


                            {/* =========================
                                Scanner
                            ========================= */}

                            <BarcodeScannerModal
                                isOpen={scannerOpen}
                                onClose={() => setScannerOpen(false)}
                                onDetected={handleScannedBarcode}
                            />


                            {/* =========================
                                Cart
                            ========================= */}

                            <div
                                className="cart-section"
                            >

                                <div
                                    className="cart-header"
                                >

                                    <h2>
                                        Cart
                                    </h2>

                                    <span>
                                        {cart.length} item(s)
                                    </span>

                                </div>


                                {cart.length === 0 ? (

                                    <div
                                        className="cart-empty"
                                    >

                                        <div>
                                            🛒
                                        </div>

                                        <p>
                                            Scan a garment
                                            barcode to add
                                            a product.
                                        </p>

                                    </div>

                                ) : (

                                    <div
                                        className="cart-table-wrapper"
                                    >

                                        <table
                                            className="cart-table"
                                        >

                                            <thead>

                                                <tr>

                                                    <th>
                                                        Product
                                                    </th>

                                                    <th>
                                                        Price
                                                    </th>

                                                    <th>
                                                        Discount
                                                    </th>

                                                    <th>
                                                        Qty
                                                    </th>

                                                    <th>
                                                        GST
                                                    </th>

                                                    <th>
                                                        Total
                                                    </th>

                                                    <th>
                                                        Action
                                                    </th>

                                                </tr>

                                            </thead>


                                            <tbody>

                                                {cart.map(
                                                    (item) => {

                                                        const sellingPrice =
                                                            getUnitSellingPrice(
                                                                item
                                                            );

                                                        const itemGST =
                                                            getItemGST(
                                                                item
                                                            );

                                                        const itemTotal =
                                                            (
                                                                sellingPrice *
                                                                Number(
                                                                    item.quantity
                                                                )
                                                            ) +
                                                            itemGST;


                                                        return (

                                                            <tr
                                                                key={
                                                                    item.id
                                                                }
                                                            >

                                                                <td>

                                                                    <strong>
                                                                        {item.name}
                                                                    </strong>

                                                                    {item.isCustom ? (
                                                                        <small className="custom-item-badge">
                                                                            Unlisted Item • Direct Bill
                                                                        </small>
                                                                    ) : (
                                                                        <>
                                                                            <small>
                                                                                {item.sku}
                                                                            </small>
                                                                            <small className="available-stock">
                                                                                Available: {item.availableQuantity}
                                                                            </small>
                                                                        </>
                                                                    )}

                                                                </td>


                                                                <td>
                                                                    ₹
                                                                    {Number(
                                                                        item.price ||
                                                                        0
                                                                    ).toLocaleString(
                                                                        "en-IN"
                                                                    )}
                                                                </td>


                                                                <td>

                                                                    {item.discountType ===
                                                                    "PERCENTAGE"

                                                                        ? `${item.discount || 0}%`

                                                                        : item.discountType ===
                                                                            "FIXED"

                                                                            ? `₹${Number(
                                                                                item.discount ||
                                                                                0
                                                                            ).toLocaleString(
                                                                                "en-IN"
                                                                            )}`

                                                                            : "—"}

                                                                </td>


                                                                <td>

                                                                    <input
                                                                        type="number"
                                                                        min="1"
                                                                        max={
                                                                            item.isCustom
                                                                                ? undefined
                                                                                : item.availableQuantity
                                                                        }
                                                                        value={
                                                                            item.quantity
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            updateQuantity(
                                                                                item.id,
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        className="quantity-input"
                                                                    />

                                                                </td>


                                                                <td>
                                                                    {Number(
                                                                        item.gst ||
                                                                        0
                                                                    )}%
                                                                </td>


                                                                <td>

                                                                    <strong>
                                                                        ₹
                                                                        {itemTotal.toLocaleString(
                                                                            "en-IN",
                                                                            {
                                                                                maximumFractionDigits: 2
                                                                            }
                                                                        )}
                                                                    </strong>

                                                                </td>


                                                                <td>

                                                                    <button
                                                                        type="button"
                                                                        className="remove-item-button"
                                                                        onClick={() =>
                                                                            removeFromCart(
                                                                                item.id
                                                                            )
                                                                        }
                                                                    >
                                                                        Remove
                                                                    </button>

                                                                </td>

                                                            </tr>

                                                        );

                                                    }
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                )}

                            </div>

                        </div>


                        {/* =========================
                            Right Side
                        ========================= */}

                        <div
                            className="billing-summary-card"
                        >

                            <h2>
                                Bill Summary
                            </h2>


                            {/* Customer */}

                            <div
                                className="billing-form-group"
                            >

                                <div className="customer-label-row">
                                    <label>
                                        Customer
                                    </label>

                                    <button
                                        type="button"
                                        className="quick-add-customer-btn"
                                        onClick={() => setShowCustomerModal(true)}
                                        title="Quickly register a new customer"
                                    >
                                        + New Customer
                                    </button>
                                </div>


                                <select
                                    value={
                                        customerId
                                    }
                                    onChange={(e) =>
                                        setCustomerId(
                                            e.target.value
                                        )
                                    }
                                    disabled={
                                        loadingCustomers
                                    }
                                >

                                    <option value="">
                                        {loadingCustomers
                                            ? "Loading customers..."
                                            : "Select customer"
                                        }
                                    </option>


                                    {customers.map(
                                        (customer) => (

                                            <option
                                                key={
                                                    customer.id
                                                }
                                                value={
                                                    customer.id
                                                }
                                            >
                                                {
                                                    customer.name
                                                }
                                                {customer.phone
                                                    ? ` (${customer.phone})`
                                                    : ""}
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {/* Payment Type (Full / Partial / Udhar) */}

                            <div className="billing-form-group">
                                <label>Payment Option</label>
                                <div className="payment-mode-tabs">
                                    <button
                                        type="button"
                                        className={`payment-mode-tab ${paymentMode === "FULL" ? "active" : ""}`}
                                        onClick={() => {
                                            setPaymentMode("FULL");
                                            if (paymentMethod === "UDHAR") {
                                                setPaymentMethod("CASH");
                                            }
                                        }}
                                    >
                                        Full Paid
                                    </button>
                                    <button
                                        type="button"
                                        className={`payment-mode-tab ${paymentMode === "PARTIAL" ? "active" : ""}`}
                                        onClick={() => {
                                            setPaymentMode("PARTIAL");
                                            if (paymentMethod === "UDHAR") {
                                                setPaymentMethod("CASH");
                                            }
                                        }}
                                    >
                                        Partial
                                    </button>
                                    <button
                                        type="button"
                                        className={`payment-mode-tab udhar ${paymentMode === "UDHAR" ? "active" : ""}`}
                                        onClick={() => setPaymentMode("UDHAR")}
                                    >
                                        Udhar
                                    </button>
                                </div>
                            </div>

                            {/* Payment Method */}

                            {paymentMode !== "UDHAR" && (
                                <div
                                    className="billing-form-group"
                                >

                                    <label>
                                        {paymentMode === "PARTIAL"
                                            ? "Method for Amount Paid Now"
                                            : "Payment Method"}
                                    </label>


                                    <select
                                        value={
                                            paymentMethod
                                        }
                                        onChange={(e) =>
                                            setPaymentMethod(
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="CASH">
                                            Cash
                                        </option>

                                        <option value="UPI">
                                            UPI
                                        </option>

                                        <option value="CARD">
                                            Card
                                        </option>

                                        <option value="OTHER">
                                            Other
                                        </option>

                                    </select>

                                </div>
                            )}

                            {/* Partial Paid & Udhar Details */}

                            {paymentMode === "PARTIAL" && (
                                <div className="billing-form-group">
                                    <label>Paid Now (₹) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max={totalAmount}
                                        step="0.01"
                                        value={partialPaidAmount}
                                        onChange={(e) =>
                                            setPartialPaidAmount(e.target.value)
                                        }
                                        placeholder="Enter amount received now"
                                    />
                                </div>
                            )}

                            {(paymentMode === "UDHAR" || paymentMode === "PARTIAL") && (
                                <div className="udhar-details-box">
                                    <div className="udhar-balance-row">
                                        <span>Udhar (Balance Due)</span>
                                        <strong>
                                            ₹
                                            {Math.max(
                                                0,
                                                totalAmount -
                                                    (paymentMode === "UDHAR"
                                                        ? 0
                                                        : Number(partialPaidAmount || 0))
                                            ).toLocaleString("en-IN", {
                                                maximumFractionDigits: 2
                                            })}
                                        </strong>
                                    </div>

                                    <div className="billing-form-group" style={{ marginBottom: "10px" }}>
                                        <label>Expected Due Date (Optional)</label>
                                        <input
                                            type="date"
                                            min={new Date().toISOString().split("T")[0]}
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                        />
                                    </div>

                                    <div className="billing-form-group" style={{ marginBottom: 0 }}>
                                        <label>Udhar Note (Optional)</label>
                                        <input
                                            type="text"
                                            value={creditNote}
                                            onChange={(e) => setCreditNote(e.target.value)}
                                            placeholder="e.g. Will pay on 15th"
                                        />
                                    </div>
                                </div>
                            )}


                            {/* Bill Discount */}

                            <div
                                className="billing-form-group"
                            >

                                <label>
                                    Additional Bill Discount
                                </label>


                                <select
                                    value={
                                        billDiscountType
                                    }
                                    onChange={(e) =>
                                        setBillDiscountType(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="FIXED">
                                        Fixed Amount (₹)
                                    </option>

                                    <option value="PERCENTAGE">
                                        Percentage (%)
                                    </option>

                                    <option value="NONE">
                                        No Discount
                                    </option>

                                </select>

                            </div>


                            {billDiscountType !==
                                "NONE" && (

                                <div
                                    className="billing-form-group"
                                >

                                    <label>
                                        Discount
                                    </label>


                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={
                                            billDiscount
                                        }
                                        onChange={(e) =>
                                            setBillDiscount(
                                                e.target.value
                                            )
                                        }
                                        placeholder={
                                            billDiscountType ===
                                            "PERCENTAGE"

                                                ? "Enter percentage"

                                                : "Enter amount"
                                        }
                                    />

                                </div>

                            )}


                            {/* Subtotal */}

                            <div
                                className="summary-line"
                            >

                                <span>
                                    Subtotal
                                </span>


                                <strong>
                                    ₹
                                    {subtotal.toLocaleString(
                                        "en-IN",
                                        {
                                            maximumFractionDigits: 2
                                        }
                                    )}
                                </strong>

                            </div>


                            {/* GST */}

                            <div
                                className="summary-line"
                            >

                                <span>
                                    GST
                                </span>


                                <strong>
                                    ₹
                                    {gstAmount.toLocaleString(
                                        "en-IN",
                                        {
                                            maximumFractionDigits: 2
                                        }
                                    )}
                                </strong>

                            </div>


                            {/* Discount */}

                            <div
                                className="summary-line"
                            >

                                <span>

                                    Discount

                                    {
                                        billDiscountType ===
                                        "PERCENTAGE"

                                            ? ` (${requestedBillDiscount}%)`

                                            : billDiscountType ===
                                                "FIXED"

                                                ? " (₹)"

                                                : ""
                                    }

                                </span>


                                <strong
                                    className="discount-text"
                                >
                                    - ₹
                                    {additionalDiscount.toLocaleString(
                                        "en-IN",
                                        {
                                            maximumFractionDigits: 2
                                        }
                                    )}
                                </strong>

                            </div>


                            {/* Grand Total */}

                            <div
                                className="summary-total"
                            >

                                <span>
                                    Grand Total
                                </span>


                                <strong>
                                    ₹
                                    {totalAmount.toLocaleString(
                                        "en-IN",
                                        {
                                            maximumFractionDigits: 2
                                        }
                                    )}
                                </strong>

                            </div>


                            {/* Complete Bill */}

                            <button
                                className="complete-bill-button"
                                onClick={
                                    handleCreateBill
                                }
                                disabled={
                                    creatingBill ||
                                    cart.length === 0
                                }
                            >

                                {creatingBill
                                    ? "Creating Bill..."
                                    : paymentMode === "UDHAR"
                                    ? "Save Udhar Bill"
                                    : paymentMode === "PARTIAL"
                                    ? "Save Partial Bill"
                                    : "Complete Bill"
                                }

                            </button>

                        </div>

                    </div>

                </div>

            </div>

            {/* ==================================
                Quick Add Customer Modal
            ================================== */}
            {showCustomerModal && (
                <div
                    className="pos-modal-backdrop"
                    onClick={() => setShowCustomerModal(false)}
                >
                    <div
                        className="pos-modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="pos-modal-header">
                            <h3>👤 Quick Register Customer</h3>
                            <button
                                type="button"
                                className="pos-modal-close"
                                onClick={() => setShowCustomerModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="pos-modal-body">
                            {customerModalError && (
                                <div className="pos-modal-error">
                                    {customerModalError}
                                </div>
                            )}

                            <form onSubmit={handleQuickCreateCustomer}>
                                <div className="pos-form-field">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Ramesh Kumar"
                                        value={newCustomer.name}
                                        onChange={(e) =>
                                            setNewCustomer({
                                                ...newCustomer,
                                                name: e.target.value
                                            })
                                        }
                                        autoFocus
                                    />
                                </div>

                                <div className="pos-form-field">
                                    <label>Phone Number *</label>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="e.g. 9876543210"
                                        value={newCustomer.phone}
                                        onChange={(e) =>
                                            setNewCustomer({
                                                ...newCustomer,
                                                phone: e.target.value
                                            })
                                        }
                                    />
                                </div>

                                <div className="pos-form-field">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="e.g. ramesh@example.com"
                                        value={newCustomer.email}
                                        onChange={(e) =>
                                            setNewCustomer({
                                                ...newCustomer,
                                                email: e.target.value
                                            })
                                        }
                                    />
                                </div>

                                <div className="pos-form-field">
                                    <label>Address / City</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Shop 4, Gandhi Market"
                                        value={newCustomer.address}
                                        onChange={(e) =>
                                            setNewCustomer({
                                                ...newCustomer,
                                                address: e.target.value
                                            })
                                        }
                                    />
                                </div>

                                <div className="pos-modal-footer">
                                    <button
                                        type="button"
                                        className="pos-modal-cancel"
                                        onClick={() => setShowCustomerModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="pos-modal-submit"
                                        disabled={savingCustomer}
                                    >
                                        {savingCustomer ? "Saving..." : "Save & Select"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

        </div>

    );

};


export default Billing;