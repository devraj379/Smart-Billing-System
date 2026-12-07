import React, { useEffect, useState, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AutoRefreshControl from "../components/AutoRefreshControl";
import useAutoRefresh from "../hooks/useAutoRefresh";
import api from "../services/api";
import "../styles/Users.css";

const Users = () => {
    const currentUserId = localStorage.getItem("userId");
    const currentUserRole = localStorage.getItem("userRole");

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    // Modal
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
    const [selectedUser, setSelectedUser] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "CASHIER",
        phone: ""
    });

    useEffect(() => {
        loadUsers(false);
    }, []);

    useAutoRefresh(
        () => {
            loadUsers(true);
        },
        { pauseWhen: showModal }
    );

    const loadUsers = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            setError("");
            const response = await api.get("/users");
            setUsers(response.data || []);
        } catch (err) {
            console.error("Users API Error:", err);
            if (err.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("Access denied. Only Administrators can manage system users.");
            } else {
                setError("Unable to load user accounts.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAddModal = () => {
        setModalMode("add");
        setSelectedUser(null);
        setFormData({
            name: "",
            email: "",
            password: "",
            role: "CASHIER",
            phone: ""
        });
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const handleOpenEditModal = (user) => {
        setModalMode("edit");
        setSelectedUser(user);
        setFormData({
            name: user.name || "",
            email: user.email || "",
            password: "", // Leave blank to keep existing password
            role: user.role || "CASHIER",
            phone: user.phone || ""
        });
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedUser(null);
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
                const payload = {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                    role: formData.role,
                    phone: formData.phone.trim()
                };
                const response = await api.post("/users", payload);
                setUsers((prev) => [...prev, response.data]);
                setSuccess(`User "${formData.name}" created successfully!`);
            } else {
                const payload = {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    role: formData.role,
                    phone: formData.phone.trim()
                };
                if (formData.password?.trim()) {
                    payload.password = formData.password.trim();
                }
                const response = await api.put(`/users/${selectedUser.id}`, payload);
                setUsers((prev) =>
                    prev.map((u) => (u.id === selectedUser.id ? response.data : u))
                );
                setSuccess(`User "${formData.name}" updated successfully!`);
            }
            handleCloseModal();
            setTimeout(() => setSuccess(""), 3500);
        } catch (err) {
            console.error("User Save Error:", err);
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to save user. Please check email uniqueness and input fields.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteUser = async (id, name) => {
        if (String(id) === String(currentUserId)) {
            alert("You cannot delete your own currently logged-in account!");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to remove user "${name}"? This action cannot be undone.`
        );
        if (!confirmed) return;

        try {
            await api.delete(`/users/${id}`);
            setUsers((prev) => prev.filter((u) => u.id !== id));
            setSuccess(`User "${name}" removed successfully.`);
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            console.error("User Delete Error:", err);
            if (err.response?.status === 403) {
                setError("You don't have permission to delete users.");
            } else {
                setError("Unable to delete user. The user may be linked to billing history.");
            }
        }
    };

    const filteredUsers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return users.filter((u) => {
            const matchesSearch =
                !term ||
                u.name?.toLowerCase().includes(term) ||
                u.email?.toLowerCase().includes(term) ||
                u.phone?.toLowerCase().includes(term);

            const matchesRole =
                roleFilter === "ALL" || u.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const isAdmin = currentUserRole === "ADMIN";

    return (
        <div className="dashboard-container">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <div className="users-page">
                    {/* Header */}
                    <div className="users-header">
                        <div>
                            <h1>User & Staff Management</h1>
                            <p>Manage system operators, cashiers, and administrative access</p>
                        </div>
                        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                            <AutoRefreshControl onRefresh={() => loadUsers(false)} refreshing={loading} />
                            {isAdmin && (
                                <button
                                    className="btn-add-user"
                                    onClick={handleOpenAddModal}
                                >
                                    <span>+</span> Add New Staff / User
                                </button>
                            )}
                        </div>
                    </div>

                    {!isAdmin && (
                        <div className="users-alert alert-warning">
                            <span>🔒</span> You are logged in as a <strong>{currentUserRole}</strong>. Only Administrators can create, edit, or delete staff accounts.
                        </div>
                    )}

                    {/* Alerts */}
                    {error && (
                        <div className="users-alert alert-error">
                            <span>⚠️</span> {error}
                        </div>
                    )}
                    {success && (
                        <div className="users-alert alert-success">
                            <span>✅</span> {success}
                        </div>
                    )}

                    {/* Stats bar */}
                    <div className="users-stats">
                        <div className="user-stat-card">
                            <span className="user-stat-icon">👥</span>
                            <div>
                                <h3>{users.length}</h3>
                                <p>Total Accounts</p>
                            </div>
                        </div>
                        <div className="user-stat-card">
                            <span className="user-stat-icon">🛡️</span>
                            <div>
                                <h3>{users.filter((u) => u.role === "ADMIN").length}</h3>
                                <p>Administrators</p>
                            </div>
                        </div>
                        <div className="user-stat-card">
                            <span className="user-stat-icon">💼</span>
                            <div>
                                <h3>{users.filter((u) => u.role === "CASHIER").length}</h3>
                                <p>Cashiers</p>
                            </div>
                        </div>
                    </div>

                    {/* Filter Card */}
                    <div className="users-filters-card">
                        <input
                            type="text"
                            placeholder="Search by name, email, or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="users-search-input"
                        />
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="users-role-select"
                        >
                            <option value="ALL">All Roles</option>
                            <option value="ADMIN">Admin Only</option>
                            <option value="CASHIER">Cashier Only</option>
                        </select>
                        {(search || roleFilter !== "ALL") && (
                            <button
                                className="btn-clear-filters"
                                onClick={() => {
                                    setSearch("");
                                    setRoleFilter("ALL");
                                }}
                            >
                                Reset
                            </button>
                        )}
                    </div>

                    {/* Table Card */}
                    <div className="users-table-card">
                        {loading ? (
                            <div className="users-loading">Loading users...</div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="users-empty">
                                <h3>No users found</h3>
                                <p>No user accounts matched your search or filters.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>User</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Phone</th>
                                            <th>Created Date</th>
                                            {isAdmin && <th>Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map((user, index) => (
                                            <tr key={user.id || index}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <div className="user-name-cell">
                                                        <span
                                                            className={`user-avatar-badge ${
                                                                user.role === "ADMIN" ? "avatar-admin" : "avatar-cashier"
                                                            }`}
                                                        >
                                                            {user.name?.charAt(0).toUpperCase() || "U"}
                                                        </span>
                                                        <div>
                                                            <strong>{user.name}</strong>
                                                            {String(user.id) === String(currentUserId) && (
                                                                <span className="badge-you">You</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <span
                                                        className={`role-badge ${
                                                            user.role === "ADMIN"
                                                                ? "role-admin"
                                                                : "role-cashier"
                                                        }`}
                                                    >
                                                        {user.role === "ADMIN" ? "🛡️ Admin" : "💼 Cashier"}
                                                    </span>
                                                </td>
                                                <td>{user.phone || "-"}</td>
                                                <td>
                                                    {user.createdAt
                                                        ? new Date(user.createdAt).toLocaleDateString()
                                                        : "-"}
                                                </td>
                                                {isAdmin && (
                                                    <td>
                                                        <div className="user-action-buttons">
                                                            <button
                                                                className="btn-user-edit"
                                                                title="Edit User"
                                                                onClick={() => handleOpenEditModal(user)}
                                                            >
                                                                ✏️ Edit
                                                            </button>
                                                            <button
                                                                className="btn-user-delete"
                                                                title="Delete User"
                                                                disabled={String(user.id) === String(currentUserId)}
                                                                onClick={() =>
                                                                    handleDeleteUser(user.id, user.name)
                                                                }
                                                            >
                                                                🗑️ Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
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
                    <div className="user-modal-backdrop">
                        <div className="user-modal">
                            <div className="user-modal-header">
                                <h3>
                                    {modalMode === "add"
                                        ? "Add New Staff / User"
                                        : `Edit User: ${selectedUser?.name}`}
                                </h3>
                                <button
                                    className="user-modal-close"
                                    onClick={handleCloseModal}
                                    disabled={submitting}
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleFormSubmit}>
                                <div className="user-modal-body">
                                    <div className="form-group">
                                        <label>Full Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="e.g. John Doe"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Email Address *</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="e.g. staff@smartbilling.com"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            {modalMode === "add"
                                                ? "Password *"
                                                : "New Password (leave empty to keep current)"}
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            placeholder={
                                                modalMode === "add"
                                                    ? "Create secure password"
                                                    : "Optional new password"
                                            }
                                            required={modalMode === "add"}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>System Role *</label>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="CASHIER">CASHIER (Billing & Sales)</option>
                                            <option value="ADMIN">ADMIN (Full System Access)</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            placeholder="e.g. 9876543210"
                                        />
                                    </div>
                                </div>

                                <div className="user-modal-footer">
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
                                            ? "Create User"
                                            : "Update User"}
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

export default Users;
