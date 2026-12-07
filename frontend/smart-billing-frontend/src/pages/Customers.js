import React, { useEffect, useState, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AutoRefreshControl from "../components/AutoRefreshControl";
import useAutoRefresh from "../hooks/useAutoRefresh";
import api from "../services/api";
import "../styles/Customers.css";

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");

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
        loadCustomers(false);
    }, []);

    useAutoRefresh(
        () => {
            loadCustomers(true);
        },
        { pauseWhen: showModal }
    );

    const loadCustomers = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            setError("");
            const response = await api.get("/customers");
            setCustomers(response.data || []);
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

    const filteredCustomers = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return customers;
        return customers.filter(
            (c) =>
                c.name?.toLowerCase().includes(term) ||
                c.phone?.toLowerCase().includes(term) ||
                c.email?.toLowerCase().includes(term) ||
                c.address?.toLowerCase().includes(term)
        );
    }, [customers, search]);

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
                        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                            <AutoRefreshControl onRefresh={() => loadCustomers(false)} refreshing={loading} />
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
                                                    {cust.createdAt
                                                        ? new Date(cust.createdAt).toLocaleDateString()
                                                        : "-"}
                                                </td>
                                                <td>
                                                    <div className="customer-actions">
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
            </div>
        </div>
    );
};

export default Customers;
