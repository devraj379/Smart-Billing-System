import React, { useEffect, useState, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CollectDueModal from "../components/CollectDueModal";
import api from "../services/api";
import "../styles/Customers.css";

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [udharOnly, setUdharOnly] = useState(false);
    const [khataCustomer, setKhataCustomer] = useState(null);
    const [settleBill, setSettleBill] = useState(null);

    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
    const [submitting, setSubmitting] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        address: ""
    });

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            setLoading(true);
            setError("");
            const [customersRes, billsRes] = await Promise.all([
                api.get("/customers"),
                api.get("/bills").catch(() => ({ data: [] }))
            ]);
            setCustomers(customersRes.data || []);
            setBills(billsRes.data || []);
        } catch (err) {
            console.error("Customers API Error:", err);
            if (err.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("You do not have permission to view customers.");
            } else {
                setError("Unable to load customers.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAddModal = () => {
        setModalMode("add");
        setSelectedCustomer(null);
        setFormData({
            name: "",
            phone: "",
            email: "",
            address: ""
        });
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const handleOpenEditModal = (customer) => {
        setModalMode("edit");
        setSelectedCustomer(customer);
        setFormData({
            name: customer.name || "",
            phone: customer.phone || "",
            email: customer.email || "",
            address: customer.address || ""
        });
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedCustomer(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            if (modalMode === "add") {
                const response = await api.post("/customers", formData);
                setCustomers((prev) => [...prev, response.data]);
                setSuccess("Customer added successfully!");
            } else {
                const response = await api.put(`/customers/${selectedCustomer.id}`, formData);
                setCustomers((prev) =>
                    prev.map((c) => (c.id === selectedCustomer.id ? response.data : c))
                );
                setSuccess("Customer updated successfully!");
            }
            handleCloseModal();
            setTimeout(() => setSuccess(""), 3500);
        } catch (err) {
            console.error("Customer Save Error:", err);
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to save customer. Please check inputs.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCustomer = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete customer "${name}"? This action cannot be undone.`
        );
        if (!confirmed) return;

        try {
            await api.delete(`/customers/${id}`);
            setCustomers((prev) => prev.filter((c) => c.id !== id));
            setSuccess(`Customer "${name}" removed successfully.`);
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            console.error("Customer Delete Error:", err);
            if (err.response?.status === 403) {
                setError("You don't have permission to delete customers.");
            } else {
                setError("Unable to delete customer. Customer may be referenced in bills.");
            }
        }
    };

    const money = (value) =>
        Number(value || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const khataMap = useMemo(() => {
        const map = {};
        for (const bill of bills) {
            if (!bill.customerId) continue;
            if (!map[bill.customerId]) {
                map[bill.customerId] = {
                    totalDue: 0,
                    pendingCount: 0,
                    bills: []
                };
            }
            const due = Number(bill.dueAmount || 0);
            if (due > 0) {
                map[bill.customerId].totalDue += due;
                map[bill.customerId].pendingCount += 1;
            }
            map[bill.customerId].bills.push(bill);
        }
        Object.values(map).forEach((entry) => {
            entry.bills.sort(
                (a, b) => new Date(b.billDate || 0) - new Date(a.billDate || 0)
            );
        });
        return map;
    }, [bills]);

    const totalPendingUdhar = useMemo(
        () =>
            Object.values(khataMap).reduce(
                (sum, entry) => sum + entry.totalDue,
                0
            ),
        [khataMap]
    );

    const handleDueCollected = (updatedBill) => {
        setBills((prev) =>
            prev.map((b) => (b.billId === updatedBill.billId ? updatedBill : b))
        );
        setSuccess(
            `Udhar payment collected for ${updatedBill.invoiceNumber}. Remaining due: ₹${money(updatedBill.dueAmount)}`
        );
        setTimeout(() => setSuccess(""), 4000);
    };

    const filteredCustomers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return customers.filter((c) => {
            const matchesSearch =
                !term ||
                c.name?.toLowerCase().includes(term) ||
                c.phone?.toLowerCase().includes(term) ||
                c.email?.toLowerCase().includes(term) ||
                c.address?.toLowerCase().includes(term);

            const customerDue = khataMap[c.id]?.totalDue || 0;
            const matchesUdhar = !udharOnly || customerDue > 0;

            return matchesSearch && matchesUdhar;
        });
    }, [customers, search, udharOnly, khataMap]);

    const handleExportCSV = () => {
        if (!filteredCustomers || filteredCustomers.length === 0) {
            alert("No customers found to export.");
            return;
        }

        const headers = ["ID", "Name", "Phone", "Email", "Address"];
        const rows = filteredCustomers.map((c) => [
            c.id,
            `"${(c.name || "").replace(/"/g, '""')}"`,
            `"${c.phone || ""}"`,
            `"${(c.email || "").replace(/"/g, '""')}"`,
            `"${(c.address || "").replace(/"/g, '""')}"`
        ]);

        const csvString = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Customers_Directory_${new Date().toISOString().slice(0, 10)}.csv`);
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

                <div className="customers-page">
                    {/* Header */}
                    <div className="customers-header">
                        <div>
                            <h1>Customer Management</h1>
                            <p>Manage customer profiles, contact info, and customer base</p>
                        </div>
                        <div style={{ display: "flex", gap: "10px" }}>
                            <button
                                className="btn-add-customer"
                                style={{ background: "#059669" }}
                                onClick={handleExportCSV}
                                title="Download customer directory as CSV"
                            >
                                📥 Export CSV
                            </button>
                            <button
                                className="btn-add-customer"
                                onClick={handleOpenAddModal}
                            >
                                <span>+</span> Add New Customer
                            </button>
                        </div>
                    </div>

                    {/* Alerts */}
                    {error && (
                        <div className="customers-alert alert-error">
                            <span>⚠️</span> {error}
                        </div>
                    )}
                    {success && (
                        <div className="customers-alert alert-success">
                            <span>✅</span> {success}
                        </div>
                    )}

                    {/* Stats bar */}
                    <div className="customers-stats">
                        <div className="stat-card">
                            <span className="stat-icon">👥</span>
                            <div>
                                <h3>{customers.length}</h3>
                                <p>Total Customers</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <span className="stat-icon">🔍</span>
                            <div>
                                <h3>{filteredCustomers.length}</h3>
                                <p>Matching Search</p>
                            </div>
                        </div>
                        <div className="stat-card udhar-stat-card">
                            <span className="stat-icon">📒</span>
                            <div>
                                <h3>₹{money(totalPendingUdhar)}</h3>
                                <p>Total Pending Udhar</p>
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="customers-search-card">
                        <input
                            type="text"
                            placeholder="Search by customer name, phone, email, or address..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="customers-search-input"
                        />
                        <button
                            type="button"
                            className={`btn-udhar-filter ${udharOnly ? "active" : ""}`}
                            onClick={() => setUdharOnly((prev) => !prev)}
                        >
                            {udharOnly ? "📒 Showing Udhar Due" : "📒 Udhar Due Only"}
                        </button>
                        {search && (
                            <button
                                className="btn-clear-search"
                                onClick={() => setSearch("")}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Table Card */}
                    <div className="customers-table-card">
                        {loading ? (
                            <div className="customers-loading">Loading customers...</div>
                        ) : filteredCustomers.length === 0 ? (
                            <div className="customers-empty">
                                <h3>No customers found</h3>
                                <p>
                                    {search
                                        ? "No customer matches your search criteria."
                                        : "Start by adding your first customer above."}
                                </p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="customers-table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Name</th>
                                            <th>Phone</th>
                                            <th>Email</th>
                                            <th>Address</th>
                                            <th>Udhar Due</th>
                                            <th>Created</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCustomers.map((cust, index) => (
                                            <tr key={cust.id || index}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <div className="customer-name-cell">
                                                        <span className="customer-avatar-small">
                                                            {cust.name?.charAt(0).toUpperCase() || "C"}
                                                        </span>
                                                        <strong>{cust.name}</strong>
                                                    </div>
                                                </td>
                                                <td>{cust.phone || "-"}</td>
                                                <td>{cust.email || "-"}</td>
                                                <td>{cust.address || "-"}</td>
                                                <td>
                                                    {(() => {
                                                        const khata = khataMap[cust.id];
                                                        const due = khata?.totalDue || 0;
                                                        return due > 0 ? (
                                                            <span className="customer-udhar-badge due">
                                                                ₹{money(due)} ({khata.pendingCount})
                                                            </span>
                                                        ) : (
                                                            <span className="customer-udhar-badge clear">
                                                                Clear
                                                            </span>
                                                        );
                                                    })()}
                                                </td>
                                                <td>
                                                    {cust.createdAt
                                                        ? new Date(cust.createdAt).toLocaleDateString()
                                                        : "-"}
                                                </td>
                                                <td>
                                                    <div className="customer-actions">
                                                        <button
                                                            className="btn-khata"
                                                            title="View Customer Khata / Udhar"
                                                            onClick={() => setKhataCustomer(cust)}
                                                        >
                                                            📒 Khata
                                                        </button>
                                                        <button
                                                            className="btn-edit"
                                                            title="Edit Customer"
                                                            onClick={() => handleOpenEditModal(cust)}
                                                        >
                                                            ✏️ Edit
                                                        </button>
                                                        <button
                                                            className="btn-delete"
                                                            title="Delete Customer"
                                                            onClick={() =>
                                                                handleDeleteCustomer(cust.id, cust.name)
                                                            }
                                                        >
                                                            🗑️ Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="customer-modal-backdrop">
                        <div className="customer-modal">
                            <div className="customer-modal-header">
                                <h3>
                                    {modalMode === "add"
                                        ? "Add New Customer"
                                        : `Edit Customer: ${selectedCustomer?.name}`}
                                </h3>
                                <button
                                    className="customer-modal-close"
                                    onClick={handleCloseModal}
                                    disabled={submitting}
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleFormSubmit}>
                                <div className="customer-modal-body">
                                    <div className="form-group">
                                        <label>Full Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="Enter customer name"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Phone Number *</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            placeholder="e.g. 9876543210"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="customer@example.com"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Address</label>
                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            placeholder="Street address, City, Pincode"
                                            rows="3"
                                        />
                                    </div>
                                </div>

                                <div className="customer-modal-footer">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={handleCloseModal}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? "Saving..."
                                            : modalMode === "add"
                                            ? "Add Customer"
                                            : "Update Customer"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Customer Khata / Udhar Modal */}
                {khataCustomer && (
                    <div className="customer-modal-backdrop" onClick={() => setKhataCustomer(null)}>
                        <div
                            className="customer-modal khata-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="customer-modal-header">
                                <div>
                                    <h3>📒 Khata: {khataCustomer.name}</h3>
                                    <small style={{ color: "#64748b" }}>
                                        {khataCustomer.phone || "No phone"} • Pending Udhar: ₹
                                        {money(khataMap[khataCustomer.id]?.totalDue || 0)}
                                    </small>
                                </div>
                                <button
                                    className="customer-modal-close"
                                    onClick={() => setKhataCustomer(null)}
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="customer-modal-body">
                                {(khataMap[khataCustomer.id]?.bills || []).length === 0 ? (
                                    <p style={{ color: "#64748b", textAlign: "center", margin: "20px 0" }}>
                                        No bills found for this customer yet.
                                    </p>
                                ) : (
                                    <div className="khata-bills-list">
                                        {khataMap[khataCustomer.id].bills.map((bill) => {
                                            const due = Number(bill.dueAmount || 0);
                                            const phoneDigits = String(khataCustomer.phone || "").replace(/\D/g, "");
                                            const waNumber = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
                                            const waText = encodeURIComponent(
                                                `Hello ${khataCustomer.name}, reminder for pending balance of ₹${money(due)} on Invoice ${bill.invoiceNumber} (QENZIO Smart Billing). Thank you!`
                                            );
                                            return (
                                                <div key={bill.billId} className="khata-bill-row">
                                                    <div>
                                                        <strong>{bill.invoiceNumber}</strong>
                                                        <div className="khata-bill-meta">
                                                            {bill.billDate
                                                                ? new Date(bill.billDate).toLocaleDateString("en-IN")
                                                                : "-"}{" "}
                                                            • Total: ₹{money(bill.totalAmount)} • Paid: ₹
                                                            {money(bill.paidAmount ?? bill.totalAmount)}
                                                        </div>
                                                        {bill.creditNote && (
                                                            <div className="khata-bill-note">
                                                                Note: {bill.creditNote}
                                                                {bill.dueDate ? ` (Due: ${bill.dueDate})` : ""}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="khata-bill-right">
                                                        {due > 0 ? (
                                                            <>
                                                                <span className="customer-udhar-badge due">
                                                                    Due: ₹{money(due)}
                                                                </span>
                                                                <div className="khata-bill-actions">
                                                                    {waNumber.length >= 10 && (
                                                                        <a
                                                                            href={`https://wa.me/${waNumber}?text=${waText}`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="btn-wa-remind"
                                                                        >
                                                                            💬 Remind
                                                                        </a>
                                                                    )}
                                                                    <button
                                                                        type="button"
                                                                        className="btn-settle-khata"
                                                                        onClick={() => setSettleBill(bill)}
                                                                    >
                                                                        💰 Settle
                                                                    </button>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <span className="customer-udhar-badge clear">
                                                                PAID
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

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

export default Customers;
