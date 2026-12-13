import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FiCalendar,
    FiChevronRight,
    FiPlus,
    FiRefreshCw,
    FiPackage,
    FiFileText,
    FiClipboard,
    FiBarChart2,
    FiAlertTriangle
} from "react-icons/fi";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

import "../styles/Dashboard.css";

const Dashboard = () => {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState({
        totalProducts: 0,
        totalCustomers: 0,
        totalBills: 0,
        totalSales: 0,
        todaySales: 0,
        lowStockProducts: 0
    });

    const [salesData, setSalesData] = useState([]);
    const [allBills, setAllBills] = useState([]);
    const [billsLoading, setBillsLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [lowStockLoading, setLowStockLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const { isDark } = useTheme();

    useEffect(() => {
        refreshDashboard();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/dashboard");
            setDashboard(response.data);
        } catch (err) {
            console.error("Dashboard API Error:", err);
            if (err.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("You don't have permission to access the dashboard.");
            } else {
                setError("Unable to load dashboard data.");
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchSalesOverview = async () => {
        try {
            const response = await api.get("/dashboard/sales");
            const formattedData = response.data.map((item) => ({
                date: new Date(item.date).toLocaleDateString("en-IN", {
                    weekday: "short"
                }),
                sales: Number(item.sales || 0)
            }));
            setSalesData(formattedData);
        } catch (err) {
            console.error("Sales Overview API Error:", err);
        }
    };

    const fetchRecentBills = async () => {
        try {
            setBillsLoading(true);
            const response = await api.get("/bills");
            const bills = response.data || [];
            const sortedBills = [...bills].sort(
                (a, b) => new Date(b.billDate) - new Date(a.billDate)
            );
            setAllBills(sortedBills);
        } catch (err) {
            console.error("Recent Bills API Error:", err);
        } finally {
            setBillsLoading(false);
        }
    };

    const fetchLowStockProducts = async () => {
        try {
            setLowStockLoading(true);
            const response = await api.get("/products/low-stock?quantity=5");
            setLowStockProducts(response.data || []);
        } catch (err) {
            console.error("Low Stock Products API Error:", err);
        } finally {
            setLowStockLoading(false);
        }
    };

    const refreshDashboard = async () => {
        try {
            setRefreshing(true);
            await Promise.all([
                fetchDashboard(),
                fetchSalesOverview(),
                fetchRecentBills(),
                fetchLowStockProducts()
            ]);
            setLastUpdated(new Date());
        } catch (err) {
            console.error("Dashboard refresh error:", err);
        } finally {
            setRefreshing(false);
        }
    };

    const formatCurrency = (value) =>
        `₹${Number(value || 0).toLocaleString("en-IN")}`;

    const getPaymentStatusClass = (status) => {
        if (!status) return "payment-status";
        return `payment-status ${status.toLowerCase()}`;
    };

    const displayedBills = allBills.slice(0, 6);

    const overviewDateText = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    return (
        <div className="dashboard-container">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <div className="dashboard-content">
                    {error && <div className="dashboard-error">{error}</div>}

                    <div className="workspace-main-column">
                        <div className="overview-header-row">
                            <div>
                                <span className="overview-eyebrow">
                                    Today&apos;s Overview
                                </span>
                                <div className="overview-date-title">
                                    <h1>{overviewDateText}</h1>
                                    <FiCalendar color="#0284c7" size={18} />
                                </div>
                                {lastUpdated && (
                                    <small className="last-updated">
                                        Last updated:{" "}
                                        {lastUpdated.toLocaleTimeString("en-IN")}
                                    </small>
                                )}
                            </div>

                            <div className="overview-header-actions">
                                <span className="bills-count-pill">
                                    {dashboard.totalBills || 0} Total Bills
                                </span>
                                <button
                                    type="button"
                                    className="refresh-button"
                                    onClick={refreshDashboard}
                                    disabled={refreshing}
                                >
                                    <FiRefreshCw size={14} />
                                    <span>
                                        {refreshing ? "Refreshing..." : "Refresh"}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    className="primary-cta-button compact"
                                    onClick={() => navigate("/billing")}
                                >
                                    <FiPlus size={17} />
                                    <span>New Bill (POS)</span>
                                </button>
                            </div>
                        </div>

                        <div className="quick-links-card quick-links-horizontal">
                            <h4>Quick Actions</h4>
                            <div className="quick-links-list horizontal">
                                <button
                                    type="button"
                                    className="quick-link-btn"
                                    onClick={() => navigate("/products/add")}
                                >
                                    <span><FiPackage /> Add Product</span>
                                    <FiChevronRight />
                                </button>
                                <button
                                    type="button"
                                    className="quick-link-btn"
                                    onClick={() => navigate("/inventory")}
                                >
                                    <span><FiClipboard /> Inventory Audit</span>
                                    <FiChevronRight />
                                </button>
                                <button
                                    type="button"
                                    className="quick-link-btn"
                                    onClick={() => navigate("/reports")}
                                >
                                    <span><FiBarChart2 /> Sales Reports</span>
                                    <FiChevronRight />
                                </button>
                            </div>
                        </div>

                            {/* KPI Cards */}
                            <div className="dashboard-cards">
                                <div className="dashboard-card highlighted">
                                    <span className="stat-label-with-dot">
                                        <span className="stat-dot" />
                                        Today's Sales
                                    </span>
                                    <h2>
                                        {loading
                                            ? "..."
                                            : formatCurrency(dashboard.todaySales)}
                                    </h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-label-with-dot">
                                        <span className="stat-dot green" />
                                        Total Sales
                                    </span>
                                    <h2>
                                        {loading
                                            ? "..."
                                            : formatCurrency(dashboard.totalSales)}
                                    </h2>
                                </div>

                                <div
                                    className="dashboard-card"
                                    style={{ cursor: "pointer" }}
                                    onClick={() => navigate("/bills")}
                                    title="View Bills & Pending Udhar"
                                >
                                    <span className="stat-label-with-dot">
                                        <span className="stat-dot amber" />
                                        Udhar Due
                                    </span>
                                    <h2>
                                        {loading
                                            ? "..."
                                            : formatCurrency(dashboard.totalUdharDue)}
                                    </h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-label-with-dot">
                                        <span className="stat-dot deep" />
                                        Products
                                    </span>
                                    <h2>
                                        {loading ? "..." : dashboard.totalProducts}
                                    </h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-label-with-dot">
                                        <span className="stat-dot amber" />
                                        Low Stock
                                    </span>
                                    <h2>
                                        {loading ? "..." : dashboard.lowStockProducts}
                                    </h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-label-with-dot">
                                        <span className="stat-dot teal" />
                                        Customers
                                    </span>
                                    <h2>
                                        {loading ? "..." : dashboard.totalCustomers}
                                    </h2>
                                </div>
                            </div>

                            {/* Recent Bills */}
                            <div className="dashboard-section">
                                <div className="section-header">
                                    <div>
                                        <h3>Recent Bills</h3>
                                        <p>Latest billing transactions</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="section-link-btn"
                                        onClick={() => navigate("/bills")}
                                    >
                                        View All
                                    </button>
                                </div>

                                {billsLoading ? (
                                    <div className="empty-section">
                                        Loading recent bills...
                                    </div>
                                ) : displayedBills.length === 0 ? (
                                    <div className="empty-section">
                                        <FiFileText size={28} color="#38bdf8" />
                                        <span>No bills available yet.</span>
                                        <button
                                            type="button"
                                            className="empty-state-cta"
                                            onClick={() => navigate("/billing")}
                                        >
                                            + Create Bill
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bills-table-container">
                                        <table className="dashboard-bills-table">
                                            <thead>
                                                <tr>
                                                    <th>Invoice</th>
                                                    <th>Customer</th>
                                                    <th>Amount</th>
                                                    <th>Status</th>
                                                    <th>Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {displayedBills.map((bill) => (
                                                    <tr key={bill.billId}>
                                                        <td>
                                                            <strong>
                                                                {bill.invoiceNumber}
                                                            </strong>
                                                        </td>
                                                        <td>
                                                            {bill.customerName ||
                                                                "Walk-in Customer"}
                                                        </td>
                                                        <td>
                                                            {formatCurrency(
                                                                bill.totalAmount
                                                            )}
                                                        </td>
                                                        <td>
                                                            <span
                                                                className={getPaymentStatusClass(
                                                                    bill.paymentStatus
                                                                )}
                                                            >
                                                                {bill.paymentStatus ||
                                                                    "UNKNOWN"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {bill.billDate
                                                                ? new Date(
                                                                      bill.billDate
                                                                  ).toLocaleDateString(
                                                                      "en-IN"
                                                                  )
                                                                : "-"}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            {/* Sales Chart + Low Stock */}
                            <div className="dashboard-grid">
                                <div className="dashboard-section">
                                    <div className="section-header">
                                        <div>
                                            <h3>Sales Overview</h3>
                                            <p>Paid sales for the last 7 days</p>
                                        </div>
                                    </div>

                                    <div className="sales-chart">
                                        {salesData.length === 0 ? (
                                            <div className="empty-chart">
                                                <FiBarChart2
                                                    size={26}
                                                    color="#38bdf8"
                                                />
                                                <span>No sales data available</span>
                                            </div>
                                        ) : (
                                            <ResponsiveContainer
                                                width="100%"
                                                height={270}
                                            >
                                                <LineChart data={salesData}>
                                                    <CartesianGrid
                                                        strokeDasharray="3 3"
                                                        stroke={isDark ? "#1e3a5f" : "#e0f2fe"}
                                                    />
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fill: isDark ? "#94a3b8" : "#475569", fontSize: 12 }}
                                                        stroke={isDark ? "#334155" : "#cbd5e1"}
                                                    />
                                                    <YAxis
                                                        tick={{ fill: isDark ? "#94a3b8" : "#475569", fontSize: 12 }}
                                                        stroke={isDark ? "#334155" : "#cbd5e1"}
                                                    />
                                                    <Tooltip
                                                        formatter={(value) =>
                                                            formatCurrency(value)
                                                        }
                                                        contentStyle={
                                                            isDark
                                                                ? {
                                                                      backgroundColor: "#0f172a",
                                                                      borderColor: "#1e3a5f",
                                                                      color: "#f1f5f9",
                                                                      borderRadius: "10px"
                                                                  }
                                                                : undefined
                                                        }
                                                    />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="sales"
                                                        stroke={isDark ? "#38bdf8" : "#0284c7"}
                                                        strokeWidth={3}
                                                        dot={{ r: 4 }}
                                                        activeDot={{ r: 6 }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        )}
                                    </div>
                                </div>

                                <div className="dashboard-section">
                                    <div className="section-header">
                                        <div>
                                            <h3>Low Stock Alerts</h3>
                                            <p>Items that need restocking</p>
                                        </div>
                                    </div>

                                    {lowStockLoading ? (
                                        <div className="empty-section">
                                            Loading inventory...
                                        </div>
                                    ) : lowStockProducts.length === 0 ? (
                                        <div className="empty-section">
                                            All products have sufficient stock.
                                        </div>
                                    ) : (
                                        <div className="low-stock-list">
                                            {lowStockProducts
                                                .slice(0, 5)
                                                .map((product) => (
                                                    <div
                                                        className="low-stock-item"
                                                        key={product.id}
                                                    >
                                                        <div className="product-info">
                                                            <div className="product-icon">
                                                                <FiAlertTriangle />
                                                            </div>
                                                            <div>
                                                                <strong>
                                                                    {product.name}
                                                                </strong>
                                                                <span>
                                                                    {product.categoryName ||
                                                                        "Product"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="stock-info">
                                                            <strong>
                                                                {product.quantity}
                                                            </strong>
                                                            <span>
                                                                Reorder:{" "}
                                                                {product.reorderLevel ??
                                                                    5}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
