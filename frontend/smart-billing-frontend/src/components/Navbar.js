import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import QenzioBrand from "./QenzioBrand";

function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();

    const userName = localStorage.getItem("userName");
    const userRole = localStorage.getItem("userRole");

    const getPageTitle = (pathname) => {
        if (pathname === "/dashboard") return "📊 Dashboard Overview";
        if (pathname === "/products") return "📦 Product Catalog";
        if (pathname === "/products/add") return "➕ Add New Product";
        if (pathname.startsWith("/products/edit")) return "✏️ Edit Product";
        if (pathname === "/customers") return "👥 Customer Management";
        if (pathname === "/inventory") return "📋 Inventory & Stock Audit";
        if (pathname === "/billing") return "🧾 Point of Sale (POS) Billing";
        if (pathname === "/bills") return "📄 Invoices & Sales History";
        if (pathname.includes("/receipt")) return "🖨️ Thermal Receipt";
        if (pathname.startsWith("/invoice")) return "📑 Tax Invoice";
        if (pathname === "/payments") return "💳 Payment Settlements";
        if (pathname === "/reports") return "📈 Analytics & Reports";
        if (pathname === "/users") return "⚙️ Staff & User Management";
        return "Smart Billing Management";
    };

    const handleLogout = () => {
        localStorage.clear();
        document.body.classList.remove("sidebar-collapsed");
        navigate("/login", { replace: true });
    };

    const todayDate = new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    return (
        <div className="navbar">
            <div className="navbar-left">
                <QenzioBrand
                    variant="dark"
                    size="sm"
                    onClick={() => navigate("/dashboard")}
                />
                <span className="navbar-brand-divider" aria-hidden="true" />
                <h3>{getPageTitle(location.pathname)}</h3>
            </div>

            <div className="navbar-right">
                <div className="navbar-date-badge">
                    <span>📅</span> {todayDate}
                </div>

                <div className="user-info">
                    <div
                        className="user-avatar"
                        style={{
                            background:
                                userRole === "ADMIN"
                                    ? "linear-gradient(135deg, #0284c7 0%, #075985 100%)"
                                    : "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)"
                        }}
                    >
                        {userName ? userName.charAt(0).toUpperCase() : "U"}
                    </div>

                    <div className="user-details">
                        <strong>{userName || "User"}</strong>
                        <span className="user-role-status">
                            <span className="user-status-dot" />
                            {userRole || "User"}
                        </span>
                    </div>

                    <button
                        onClick={handleLogout}
                        title="Logout"
                        className="navbar-logout-btn"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Navbar;
