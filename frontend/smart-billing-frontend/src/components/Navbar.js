import React from "react";
import { useNavigate } from "react-router-dom";
import { FiCalendar, FiShield, FiBriefcase } from "react-icons/fi";
import QenzioBrand from "./QenzioBrand";

function Navbar() {
    const navigate = useNavigate();

    const userName = localStorage.getItem("userName") || "User";
    const userRole = localStorage.getItem("userRole") || "USER";
    const isAdmin = userRole === "ADMIN";

    const getInitials = (name) => {
        const parts = String(name).trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "U";
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    };

    const todayDate = new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    return (
        <header className="navbar">
            <div className="navbar-left">
                <QenzioBrand
                    variant="dark"
                    size="sm"
                    onClick={() => navigate("/dashboard")}
                />
                <span className="navbar-tagline-pill">Smart Billing</span>
            </div>

            <div className="navbar-right">
                <div className="navbar-role-pill">
                    <span className="navbar-role-dot" />
                    {isAdmin ? <FiShield size={13} /> : <FiBriefcase size={13} />}
                    <span>{isAdmin ? "Admin Console" : "Cashier Desk"}</span>
                </div>

                <div className="navbar-date-badge">
                    <FiCalendar size={13} />
                    <span>{todayDate}</span>
                </div>

                <div className="user-info" title={`${userName} (${userRole})`}>
                    <div className="user-avatar">
                        {getInitials(userName)}
                    </div>

                    <div className="user-details">
                        <strong>{userName}</strong>
                        <span className="user-role-status">{userRole}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
