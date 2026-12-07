import React, {
    useEffect,
    useRef,
    useState
} from "react";

import {
    BrowserMultiFormatReader
} from "@zxing/browser";

import {
    BarcodeFormat,
    ChecksumException,
    DecodeHintType,
    FormatException,
    NotFoundException
} from "@zxing/library";


import {
    useNavigate
} from "react-router-dom";


import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

import "../styles/Billing.css";


const Billing = () => {


    const navigate = useNavigate();
    // ==============================
    // Barcode / Scanner
    // ==============================

    const [barcode, setBarcode] = useState("");
    const [scannerOpen, setScannerOpen] = useState(false);

    const [cameras, setCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] =
        useState("");
    const [scannerError, setScannerError] = useState("");
    const [scanningImage, setScanningImage] = useState(false);

    const videoRef = useRef(null);
    const codeReaderRef = useRef(null);
    const controlsRef = useRef(null);
    const imageScanInputRef = useRef(null);
    const hasHandledScanRef = useRef(false);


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
    // Payment
    // ==============================

    const [paymentMethod, setPaymentMethod] =
        useState("CASH");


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


    // ==============================
    // Scanner Helpers & Camera Setup
    // ==============================

    const createBarcodeReader = () => {
        const hints = new Map();
        hints.set(DecodeHintType.TRY_HARDER, true);
        hints.set(
            DecodeHintType.POSSIBLE_FORMATS,
            [
                BarcodeFormat.EAN_13,
                BarcodeFormat.EAN_8,
                BarcodeFormat.UPC_A,
                BarcodeFormat.UPC_E,
                BarcodeFormat.CODE_128,
                BarcodeFormat.CODE_39,
                BarcodeFormat.CODE_93,
                BarcodeFormat.ITF,
                BarcodeFormat.CODABAR,
                BarcodeFormat.QR_CODE,
                BarcodeFormat.DATA_MATRIX
            ]
        );

        return new BrowserMultiFormatReader(hints, {
            delayBetweenScanAttempts: 150,
            delayBetweenScanSuccess: 500
        });
    };

    const stopMediaStream = (stream) => {
        if (!stream || typeof stream.getTracks !== "function") {
            return;
        }
        stream.getTracks().forEach((track) => {
            try {
                track.stop();
            } catch (_) {
                // Ignore track stop errors
            }
        });
    };

    const getCameraErrorMessage = (err) => {
        const name = err?.name || "";
        if (
            name === "NotAllowedError" ||
            name === "PermissionDeniedError"
        ) {
            return "Camera permission was denied. Please allow camera access in your browser site settings and try again, or scan a barcode image below.";
        }
        if (
            name === "NotFoundError" ||
            name === "DevicesNotFoundError"
        ) {
            return "No camera detected on this device. Connect a webcam or scan a barcode image below.";
        }
        if (
            name === "NotReadableError" ||
            name === "TrackStartError"
        ) {
            return "Camera is busy or blocked by another application. Close other apps using the camera and try again.";
        }
        if (name === "OverconstrainedError") {
            return "Selected camera settings are not supported on this device.";
        }
        return err?.message || "Unable to access camera.";
    };

    const stopActiveReader = () => {
        if (controlsRef.current) {
            try {
                const stopResult = controlsRef.current.stop();
                if (stopResult && typeof stopResult.catch === "function") {
                    stopResult.catch(() => {});
                }
            } catch (_) {
                // Ignore stop errors during teardown
            }
            controlsRef.current = null;
        }

        codeReaderRef.current = null;

        if (videoRef.current) {
            if (videoRef.current.srcObject) {
                stopMediaStream(videoRef.current.srcObject);
                videoRef.current.srcObject = null;
            }
            try {
                videoRef.current.pause();
            } catch (_) {
                // Ignore pause errors
            }
        }
    };

    // ==============================
    // Open Camera Selector
    // ==============================

    const startBarcodeScanner = async () => {
        setError("");
        setScannerError("");
        hasHandledScanRef.current = false;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCameras([]);
            setSelectedCameraId("");
            setScannerError(
                "Camera access requires http://localhost or an HTTPS connection. You can still upload a barcode image below."
            );
            setScannerOpen(true);
            return;
        }

        let probeStream = null;
        try {
            // Request permission first so enumerateDevices returns real deviceId and label values
            try {
                probeStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: "environment" } }
                });
            } catch (constraintErr) {
                if (constraintErr?.name === "OverconstrainedError") {
                    probeStream = await navigator.mediaDevices.getUserMedia({
                        video: true
                    });
                } else {
                    throw constraintErr;
                }
            }

            stopMediaStream(probeStream);
            probeStream = null;

            const devices =
                await BrowserMultiFormatReader.listVideoInputDevices();

            const availableCameras =
                devices && devices.length > 0
                    ? devices
                    : [{ deviceId: "", label: "Default Camera" }];

            setCameras(availableCameras);

            const hasPreviousCamera = availableCameras.some(
                (cam) => cam.deviceId === selectedCameraId
            );
            const preferredCamera =
                availableCameras.find((cam) =>
                    /back|rear|environment/i.test(cam.label || "")
                ) ||
                availableCameras.find(
                    (cam) =>
                        cam.label && !/virtual/i.test(cam.label)
                ) ||
                availableCameras[0];
            const initialCameraId = hasPreviousCamera
                ? selectedCameraId
                : preferredCamera.deviceId || "";

            setSelectedCameraId(initialCameraId);
            setScannerOpen(true);
        } catch (err) {
            stopMediaStream(probeStream);
            console.error("Camera Detection Error:", err);
            setCameras([]);
            setSelectedCameraId("");
            setScannerError(getCameraErrorMessage(err));
            setScannerOpen(true);
        }
    };

    // ==============================
    // Start Selected Camera
    // ==============================

    const startSelectedCamera = async (isCancelled = () => false) => {
        try {
            if (!videoRef.current) {
                return;
            }

            setScannerError("");
            hasHandledScanRef.current = false;
            stopActiveReader();

            const codeReader = createBarcodeReader();
            codeReaderRef.current = codeReader;

            const handleScanResult = async (result, scanError, controls) => {
                if (isCancelled() || hasHandledScanRef.current) {
                    return;
                }

                if (result) {
                    hasHandledScanRef.current = true;
                    const decodedText = result.getText();
                    console.log("Barcode detected:", decodedText);

                    try {
                        controls?.stop?.();
                    } catch (_) {
                        // Ignore immediate stop error
                    }
                    controlsRef.current = null;

                    await stopBarcodeScanner();
                    setBarcode(decodedText);
                    await findProductByBarcode(decodedText);
                    return;
                }

                if (
                    scanError &&
                    !(scanError instanceof NotFoundException) &&
                    !(scanError instanceof ChecksumException) &&
                    !(scanError instanceof FormatException)
                ) {
                    console.error("Scanner error:", scanError);
                }
            };

            const preferredConstraints = selectedCameraId
                ? {
                      video: {
                          deviceId: { exact: selectedCameraId },
                          width: { ideal: 1280 },
                          height: { ideal: 720 }
                      }
                  }
                : {
                      video: {
                          facingMode: { ideal: "environment" },
                          width: { ideal: 1280 },
                          height: { ideal: 720 }
                      }
                  };

            let controls;
            try {
                controls = await codeReader.decodeFromConstraints(
                    preferredConstraints,
                    videoRef.current,
                    handleScanResult
                );
            } catch (constraintErr) {
                if (
                    constraintErr?.name === "OverconstrainedError" ||
                    constraintErr?.name === "NotFoundError"
                ) {
                    controls = await codeReader.decodeFromConstraints(
                        { video: true },
                        videoRef.current,
                        handleScanResult
                    );
                } else {
                    throw constraintErr;
                }
            }

            if (isCancelled()) {
                try {
                    controls?.stop?.();
                } catch (_) {
                    // Ignore stop error after cancel
                }
                return;
            }

            controlsRef.current = controls;
        } catch (err) {
            if (isCancelled()) {
                return;
            }
            console.error("Camera Start Error:", err);
            setScannerError(getCameraErrorMessage(err));
        }
    };

    // ==============================
    // Stop Camera
    // ==============================

    const stopBarcodeScanner = async () => {
        try {
            stopActiveReader();
        } catch (err) {
            console.error("Stop Scanner Error:", err);
        } finally {
            setScannerError("");
            setScannerOpen(false);
        }
    };

    // ==============================
    // Scan Barcode From Image File
    // ==============================

    const handleBarcodeImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }

        let imageUrl = "";
        try {
            setScanningImage(true);
            setScannerError("");
            imageUrl = URL.createObjectURL(file);
            const codeReader = createBarcodeReader();
            const result = await codeReader.decodeFromImageUrl(imageUrl);
            const decodedText = result?.getText();

            if (!decodedText) {
                setScannerError("No readable barcode found in the selected image.");
                return;
            }

            await stopBarcodeScanner();
            setBarcode(decodedText);
            await findProductByBarcode(decodedText);
        } catch (err) {
            console.error("Image Barcode Decode Error:", err);
            setScannerError(
                "Could not read a barcode from that image. Ensure the barcode is sharp and well-lit."
            );
        } finally {
            if (imageUrl) {
                URL.revokeObjectURL(imageUrl);
            }
            if (e.target) {
                e.target.value = "";
            }
            setScanningImage(false);
        }
    };

    // ==============================
    // Start / Restart Selected Camera
    // ==============================

    useEffect(() => {
        if (!scannerOpen) {
            return undefined;
        }

        let cancelled = false;
        const isCancelled = () => cancelled;

        if (cameras.length > 0) {
            startSelectedCamera(isCancelled);
        }

        return () => {
            cancelled = true;
            stopActiveReader();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scannerOpen, selectedCameraId, cameras.length]);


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

                    paymentMethod,

                    items:
                        cart.map(
                            (item) => ({
                                productId:
                                    item.id,

                                quantity:
                                    Number(
                                        item.quantity
                                    )
                            })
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


                            {/* =========================
                                Scanner
                            ========================= */}

                            {scannerOpen && (

                                <div
                                    className="scanner-overlay"
                                >

                                    <div
                                        className="scanner-modal"
                                    >

                                        <div
                                            className="scanner-header"
                                        >

                                            <div>

                                                <h3>
                                                    Scan Barcode
                                                </h3>

                                                <p>
                                                    Select a camera
                                                    and point it at
                                                    the barcode
                                                </p>

                                            </div>


                                            <button
                                                type="button"
                                                className="scanner-close"
                                                onClick={
                                                    stopBarcodeScanner
                                                }
                                            >
                                                ✕
                                            </button>

                                        </div>


                                        {scannerError && (
                                            <div className="scanner-modal-error">
                                                {scannerError}
                                            </div>
                                        )}


                                        {/* Camera Selector */}

                                        {cameras.length > 0 && (
                                            <div className="scanner-camera-select">
                                                <label>Camera</label>

                                                <select
                                                    value={selectedCameraId}
                                                    onChange={(e) => {
                                                        setScannerError("");
                                                        setSelectedCameraId(
                                                            e.target.value
                                                        );
                                                    }}
                                                >
                                                    {cameras.map(
                                                        (camera, index) => (
                                                            <option
                                                                key={
                                                                    camera.deviceId ||
                                                                    `camera-${index}`
                                                                }
                                                                value={
                                                                    camera.deviceId ||
                                                                    ""
                                                                }
                                                            >
                                                                {camera.label ||
                                                                    `Camera ${index + 1}`}
                                                            </option>
                                                        )
                                                    )}
                                                </select>
                                            </div>
                                        )}


                                        {/* Video */}

                                        {cameras.length > 0 && (
                                            <div className="video-scanner">
                                                <video
                                                    ref={videoRef}
                                                    className="scanner-video"
                                                    muted
                                                    autoPlay
                                                    playsInline
                                                />

                                                <div className="scanner-frame">
                                                    <span />
                                                    <span />
                                                    <span />
                                                    <span />
                                                </div>
                                            </div>
                                        )}


                                        <p className="scanner-help">
                                            {cameras.length > 0
                                                ? "Point the camera at the barcode inside the green frame, or upload a barcode photo."
                                                : "Upload a clear photo or screenshot of a barcode to scan it."}
                                        </p>

                                        <input
                                            ref={imageScanInputRef}
                                            type="file"
                                            accept="image/*"
                                            style={{ display: "none" }}
                                            onChange={handleBarcodeImageUpload}
                                        />

                                        <div className="scanner-modal-actions">
                                            <button
                                                type="button"
                                                className="scanner-image-button"
                                                disabled={scanningImage}
                                                onClick={() =>
                                                    imageScanInputRef.current?.click()
                                                }
                                            >
                                                {scanningImage
                                                    ? "Reading Image..."
                                                    : "🖼️ Scan Barcode Image"}
                                            </button>

                                            <button
                                                type="button"
                                                className="scanner-cancel-button"
                                                onClick={stopBarcodeScanner}
                                            >
                                                Cancel
                                            </button>
                                        </div>

                                    </div>

                                </div>

                            )}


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
                                                                        {
                                                                            item.name
                                                                        }
                                                                    </strong>


                                                                    <small>
                                                                        {
                                                                            item.sku
                                                                        }
                                                                    </small>


                                                                    <small
                                                                        className="available-stock"
                                                                    >
                                                                        Available:
                                                                        {" "}
                                                                        {
                                                                            item.availableQuantity
                                                                        }
                                                                    </small>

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
                                                                            item.availableQuantity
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
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {/* Payment */}

                            <div
                                className="billing-form-group"
                            >

                                <label>
                                    Payment Method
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