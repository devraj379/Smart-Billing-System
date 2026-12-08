import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FiMail,
    FiLock,
    FiEye,
    FiEyeOff,
    FiArrowRight,
    FiAlertCircle,
    FiCheckCircle,
    FiMoon,
    FiSun
} from "react-icons/fi";
import api from "../services/api";
import { useTheme } from "../context/ThemeContext";
import QenzioBrand from "../components/QenzioBrand";
import BrandAttributionFooter from "../components/BrandAttributionFooter";
import "../styles/Login.css";

function Login() {
    const navigate = useNavigate();
    const { isDark, toggleTheme } = useTheme();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email: email.trim(),
                password,
            });

            const data = response.data;

            localStorage.setItem("token", data.token);
            localStorage.setItem("userId", data.userId);
            localStorage.setItem("userName", data.name);
            localStorage.setItem("userEmail", data.email);
            localStorage.setItem("userRole", data.role);

            navigate("/dashboard", { replace: true });
        } catch (err) {
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Login failed. Please check your email and password.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <button
                type="button"
                className="login-theme-toggle"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-pressed={isDark}
                data-testid="theme-toggle-btn"
            >
                {isDark ? <FiSun size={14} /> : <FiMoon size={14} />}
                <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
            </button>

            <div className="login-card-shell">
                {/* Left Sea-Blue Brand Showcase */}
                <div className="login-brand-panel">
                    <div className="login-brand-top">
                        <div style={{ marginBottom: "22px" }}>
                            <QenzioBrand variant="light" size="lg" />
                        </div>
                        <h1 className="login-brand-title">Smart Billing System</h1>
                        <p className="login-brand-subtitle">
                            Fast POS checkout, GST-ready invoicing, and real-time inventory control in one unified workspace.
                        </p>
                    </div>

                    <div className="login-highlights">
                        <div className="login-highlight-item">
                            <FiCheckCircle className="login-highlight-icon" />
                            <span>Barcode &amp; Camera POS Billing</span>
                        </div>
                        <div className="login-highlight-item">
                            <FiCheckCircle className="login-highlight-icon" />
                            <span>Thermal Receipts &amp; A4 Tax Invoices</span>
                        </div>
                        <div className="login-highlight-item">
                            <FiCheckCircle className="login-highlight-icon" />
                            <span>Live Stock Alerts &amp; Sales Analytics</span>
                        </div>
                    </div>

                    <div className="login-brand-footer">
                        <div>Secure JWT Role-Based Access • Admin &amp; Cashier Console</div>
                        <div style={{ marginTop: "6px" }}>
                            <BrandAttributionFooter variant="light" />
                        </div>
                    </div>
                </div>

                {/* Right White Sign-In Form */}
                <div className="login-form-panel">
                    <div className="login-form-header">
                        <span className="login-pill">POS Portal</span>
                        <h2>Welcome back</h2>
                        <p>Sign in with your account credentials to continue</p>
                    </div>

                    {error && (
                        <div className="login-error-alert" role="alert">
                            <FiAlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="login-field-group">
                            <label htmlFor="login-email">Email Address</label>
                            <div className="login-input-box">
                                <FiMail className="login-input-icon" />
                                <input
                                    id="login-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@smartbilling.com"
                                    autoComplete="email"
                                    required
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="login-field-group">
                            <label htmlFor="login-password">Password</label>
                            <div className="login-input-box">
                                <FiLock className="login-input-icon" />
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="login-password-toggle"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    title={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="login-submit-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="login-spinner" />
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign In</span>
                                    <FiArrowRight />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="login-form-note">
                        Protected session • Smart Billing System
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
