import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import BrandAttributionFooter from "../components/BrandAttributionFooter";
import {
    fetchShopSettings,
    getCachedShopSettings,
    resolveBillShopProfile
} from "../utils/shopSettings";
import { buildBillWhatsAppUrl } from "../utils/whatsappHelper";
import { downloadBillPdf, shareOrSendBillPdf } from "../utils/billPdfGenerator";

import "../styles/BillReceipt.css";

const BillReceipt = () => {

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

    const loadBill = useCallback(async () => {
        try {
            const [billRes, settingsRes] = await Promise.all([
                api.get(`/bills/${id}`),
                fetchShopSettings().catch(() => getCachedShopSettings())
            ]);
            setBill(billRes.data);
            setShopSettings(settingsRes);
            setUseShopDetails(Boolean(settingsRes?.useShopBranding));
        } catch (err) {
            console.error("Receipt API Error:", err);
            setError("Unable to load bill.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadBill();
    }, [loadBill]);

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
            <div className="receipt-loading">
                Loading bill...
            </div>
        );
    }

    if (error || !bill) {
        return (
            <div className="receipt-loading">
                {error || "Bill not found."}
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
            console.error("Send Bill PDF Error:", err);
            setPdfStatus("Unable to generate PDF bill.");
        } finally {
            setSendingPdf(false);
        }
    };

    return (
        <div className="receipt-page">

            <div className="receipt-actions no-print">

                <label className="receipt-shop-toggle">
                    <input
                        type="checkbox"
                        checked={useShopDetails}
                        onChange={(e) => setUseShopDetails(e.target.checked)}
                    />
                    <span>Use Shop Name, Logo &amp; Mobile</span>
                </label>

                <button
                    onClick={() =>
                        window.print()
                    }
                >
                    🖨 Print Bill
                </button>

                <button
                    type="button"
                    className="pdf-download-btn"
                    onClick={handleDownloadPdf}
                >
                    ⬇ Download PDF
                </button>

                <button
                    type="button"
                    className="pdf-send-btn"
                    onClick={handleSendPdf}
                    disabled={sendingPdf}
                >
                    {sendingPdf ? "Preparing PDF..." : "📄 Send Bill PDF"}
                </button>

                <a
                    className="whatsapp-share-btn"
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
                        navigate(`/invoice/${bill.billId}`)
                    }
                >
                    View Invoice
                </button>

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
                <div className="receipt-pdf-status no-print">
                    {pdfStatus}
                </div>
            )}


            <div className="thermal-receipt">

                <div className="receipt-store">

                    {shopProfile.shopLogo && (
                        <img
                            src={shopProfile.shopLogo}
                            alt={shopProfile.shopName}
                            className="receipt-shop-logo"
                        />
                    )}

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


                <div className="receipt-title">
                    RETAIL BILL
                </div>


                <div className="receipt-info">

                    <div>
                        Date:{" "}
                        {new Date(
                            bill.billDate
                        ).toLocaleString("en-IN")}
                    </div>

                    <div>
                        Customer:{" "}
                        {bill.customerName || "Walk-in"}
                    </div>

                    <div>
                        Bill No:{" "}
                        {bill.invoiceNumber}
                    </div>

                    <div>
                        Payment:{" "}
                        {bill.paymentMethod}
                    </div>

                </div>


                <div className="receipt-line">
                    --------------------------------
                </div>


                <div className="receipt-table">

                    <div className="receipt-row receipt-heading">

                        <span>Item</span>
                        <span>Qty</span>
                        <span>Amt</span>

                    </div>


                    {bill.items?.map(
                        (item, index) => {

                            const productDiscount =
                                Number(
                                    item.discountAmount || 0
                                );

                            return (
                                <div
                                    key={
                                        item.productId ||
                                        index
                                    }
                                    className="receipt-item"
                                >

                                    <div className="receipt-row">

                                        <span className="item-name">
                                            {
                                                item.productName
                                            }
                                        </span>

                                        <span>
                                            {
                                                item.quantity
                                            }
                                        </span>

                                        <span>
                                            ₹
                                            {money(
                                                item.total
                                            )}
                                        </span>

                                    </div>


                                    <div className="item-details">
                                                                            
                                        <div>
                                            Actual Price: ₹
                                            {money(item.originalPrice)}
                                        </div>
                                                                            
                                        {productDiscount > 0 && (
                                        
                                            <div>
                                                Product Discount:{" "}
                                        
                                                {item.discountType === "PERCENTAGE"
                                                    ? `${item.discount}%`
                                                    : `₹${money(item.discount)}`}
                                    
                                                {" "}
                                                (-₹
                                                {money(item.discountAmount)})
                                            </div>
                                    
                                        )}
                                    
                                        <div>
                                            Selling Price: ₹
                                            {money(item.price)}
                                        </div>
                                    
                                    </div>

                                </div>
                            );
                        }
                    )}

                </div>


                <div className="receipt-line">
                    --------------------------------
                </div>


                <div className="receipt-summary">

                    <div>
                        <span>Actual Price</span>
                        <span>
                            ₹
                            {money(
                                (bill.items || []).reduce(
                                    (sum, item) =>
                                        sum +
                                        (
                                            Number(
                                                item.originalPrice || 0
                                            ) *
                                            Number(
                                                item.quantity || 0
                                            )
                                        ),
                                    0
                                )
                            )}
                        </span>
                    </div>
                        
                        
                    <div>
                        <span>Product Discount</span>
                        <span>
                            - ₹
                            {money(
                                (bill.items || []).reduce(
                                    (sum, item) =>
                                        sum +
                                        (
                                            Number(
                                                item.discountAmount || 0
                                            ) *
                                            Number(
                                                item.quantity || 0
                                            )
                                        ),
                                    0
                                )
                            )}
                        </span>
                    </div>
                        
                        
                    <div>
                        <span>GST</span>
                        <span>
                            ₹
                            {money(
                                bill.gstAmount
                            )}
                        </span>
                    </div>
                        
                        
                    <div>
                        <span>
                            Additional Discount
                        </span>
                        
                        <span>
                            - ₹
                            {money(
                                bill.discount
                            )}
                        </span>
                    </div>
                        
                        
                    <div className="receipt-total">
                        
                        <span>
                            TOTAL
                        </span>
                        
                        <span>
                            ₹
                            {money(
                                bill.totalAmount
                            )}
                        </span>
                        
                    </div>
                        
                </div>


                <div className="receipt-line">
                    --------------------------------
                </div>


                <div className="receipt-payment">

                    <div>
                        Payment: {bill.paymentMethod || "CASH"}
                    </div>

                    <div>
                        Status: {bill.paymentStatus}
                    </div>

                    <div>
                        Paid: ₹{money(bill.paidAmount ?? bill.totalAmount)}
                    </div>

                    {Number(bill.dueAmount || 0) > 0 && (
                        <div style={{ fontWeight: 700 }}>
                            Balance Due (Udhar): ₹{money(bill.dueAmount)}
                        </div>
                    )}

                    {bill.dueDate && Number(bill.dueAmount || 0) > 0 && (
                        <div>
                            Due Date: {bill.dueDate}
                        </div>
                    )}

                    {bill.creditNote && Number(bill.dueAmount || 0) > 0 && (
                        <div>
                            Note: {bill.creditNote}
                        </div>
                    )}

                </div>


                <div className="receipt-footer">

                    <p>
                        Thank you for shopping with us!
                    </p>

                    <p>
                        Visit Again
                    </p>

                    <small>
                        E &amp; O.E
                    </small>

                    <div className="receipt-brand-attribution">
                        <BrandAttributionFooter settings={shopSettings} variant="print" />
                    </div>

                </div>

            </div>

        </div>
    );
};

export default BillReceipt;