import React from "react";
import { useNavigate } from "react-router-dom";
import QenzioBrand from "./QenzioBrand";

function Navbar() {
    const navigate = useNavigate();

    const userName = localStorage.getItem("userName");
    const userRole = localStorage.getItem("userRole");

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
                    size="md"
                    onClick={() => navigate("/dashboard")}
                />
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
