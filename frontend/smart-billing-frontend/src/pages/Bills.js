import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CollectDueModal from "../components/CollectDueModal";
import { buildBillWhatsAppUrl } from "../utils/whatsappHelper";
import { shareOrSendBillPdf } from "../utils/billPdfGenerator";
import {
    fetchShopSettings,
    getCachedShopSettings,
    resolveBillShopProfile
} from "../utils/shopSettings";
import api from "../services/api";

import "../styles/Bills.css";

const Bills = () => {

    const navigate = useNavigate();

    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [settleBill, setSettleBill] = useState(null);
    const [shopSettings, setShopSettings] = useState(() => getCachedShopSettings());
    useEffect(() => {
        loadBills();
    }, []);

    const loadBills = async () => {

        try {

            setLoading(true);
            setError("");

            const [response, settingsRes] =
                await Promise.all([
                    api.get("/bills"),
                    fetchShopSettings().catch(() => getCachedShopSettings())
                ]);

            setBills(
                response.data || []
            );
            setShopSettings(settingsRes);

        } catch (error) {

            console.error(
                "Bills API Error:",
                error
            );

            if (error.response?.status === 401) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (error.response?.status === 403) {

                setError(
                    "You don't have permission to view bills."
                );

            } else {

                setError(
                    "Unable to load bills."
                );

            }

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
    
    const filteredBills = bills
        .filter((bill) => {
            const searchText = search.trim().toLowerCase();

            const matchesSearch =
                !searchText ||
                bill.invoiceNumber?.toLowerCase().includes(searchText) ||
                bill.customerName?.toLowerCase().includes(searchText) ||
                bill.customerPhone?.toLowerCase().includes(searchText);

            const matchesPayment =
                paymentFilter === "ALL" ||
                bill.paymentMethod === paymentFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "UDHAR_DUE"
                    ? Number(bill.dueAmount || 0) > 0
                    : bill.paymentStatus === statusFilter);

            const billDate = bill.billDate ? new Date(bill.billDate) : null;

            const matchesFromDate =
                !fromDate ||
                (billDate && billDate >= new Date(`${fromDate}T00:00:00`));

            const matchesToDate =
                !toDate ||
                (billDate && billDate <= new Date(`${toDate}T23:59:59`));

            return (
                matchesSearch &&
                matchesPayment &&
                matchesStatus &&
                matchesFromDate &&
                matchesToDate
            );
        })
        .sort((a, b) => new Date(b.billDate || 0) - new Date(a.billDate || 0));

    const totalPendingUdhar = bills.reduce(
        (sum, b) => sum + Number(b.dueAmount || 0),
        0
    );

    const handleDueCollected = (updatedBill) => {
        setBills((prev) =>
            prev.map((b) => (b.billId === updatedBill.billId ? updatedBill : b))
        );
        setSuccess(
            `Payment recorded for ${updatedBill.invoiceNumber}. Remaining due: ₹${money(updatedBill.dueAmount)}`
        );
        setTimeout(() => setSuccess(""), 4000);
    };

    const handleSendBillPdf = async (bill) => {
        try {
            const fullRes = await api.get(`/bills/${bill.billId}`);
            const shopProfile = resolveBillShopProfile(shopSettings);
            const result = await shareOrSendBillPdf(
                fullRes.data,
                shopProfile,
                shopSettings
            );
            if (result.mode === "shared") {
                setSuccess(`Shared ${result.fileName} cleanly.`);
            } else if (result.mode === "downloaded_whatsapp") {
                setSuccess(
                    `Downloaded ${result.fileName} and opened WhatsApp — attach the PDF file in chat.`
                );
            }
            setTimeout(() => setSuccess(""), 5500);
        } catch (err) {
            console.error("Send Bill PDF Error:", err);
            setError("Unable to generate bill PDF.");
        }
    };

    const handleExportCSV = () => {
        if (!filteredBills || filteredBills.length === 0) {
            alert("No bills found matching your current filter.");
            return;
        }

        const headers = [
            "Invoice Number",
            "Customer Name",
            "Date",
            "Items Count",
            "Subtotal (INR)",
            "GST (INR)",
            "Discount (INR)",
            "Total Amount (INR)",
            "Payment Method",
            "Payment Status"
        ];

        const rows = filteredBills.map((b) => [
            `"${b.invoiceNumber || ""}"`,
            `"${(b.customerName || "Walk-in Customer").replace(/"/g, '""')}"`,
            `"${b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ""}"`,
            b.itemsCount || (b.items ? b.items.length : 0),
            Number(b.subtotal || 0).toFixed(2),
            Number(b.gstAmount || 0).toFixed(2),
            Number(b.discount || 0).toFixed(2),
            Number(b.totalAmount || 0).toFixed(2),
            `"${b.paymentMethod || "CASH"}"`,
            `"${b.paymentStatus || "PAID"}"`
        ]);

        const csvString = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Bills_Report_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (

        <div className="dashboard-container">

            <Sidebar />

            <div className="dashboard-main">

                <Navbar />

                <div className="bills-content">

                    <div className="bills-header">

                        <div>

                            <h1>
                                Bills
                            </h1>

                            <p>
                                View and manage sales
                                transactions
                            </p>

                        </div>


                        <div className="bills-header-actions">
                            <button
                                type="button"
                                className={`bills-udhar-pill ${statusFilter === "UDHAR_DUE" ? "active" : ""}`}
                                onClick={() =>
                                    setStatusFilter((prev) =>
                                        prev === "UDHAR_DUE" ? "ALL" : "UDHAR_DUE"
                                    )
                                }
                                title="Click to filter pending Udhar bills"
                            >
                                📒 Pending Udhar: ₹{money(totalPendingUdhar)}
                            </button>

                            <button
                                type="button"
                                className="bills-export-button"
                                onClick={handleExportCSV}
                                title="Download filtered bills as CSV spreadsheet"
                            >
                                📥 Export CSV
                            </button>

                            <button
                                className="new-bill-button"
                                onClick={() =>
                                    navigate("/billing")
                                }
                            >
                                + New Bill
                            </button>
                        </div>

                    </div>


                    {error && (

                        <div className="bills-error">
                            {error}
                        </div>

                    )}

                    {success && (

                        <div className="bills-success">
                            {success}
                        </div>

                    )}


                    {loading ? (

                        <div className="bills-empty">
                            Loading bills...
                        </div>

                    ) : bills.length === 0 ? (

                        <div className="bills-empty">

                            <h3>
                                No bills found
                            </h3>

                            <p>
                                Created bills will
                                appear here.
                            </p>

                        </div>

                    ) : (

                        <div className="bills-table-card">

                            <div className="bills-table-wrapper">
                                <div className="bills-filters">
                                                    
                                    <input
                                        type="text"
                                        placeholder="Search invoice or customer..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                
                                    <select
                                        value={paymentFilter}
                                        onChange={(e) =>
                                            setPaymentFilter(e.target.value)
                                        }
                                    >
                                        <option value="ALL">
                                            All Payments
                                        </option>
                                    
                                        <option value="CASH">
                                            Cash
                                        </option>
                                    
                                        <option value="UPI">
                                            UPI
                                        </option>
                                    
                                        <option value="CARD">
                                            Card
                                        </option>

                                        <option value="UDHAR">
                                            Udhar
                                        </option>

                                        <option value="OTHER">
                                            Other
                                        </option>
                                    </select>

                                    <select
                                        value={statusFilter}
                                        onChange={(e) =>
                                            setStatusFilter(e.target.value)
                                        }
                                    >
                                        <option value="ALL">All Statuses</option>
                                        <option value="UDHAR_DUE">Pending Udhar</option>
                                        <option value="PAID">Paid</option>
                                        <option value="PARTIAL">Partial</option>
                                        <option value="UNPAID">Unpaid</option>
                                    </select>

                                    <input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) =>
                                            setFromDate(e.target.value)
                                        }
                                    />

                                    <input
                                        type="date"
                                        value={toDate}
                                        onChange={(e) =>
                                            setToDate(e.target.value)
                                        }
                                    />

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setPaymentFilter("ALL");
                                            setStatusFilter("ALL");
                                            setFromDate("");
                                            setToDate("");
                                        }}
                                    >
                                        Reset
                                    </button>
                                    
                                </div>
                                <table className="bills-table">

                                    <thead>

                                        <tr>

                                            <th>
                                                Invoice No
                                            </th>

                                            <th>
                                                Customer
                                            </th>

                                            <th>
                                                Date
                                            </th>

                                            <th>
                                                Subtotal
                                            </th>

                                            <th>
                                                Discount
                                            </th>

                                            <th>
                                                Total
                                            </th>

                                            <th>
                                                Paid / Due
                                            </th>

                                            <th>
                                                Payment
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

                                        {filteredBills.map(
                                            (bill) => (

                                                <tr
                                                    key={
                                                        bill.billId
                                                    }
                                                >

                                                    <td>

                                                        <strong>
                                                            {
                                                                bill.invoiceNumber
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>
                                                        {
                                                            bill.customerName ||
                                                            "Walk-in"
                                                        }
                                                    </td>


                                                    <td>

                                                        {bill.billDate
                                                            ? new Date(
                                                                bill.billDate
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )
                                                            : "-"
                                                        }

                                                    </td>


                                                    <td>
                                                        ₹
                                                        {money(
                                                            bill.subtotal
                                                        )}
                                                    </td>


                                                    <td>

                                                        ₹
                                                        {money(
                                                            bill.discount
                                                        )}

                                                    </td>


                                                    <td>

                                                        <strong>
                                                            ₹
                                                            {money(
                                                                bill.totalAmount
                                                            )}
                                                        </strong>

                                                    </td>


                                                    <td>
                                                        <div className="bill-paid-due-cell">
                                                            <span className="bill-paid-amt">
                                                                Paid: ₹{money(bill.paidAmount ?? bill.totalAmount)}
                                                            </span>
                                                            {Number(bill.dueAmount || 0) > 0 && (
                                                                <span className="bill-due-amt">
                                                                    Due: ₹{money(bill.dueAmount)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>


                                                    <td>
                                                        <span className="payment-method-badge">
                                                            {bill.paymentMethod || "CASH"}
                                                        </span>
                                                    </td>


                                                    <td>

                                                        <span
                                                            className={`bill-status ${(
                                                                bill.paymentStatus || "paid"
                                                            ).toLowerCase()}`}
                                                        >
                                                            {
                                                                bill.paymentStatus
                                                            }
                                                        </span>

                                                    </td>


                                                    <td>

                                                        <div className="bill-actions">

                                                            {Number(bill.dueAmount || 0) > 0 && (
                                                                <button
                                                                    type="button"
                                                                    className="settle-due-btn"
                                                                    onClick={() => setSettleBill(bill)}
                                                                    title="Collect Udhar payment"
                                                                >
                                                                    💰 Settle
                                                                </button>
                                                            )}

                                                            <button
                                                                type="button"
                                                                className="pdf-bill-btn"
                                                                onClick={() => handleSendBillPdf(bill)}
                                                                title="Send / Download Bill PDF"
                                                            >
                                                                📄 PDF
                                                            </button>

                                                            <a
                                                                className="whatsapp-bill-btn"
                                                                href={buildBillWhatsAppUrl(
                                                                    bill,
                                                                    resolveBillShopProfile(shopSettings),
                                                                    shopSettings
                                                                )}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                title="Send bill summary on WhatsApp"
                                                            >
                                                                💬
                                                            </a>

                                                            <button
                                                                onClick={() =>
                                                                    navigate(
                                                                        `/bills/${bill.billId}/receipt`
                                                                    )
                                                                }
                                                            >
                                                                Bill
                                                            </button>


                                                            <button
                                                                onClick={() =>
                                                                    navigate(
                                                                        `/invoice/${bill.billId}`
                                                                    )
                                                                }
                                                            >
                                                                Invoice
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    )}

                </div>

                <CollectDueModal
                    bill={settleBill}
                    isOpen={Boolean(settleBill)}
                    onClose={() => setSettleBill(null)}
                    onSuccess={handleDueCollected}
                />

            </div>

        </div>
    );
};

export default Bills;