import React, { useEffect, useState } from "react";
import api from "../services/api";

const money = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

/**
 * Modal for collecting full or partial Udhar payments against an unpaid/partial bill.
 */
const CollectDueModal = ({ bill, isOpen, onClose, onSuccess }) => {
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isOpen && bill) {
            setAmount(String(Number(bill.dueAmount || 0).toFixed(2)));
            setPaymentMethod("CASH");
            setError("");
        }
    }, [isOpen, bill]);

    if (!isOpen || !bill) {
        return null;
    }

    const pendingDue = Number(bill.dueAmount || 0);
    const phoneDigits = String(bill.customerPhone || "").replace(/\D/g, "");
    const whatsappNumber =
        phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
    const reminderText = encodeURIComponent(
        `Hello ${bill.customerName || "Customer"}, a friendly reminder for pending balance of ₹${money(pendingDue)} on Invoice ${bill.invoiceNumber} (QENZIO Smart Billing). Thank you!`
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payAmount = Number(amount);

        if (Number.isNaN(payAmount) || payAmount <= 0) {
            setError("Enter a valid payment amount greater than ₹0.");
            return;
        }
        if (payAmount > pendingDue + 0.001) {
            setError(`Payment cannot exceed pending balance of ₹${money(pendingDue)}.`);
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            const response = await api.post(`/bills/${bill.billId}/collect-due`, {
                amount: Number(payAmount.toFixed(2)),
                paymentMethod
            });
            onSuccess?.(response.data);
            onClose?.();
        } catch (err) {
            console.error("Collect Due Error:", err);
            setError(
                err.response?.data?.message ||
                    "Unable to record Udhar payment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(15, 23, 42, 0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2100,
                padding: "16px"
            }}
            onClick={onClose}
        >
            <div
                className="collect-due-modal-card"
                style={{
                    background: "#ffffff",
                    borderRadius: "14px",
                    width: "100%",
                    maxWidth: "440px",
                    boxShadow: "0 20px 45px rgba(2, 132, 199, 0.22)",
                    overflow: "hidden"
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="collect-due-modal-header"
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "16px 20px",
                        borderBottom: "1px solid #e2e8f0",
                        background: "#f8fafc"
                    }}
                >
                    <div>
                        <h3 style={{ margin: 0, fontSize: "17px", color: "#0f172a" }}>
                            Collect Udhar Payment
                        </h3>
                        <small style={{ color: "#64748b" }}>
                            {bill.invoiceNumber} • {bill.customerName || "Customer"}
                        </small>
                    </div>
                    <button
                        type="button"
                        className="collect-due-close-btn"
                        onClick={onClose}
                        disabled={submitting}
                        style={{
                            border: "none",
                            background: "#e2e8f0",
                            width: "30px",
                            height: "30px",
                            borderRadius: "50%",
                            cursor: "pointer"
                        }}
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: "20px" }}>
                    {error && (
                        <div
                            style={{
                                background: "#fef2f2",
                                border: "1px solid #fecaca",
                                color: "#b91c1c",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                marginBottom: "14px",
                                fontSize: "13px"
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <div
                        className="collect-due-summary-box"
                        style={{
                            background: "#fffbeb",
                            border: "1px solid #fde68a",
                            borderRadius: "10px",
                            padding: "12px 14px",
                            marginBottom: "16px",
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "8px",
                            fontSize: "13px"
                        }}
                    >
                        <div>
                            <span style={{ color: "#64748b", display: "block" }}>
                                Bill Total
                            </span>
                            <strong>₹{money(bill.totalAmount)}</strong>
                        </div>
                        <div>
                            <span style={{ color: "#64748b", display: "block" }}>
                                Already Paid
                            </span>
                            <strong style={{ color: "#15803d" }}>
                                ₹{money(bill.paidAmount)}
                            </strong>
                        </div>
                        <div style={{ gridColumn: "span 2", paddingTop: "6px", borderTop: "1px dashed #fcd34d" }}>
                            <span style={{ color: "#92400e", display: "block" }}>
                                Remaining Udhar (Balance Due)
                            </span>
                            <strong style={{ fontSize: "18px", color: "#b45309" }}>
                                ₹{money(pendingDue)}
                            </strong>
                        </div>
                    </div>

                    <div style={{ marginBottom: "14px" }}>
                        <label
                            style={{
                                display: "block",
                                marginBottom: "6px",
                                fontSize: "13px",
                                fontWeight: 600,
                                color: "#334155"
                            }}
                        >
                            Amount Receiving Now (₹) *
                        </label>
                        <input
                            type="number"
                            min="0.01"
                            max={pendingDue}
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            style={{
                                width: "100%",
                                padding: "10px 12px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "8px",
                                boxSizing: "border-box",
                                fontSize: "14px"
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                        <label
                            style={{
                                display: "block",
                                marginBottom: "6px",
                                fontSize: "13px",
                                fontWeight: 600,
                                color: "#334155"
                            }}
                        >
                            Payment Method *
                        </label>
                        <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "10px 12px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "8px",
                                background: "#ffffff",
                                fontSize: "14px"
                            }}
                        >
                            <option value="CASH">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="CARD">Card</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>

                    {whatsappNumber.length >= 10 && (
                        <div style={{ marginBottom: "16px" }}>
                            <a
                                href={`https://wa.me/${whatsappNumber}?text=${reminderText}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    fontSize: "13px",
                                    fontWeight: 600,
                                    color: "#15803d",
                                    textDecoration: "none"
                                }}
                            >
                                💬 Send WhatsApp Reminder ({bill.customerPhone})
                            </a>
                        </div>
                    )}

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "10px",
                            paddingTop: "10px",
                            borderTop: "1px solid #f1f5f9"
                        }}
                    >
                        <button
                            type="button"
                            className="collect-due-cancel-btn"
                            onClick={onClose}
                            disabled={submitting}
                            style={{
                                border: "1px solid #cbd5e1",
                                background: "#f8fafc",
                                color: "#334155",
                                padding: "10px 16px",
                                borderRadius: "8px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            style={{
                                border: "none",
                                background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                                color: "#ffffff",
                                padding: "10px 18px",
                                borderRadius: "8px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            {submitting ? "Saving..." : "Record Payment"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CollectDueModal;
