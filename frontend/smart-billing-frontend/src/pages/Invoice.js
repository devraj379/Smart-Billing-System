import React, { useEffect, useState } from "react";
import {
    useNavigate,
    useParams
} from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { buildBillWhatsAppUrl } from "../utils/whatsappHelper";

import "../styles/Invoice.css";

const Invoice = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {

        loadBill();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);


    const loadBill = async () => {

        try {

            const response =
                await api.get(
                    `/bills/${id}`
                );

            setBill(
                response.data
            );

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


    return (

        <div className="dashboard-container">

            <Sidebar />

            <div className="dashboard-main">

                <Navbar />

                <div className="invoice-content">

                    <div className="invoice-actions no-print">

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

                        <a
                            className="invoice-whatsapp-btn"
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
                                navigate("/billing")
                            }
                        >
                            New Bill
                        </button>

                    </div>


                    <div className="invoice-card">

                        <div className="invoice-header">

                            <div>

                                <h1>
                                    SMART BILLING
                                </h1>

                                <p>
                                    Garment Store
                                </p>

                                <p>
                                    Your Address
                                </p>

                                <p>
                                    Phone: 9876543210
                                </p>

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

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Invoice;