import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FiChevronsLeft, FiChevronsRight } from "react-icons/fi";
import "../styles/Layout.css";

function Sidebar() {
    const navigate = useNavigate();
    const userRole = localStorage.getItem("userRole");
    const isAdmin = userRole === "ADMIN";

    const [collapsed, setCollapsed] = useState(() => {
        return localStorage.getItem("sidebarCollapsed") === "true";
    });

    useEffect(() => {
        document.body.classList.toggle("sidebar-collapsed", collapsed);
        localStorage.setItem("sidebarCollapsed", String(collapsed));
    }, [collapsed]);

    const handleToggleCollapse = () => {
        setCollapsed((prev) => !prev);
    };

    const handleLogout = () => {
        localStorage.clear();
        document.body.classList.remove("sidebar-collapsed");
        navigate("/login", { replace: true });
    };

    return (
        <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
            <div className="sidebar-top-bar">
                <div className="sidebar-header">
                    {collapsed ? (
                        <div className="sidebar-brand-mini" title="Smart Billing System">
                            SB
                        </div>
                    ) : (
                        <>
                            <h2>Smart Billing</h2>
                            <p>Management System</p>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    className="sidebar-minimize-btn"
                    onClick={handleToggleCollapse}
                    title={collapsed ? "Expand sidebar" : "Minimize sidebar"}
                    aria-label={collapsed ? "Expand sidebar" : "Minimize sidebar"}
                >
                    {collapsed ? <FiChevronsRight /> : <FiChevronsLeft />}
                </button>
            </div>

                <div className="sidebar-role-wrapper">
                    <span
                        className={`sidebar-role-badge ${isAdmin ? "admin" : "cashier"}`}
                        title={isAdmin ? "Admin Console" : "Cashier Desk"}
                    >
                        {collapsed
                            ? isAdmin
                                ? "🛡️"
                                : "💼"
                            : isAdmin
                              ? "🛡️ ADMIN CONSOLE"
                              : "💼 CASHIER DESK"}
                    </span>
                </div>

                <nav className="sidebar-nav">
                    <NavLink
                        to="/dashboard"
                        title="Dashboard"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">📊</span>
                        <span className="sidebar-label">Dashboard</span>
                    </NavLink>

                    <NavLink
                        to="/products"
                        title="Products"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">📦</span>
                        <span className="sidebar-label">Products</span>
                    </NavLink>

                    <NavLink
                        to="/customers"
                        title="Customers"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">👥</span>
                        <span className="sidebar-label">Customers</span>
                    </NavLink>

                    <NavLink
                        to="/inventory"
                        title="Inventory"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">📋</span>
                        <span className="sidebar-label">Inventory</span>
                    </NavLink>

                    <NavLink
                        to="/billing"
                        title="Billing (POS)"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">🧾</span>
                        <span className="sidebar-label">Billing (POS)</span>
                    </NavLink>

                    <NavLink
                        to="/bills"
                        title="Bills History"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">📄</span>
                        <span className="sidebar-label">Bills History</span>
                    </NavLink>

                    <NavLink
                        to="/payments"
                        title="Payments"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">💳</span>
                        <span className="sidebar-label">Payments</span>
                    </NavLink>

                    <NavLink
                        to="/reports"
                        title="Reports"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon">📈</span>
                        <span className="sidebar-label">Reports</span>
                    </NavLink>

                    {isAdmin ? (
                        <NavLink
                            to="/users"
                            title="Staff & Users"
                            className={({ isActive }) =>
                                isActive ? "sidebar-link active" : "sidebar-link"
                            }
                        >
                            <span className="sidebar-icon">⚙️</span>
                            <span className="sidebar-label">Staff &amp; Users</span>
                        </NavLink>
                    ) : (
                        <div
                            className="sidebar-link disabled"
                            title="Staff management is restricted to Administrators"
                        >
                            <span className="sidebar-icon">🔒</span>
                            <span className="sidebar-label">Staff &amp; Users</span>
                        </div>
                    )}
                </nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <span className="sidebar-icon">🚪</span>
                    <span className="sidebar-label">Logout</span>
                </button>
        </aside>
    );
}

export default Sidebar;
