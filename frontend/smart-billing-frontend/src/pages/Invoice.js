import React, { useEffect, useState } from "react";
import {
    useNavigate,
    useParams
} from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BrandAttributionFooter from "../components/BrandAttributionFooter";
import api from "../services/api";
import {
    fetchShopSettings,
    getCachedShopSettings,
    resolveBillShopProfile
} from "../utils/shopSettings";
import { buildBillWhatsAppUrl } from "../utils/whatsappHelper";
import { downloadBillPdf, shareOrSendBillPdf } from "../utils/billPdfGenerator";

import "../styles/Invoice.css";

const Invoice = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [bill, setBill] = useState(null);
    const [shopSettings, setShopSettings] = useState(() => getCachedShopSettings());
    const [useShopDetails, setUseShopDetails] = useState(
        () => Boolean(getCachedShopSettings().useShopBranding)
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pdfStatus, setPdfStatus] = useState("");
    const [sendingPdf, setSendingPdf] = useState(false);


    useEffect(() => {

        loadBill();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);


    const loadBill = async () => {

        try {

            const [billRes, settingsRes] = await Promise.all([
                api.get(`/bills/${id}`),
                fetchShopSettings().catch(() => getCachedShopSettings())
            ]);

            setBill(billRes.data);
            setShopSettings(settingsRes);
            setUseShopDetails(Boolean(settingsRes?.useShopBranding));

        } catch (error) {

            console.error(
                "Invoice API Error:",
                error
            );

            setError(
                "Unable to load invoice."
            );

        } finally {

            setLoading(false);

        }

    };


    const money = (value) =>
        Number(value || 0).toLocaleString(
            "en-IN",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );


    if (loading) {

        return (
            <div className="invoice-loading">
                Loading invoice...
            </div>
        );

    }


    if (error || !bill) {

        return (
            <div className="invoice-loading">
                {error || "Invoice not found."}
            </div>
        );

    }


    const shopProfile = resolveBillShopProfile(shopSettings, useShopDetails);

    const handleDownloadPdf = () => {
        const { fileName } = downloadBillPdf(bill, shopProfile, shopSettings);
        setPdfStatus(`Downloaded ${fileName}.`);
        setTimeout(() => setPdfStatus(""), 4500);
    };

    const handleSendPdf = async () => {
        try {
            setSendingPdf(true);
            const result = await shareOrSendBillPdf(bill, shopProfile, shopSettings);
            if (result.mode === "shared") {
                setPdfStatus(`Shared ${result.fileName} successfully.`);
            } else if (result.mode === "downloaded_whatsapp") {
                setPdfStatus(
                    `Downloaded ${result.fileName} and opened WhatsApp — attach the PDF file in the chat.`
                );
            }
            setTimeout(() => setPdfStatus(""), 6000);
        } catch (err) {
            console.error("Send Invoice PDF Error:", err);
            setPdfStatus("Unable to generate invoice PDF.");
        } finally {
            setSendingPdf(false);
        }
    };

    return (

        <div className="dashboard-container">

            <Sidebar />

            <div className="dashboard-main">

                <Navbar />

                <div className="invoice-content">

                    <div className="invoice-actions no-print">

                        <label className="invoice-shop-toggle">
                            <input
                                type="checkbox"
                                checked={useShopDetails}
                                onChange={(e) => setUseShopDetails(e.target.checked)}
                            />
                            <span>Use Shop Name, Logo &amp; Mobile</span>
                        </label>

                        <button
                            onClick={() =>
                                navigate(
                                    `/bills/${bill.billId}/receipt`
                                )
                            }
                        >
                            🧾 View Bill
                        </button>

                        <button
                            onClick={() =>
                                window.print()
                            }
                        >
                            🖨 Print Invoice
                        </button>

                        <button
                            type="button"
                            className="invoice-pdf-download-btn"
                            onClick={handleDownloadPdf}
                        >
                            ⬇ Download PDF
                        </button>

                        <button
                            type="button"
                            className="invoice-pdf-send-btn"
                            onClick={handleSendPdf}
                            disabled={sendingPdf}
                        >
                            {sendingPdf ? "Preparing PDF..." : "📄 Send Bill PDF"}
                        </button>

                        <a
                            className="invoice-whatsapp-btn"
                            href={buildBillWhatsAppUrl(bill, shopProfile, shopSettings)}
                            target="_blank"
                            rel="noreferrer"
                            title={
                                bill.customerPhone
                                    ? `Send bill to ${bill.customerPhone} on WhatsApp`
                                    : "Send bill on WhatsApp"
                            }
                        >
                            💬 WhatsApp Text
                        </a>

                        <button
                            onClick={() =>
                                navigate("/shop-settings")
                            }
                        >
                            ⚙ Shop Settings
                        </button>

                        <button
                            onClick={() =>
                                navigate("/billing")
                            }
                        >
                            New Bill
                        </button>

                    </div>

                    {pdfStatus && (
                        <div className="invoice-pdf-status no-print">
                            {pdfStatus}
                        </div>
                    )}


                    <div className="invoice-card">

                        <div className="invoice-header">

                            <div className="invoice-shop-brand">

                                {shopProfile.shopLogo && (
                                    <img
                                        src={shopProfile.shopLogo}
                                        alt={shopProfile.shopName}
                                        className="invoice-shop-logo"
                                    />
                                )}

                                <div>
                                    <h1>
                                        {shopProfile.shopName}
                                    </h1>

                                    {shopProfile.shopTagline && (
                                        <p>
                                            {shopProfile.shopTagline}
                                        </p>
                                    )}

                                    {shopProfile.shopAddress && (
                                        <p>
                                            {shopProfile.shopAddress}
                                        </p>
                                    )}

                                    {shopProfile.shopPhone && (
                                        <p>
                                            Mobile: {shopProfile.shopPhone}
                                        </p>
                                    )}

                                    {shopProfile.shopGstin && (
                                        <p>
                                            GSTIN: {shopProfile.shopGstin}
                                        </p>
                                    )}
                                </div>

                            </div>


                            <div className="invoice-title">

                                <h2>
                                    INVOICE
                                </h2>

                                <p>
                                    {
                                        bill.invoiceNumber
                                    }
                                </p>

                            </div>

                        </div>


                        <div className="invoice-info-grid">

                            <div>

                                <strong>
                                    Customer
                                </strong>

                                <p>
                                    {
                                        bill.customerName
                                    }
                                </p>

                            </div>


                            <div>

                                <strong>
                                    Invoice Date
                                </strong>

                                <p>
                                    {new Date(
                                        bill.billDate
                                    ).toLocaleString(
                                        "en-IN"
                                    )}
                                </p>

                            </div>


                            <div>

                                <strong>
                                    Payment
                                </strong>

                                <p>
                                    {
                                        bill.paymentMethod
                                    }
                                </p>

                            </div>


                            <div>

                                <strong>
                                    Status
                                </strong>

                                <p
                                    className="paid-status"
                                    style={
                                        bill.paymentStatus === "UNPAID"
                                            ? { color: "#b91c1c" }
                                            : bill.paymentStatus === "PARTIAL"
                                            ? { color: "#b45309" }
                                            : undefined
                                    }
                                >
                                    {
                                        bill.paymentStatus
                                    }
                                </p>

                            </div>

                        </div>


                        <div className="invoice-table-wrapper">

                            <table className="invoice-table">

                                <thead>

                                    <tr>

                                        <th>
                                            Product
                                        </th>

                                        <th>
                                            Qty
                                        </th>

                                        <th>
                                            Original Price
                                        </th>

                                        <th>
                                            Product Discount
                                        </th>

                                        <th>
                                            Selling Price
                                        </th>

                                        <th>
                                            GST
                                        </th>

                                        <th>
                                            Total
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {bill.items?.map(
                                        (item, index) => (

                                            <tr
                                                key={
                                                    item.productId ||
                                                    index
                                                }
                                            >

                                                <td>
                                                    {
                                                        item.productName
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        item.quantity
                                                    }
                                                </td>

                                                <td>
                                                    ₹
                                                    {money(
                                                        item.originalPrice
                                                    )}
                                                </td>

                                                <td>

                                                    {item.discountAmount >
                                                    0

                                                        ? item.discountType ===
                                                          "PERCENTAGE"

                                                            ? `${item.discount}% (-₹${money(
                                                                item.discountAmount
                                                            )})`

                                                            : `₹${money(
                                                                item.discount
                                                            )} (-₹${money(
                                                                item.discountAmount
                                                            )})`

                                                        : "—"}

                                                </td>

                                                <td>
                                                    ₹
                                                    {money(
                                                        item.price
                                                    )}
                                                </td>

                                                <td>
                                                    {
                                                        item.gst || 0
                                                    }%
                                                </td>

                                                <td>
                                                    ₹
                                                    {money(
                                                        item.total
                                                    )}
                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>


                        <div className="invoice-summary">

                            <div className="invoice-summary-row">

                                <span>
                                    Actual Price
                                </span>
                                                            
                                <strong>
                                    ₹
                                    {money(
                                        (bill.items || []).reduce(
                                            (sum, item) =>
                                                sum +
                                                (
                                                    Number(item.originalPrice || 0) *
                                                    Number(item.quantity || 0)
                                                ),
                                            0
                                        )
                                    )}
                                </strong>

                            </div>


                            <div className="invoice-summary-row product-discount-summary">

                                <span>
                                    Product Discounts
                                </span>

                                <strong>
                                    - ₹
                                    {money(
                                        (bill.items || []).reduce(
                                            (
                                                sum,
                                                item
                                            ) =>
                                                sum +
                                                Number(
                                                    item.discountAmount ||
                                                    0
                                                ),
                                            0
                                        )
                                    )}
                                </strong>

                            </div>


                            <div className="invoice-summary-row">

                                <span>
                                    GST
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        bill.gstAmount
                                    )}
                                </strong>

                            </div>


                            <div className="invoice-summary-row">

                                <span>
                                    Additional Bill Discount
                                </span>

                                <strong className="invoice-discount">
                                    - ₹
                                    {money(
                                        bill.discount
                                    )}
                                </strong>

                            </div>


                            <div className="invoice-grand-total">

                                <span>
                                    Grand Total
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        bill.totalAmount
                                    )}
                                </strong>

                            </div>

                            <div className="invoice-summary-row">
                                <span>Amount Paid</span>
                                <strong style={{ color: "#15803d" }}>
                                    ₹{money(bill.paidAmount ?? bill.totalAmount)}
                                </strong>
                            </div>

                            {Number(bill.dueAmount || 0) > 0 && (
                                <div className="invoice-summary-row">
                                    <span style={{ color: "#b45309", fontWeight: 600 }}>
                                        Balance Due (Udhar)
                                    </span>
                                    <strong style={{ color: "#b45309" }}>
                                        ₹{money(bill.dueAmount)}
                                    </strong>
                                </div>
                            )}

                            {bill.dueDate && Number(bill.dueAmount || 0) > 0 && (
                                <div className="invoice-summary-row">
                                    <span>Expected Due Date</span>
                                    <strong>{bill.dueDate}</strong>
                                </div>
                            )}

                            {bill.creditNote && Number(bill.dueAmount || 0) > 0 && (
                                <div className="invoice-summary-row">
                                    <span>Udhar Note</span>
                                    <strong>{bill.creditNote}</strong>
                                </div>
                            )}

                        </div>


                        <div className="invoice-footer">

                            <p>
                                Thank you for shopping with us!
                            </p>

                            <div style={{ marginTop: "8px" }}>
                                <BrandAttributionFooter settings={shopSettings} variant="print" />
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Invoice;