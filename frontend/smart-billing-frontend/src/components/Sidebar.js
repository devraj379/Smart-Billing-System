import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    FiChevronsLeft,
    FiChevronsRight,
    FiGrid,
    FiPackage,
    FiUsers,
    FiClipboard,
    FiShoppingCart,
    FiFileText,
    FiCreditCard,
    FiBarChart2,
    FiSettings,
    FiShoppingBag,
    FiLock,
    FiLogOut
} from "react-icons/fi";
import { logout } from "../utils/auth";
import BrandAttributionFooter from "./BrandAttributionFooter";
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
        logout(navigate);
    };

    return (
        <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
            <div className="sidebar-top-bar">
                {!collapsed && <span className="sidebar-section-title">Navigation</span>}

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

            <nav className="sidebar-nav">
                <NavLink
                    to="/dashboard"
                    title="Dashboard"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiGrid /></span>
                    <span className="sidebar-label">Dashboard</span>
                </NavLink>

                <NavLink
                    to="/billing"
                    title="Billing (POS)"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiShoppingCart /></span>
                    <span className="sidebar-label">Billing (POS)</span>
                </NavLink>

                <NavLink
                    to="/bills"
                    title="Bills History"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiFileText /></span>
                    <span className="sidebar-label">Bills History</span>
                </NavLink>

                <NavLink
                    to="/products"
                    title="Products"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiPackage /></span>
                    <span className="sidebar-label">Products</span>
                </NavLink>

                <NavLink
                    to="/customers"
                    title="Customers"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiUsers /></span>
                    <span className="sidebar-label">Customers</span>
                </NavLink>

                <NavLink
                    to="/inventory"
                    title="Inventory"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiClipboard /></span>
                    <span className="sidebar-label">Inventory</span>
                </NavLink>

                <NavLink
                    to="/payments"
                    title="Payments"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiCreditCard /></span>
                    <span className="sidebar-label">Payments</span>
                </NavLink>

                <NavLink
                    to="/reports"
                    title="Reports"
                    className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                    }
                >
                    <span className="sidebar-icon"><FiBarChart2 /></span>
                    <span className="sidebar-label">Reports</span>
                </NavLink>

                {isAdmin ? (
                    <NavLink
                        to="/shop-settings"
                        title="Shop & Brand Settings"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon"><FiShoppingBag /></span>
                        <span className="sidebar-label">Shop Settings</span>
                    </NavLink>
                ) : (
                    <div
                        className="sidebar-link disabled"
                        title="Shop settings are restricted to Administrators"
                    >
                        <span className="sidebar-icon"><FiLock /></span>
                        <span className="sidebar-label">Shop Settings</span>
                    </div>
                )}

                {isAdmin ? (
                    <NavLink
                        to="/users"
                        title="Staff & Users"
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        <span className="sidebar-icon"><FiSettings /></span>
                        <span className="sidebar-label">Staff &amp; Users</span>
                    </NavLink>
                ) : (
                    <div
                        className="sidebar-link disabled"
                        title="Staff management is restricted to Administrators"
                    >
                        <span className="sidebar-icon"><FiLock /></span>
                        <span className="sidebar-label">Staff &amp; Users</span>
                    </div>
                )}
            </nav>

            <div className="sidebar-footer">
                {!collapsed && (
                    <div className="sidebar-brand-contact">
                        <BrandAttributionFooter variant="light" />
                    </div>
                )}
                <button
                    className="logout-button"
                    onClick={handleLogout}
                    title="Sign Out"
                >
                    <span className="sidebar-icon"><FiLogOut /></span>
                    <span className="sidebar-label">Sign Out</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
