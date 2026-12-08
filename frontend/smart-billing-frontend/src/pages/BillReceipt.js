import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { buildBillWhatsAppUrl } from "../utils/whatsappHelper";

import "../styles/BillReceipt.css";

const BillReceipt = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadBill = useCallback(async () => {
        try {
            const response = await api.get(`/bills/${id}`);
            setBill(response.data);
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

    return (
        <div className="receipt-page">

            <div className="receipt-actions no-print">

                <button
                    onClick={() =>
                        window.print()
                    }
                >
                    🖨 Print Bill
                </button>

                <a
                    className="whatsapp-share-btn"
                    href={buildBillWhatsAppUrl(bill)}
                    target="_blank"
                    rel="noreferrer"
                    title={
                        bill.customerPhone
                            ? `Send bill to ${bill.customerPhone} on WhatsApp`
                            : "Send bill on WhatsApp"
                    }
                >
                    💬 Send on WhatsApp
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
                        navigate("/billing")
                    }
                >
                    New Bill
                </button>

            </div>


            <div className="thermal-receipt">

                <div className="receipt-store">

                    <h1>
                        SMART BILLING
                    </h1>

                    <p>
                        GARMENT STORE
                    </p>

                    <p>
                        Your Address
                    </p>

                    <p>
                        Phone: 9876543210
                    </p>

                    <p>
                        GSTIN: YOUR GSTIN
                    </p>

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
                        E & O.E
                    </small>

                </div>

            </div>

        </div>
    );
};

export default BillReceipt;