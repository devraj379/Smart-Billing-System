import React, { useEffect, useState } from "react";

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
import AutoRefreshControl from "../components/AutoRefreshControl";
import useAutoRefresh from "../hooks/useAutoRefresh";
import api from "../services/api";

import "../styles/Dashboard.css";


const Dashboard = () => {

    // ==============================
    // Dashboard State
    // ==============================

    const [dashboard, setDashboard] = useState({
        totalProducts: 0,
        totalCustomers: 0,
        totalBills: 0,
        totalSales: 0,
        todaySales: 0,
        lowStockProducts: 0
    });

    const [salesData, setSalesData] = useState([]);
    const [recentBills, setRecentBills] = useState([]);
    const [billsLoading, setBillsLoading] = useState(true);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [lowStockLoading, setLowStockLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    // ==============================
    // Load Dashboard Data
    // ==============================

    useEffect(() => {
        refreshDashboard(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useAutoRefresh(() => {
        refreshDashboard(true);
    });


    // ==============================
    // Fetch Dashboard
    // ==============================

    const fetchDashboard = async (silent = false) => {

        try {

            if (!silent) setLoading(true);

            setError("");

            const response = await api.get("/dashboard");

            setDashboard(response.data);

        } catch (error) {

            console.error(
                "Dashboard API Error:",
                error
            );

            if (error.response?.status === 401) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (error.response?.status === 403) {

                setError(
                    "You don't have permission to access the dashboard."
                );

            } else {

                setError(
                    "Unable to load dashboard data."
                );
            }

        } finally {

            setLoading(false);

        }
    };


    // ==============================
    // Fetch Sales Overview
    // ==============================

    const fetchSalesOverview = async () => {

        try {

            const response =
                await api.get("/dashboard/sales");


            const formattedData =
                response.data.map((item) => ({

                    date:
                        new Date(item.date)
                            .toLocaleDateString(
                                "en-IN",
                                {
                                    weekday: "short"
                                }
                            ),

                    sales:
                        Number(item.sales || 0)

                }));


            setSalesData(formattedData);

        } catch (error) {

            console.error(
                "Sales Overview API Error:",
                error
            );

        }
    };


    const fetchRecentBills = async (silent = false) => {
    try {
        if (!silent) setBillsLoading(true);

        const response = await api.get("/bills");

        const bills = response.data || [];

        const sortedBills = bills
            .sort(
                (a, b) =>
                    new Date(b.billDate) -
                    new Date(a.billDate)
            )
            .slice(0, 5);

        setRecentBills(sortedBills);

    } catch (error) {

        console.error(
            "Recent Bills API Error:",
            error
        );

    } finally {

        setBillsLoading(false);

    }
};

    // ==============================
    // Format Currency
    // ==============================

    const formatCurrency = (value) => {

        return `₹${Number(
            value || 0
        ).toLocaleString("en-IN")}`;

    };

    const getPaymentStatusClass = (status) => {
    if (!status) {
        return "payment-status";
    }

    return `payment-status ${status.toLowerCase()}`;
};

const fetchLowStockProducts = async (silent = false) => {
    try {
        if (!silent) setLowStockLoading(true);

        const response = await api.get(
            "/products/low-stock?quantity=5"
        );

        setLowStockProducts(response.data || []);

    } catch (error) {

        console.error(
            "Low Stock Products API Error:",
            error
        );

    } finally {

        setLowStockLoading(false);

    }
};

const refreshDashboard = async (silent = false) => {

    try {

        if (!silent) setRefreshing(true);

        await Promise.all([
            fetchDashboard(silent),
            fetchSalesOverview(),
            fetchRecentBills(silent),
            fetchLowStockProducts(silent)
        ]);

        setLastUpdated(new Date());

    } catch (error) {

        console.error(
            "Dashboard refresh error:",
            error
        );

    } finally {

        if (!silent) setRefreshing(false);

    }
};


    // ==============================
    // UI
    // ==============================

    return (

        <div className="dashboard-container">


            {/* =========================
                Sidebar
            ========================= */}

            <Sidebar />


            <div className="dashboard-main">


                {/* =========================
                    Navbar
                ========================= */}

                <Navbar />


                <div className="dashboard-content">


                    {/* =========================
                        Header
                    ========================= */}

                    <div className="dashboard-header">

    <div>

        <h1>
            Dashboard
        </h1>

        <p>
            Welcome back! Here's what's happening today.
        </p>

        {lastUpdated && (
            <small className="last-updated">
                Last updated:{" "}
                {lastUpdated.toLocaleTimeString("en-IN")}
            </small>
        )}

    </div>


    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <AutoRefreshControl />

        <button
            className="refresh-button"
            onClick={() => refreshDashboard(false)}
            disabled={refreshing}
        >

            {refreshing ? (
                "Refreshing..."
            ) : (
                "↻ Refresh"
            )}

        </button>
    </div>

</div>


                    {/* =========================
                        Error Message
                    ========================= */}

                    {error && (

                        <div className="dashboard-error">

                            {error}

                        </div>

                    )}


                    {/* =========================
                        Dashboard Cards
                    ========================= */}

                    <div className="dashboard-cards">


                        {/* Total Sales */}

                        <div className="dashboard-card">

                            <div>

                                <p>
                                    Total Sales
                                </p>

                                <h2>

                                    {loading
                                        ? "..."
                                        : formatCurrency(
                                            dashboard.totalSales
                                        )
                                    }

                                </h2>

                            </div>


                            <div className="card-icon">
                                💰
                            </div>

                        </div>

                        {/* Today's Sales */}

                        <div className="dashboard-card">
                                                        
                            <div>
                                                        
                                <p>
                                    Today's Sales
                                </p>
                                                        
                                <h2>
                                                        
                                    {loading
                                        ? "..."
                                        : formatCurrency(
                                            dashboard.todaySales
                                        )
                                    }
                        
                                </h2>
                                
                            </div>
                                
                            <div className="card-icon">
                                📈
                            </div>
                                
                        </div>

                        {/* Total Products */}

                        <div className="dashboard-card">

                            <div>

                                <p>
                                    Total Products
                                </p>

                                <h2>

                                    {loading
                                        ? "..."
                                        : dashboard.totalProducts
                                    }

                                </h2>

                            </div>


                            <div className="card-icon">
                                📦
                            </div>

                        </div>


                        {/* Low Stock */}

                        <div className="dashboard-card">

                            <div>

                                <p>
                                    Low Stock
                                </p>

                                <h2>

                                    {loading
                                        ? "..."
                                        : dashboard.lowStockProducts
                                    }

                                </h2>

                            </div>


                            <div className="card-icon">
                                ⚠️
                            </div>

                        </div>


                        {/* Total Customers */}

                        <div className="dashboard-card">

                            <div>

                                <p>
                                    Total Customers
                                </p>

                                <h2>

                                    {loading
                                        ? "..."
                                        : dashboard.totalCustomers
                                    }

                                </h2>

                            </div>


                            <div className="card-icon">
                                👥
                            </div>

                        </div>


                    </div>


                    {/* =========================
                        Dashboard Sections
                    ========================= */}

                    <div className="dashboard-grid">


                        {/* =========================
                            Sales Overview
                        ========================= */}

                        <div className="dashboard-section sales-chart-section">


                            <div className="section-header">

                                <div>

                                    <h3>
                                        Sales Overview
                                    </h3>

                                    <p>
                                        Paid sales for the
                                        last 7 days
                                    </p>

                                </div>

                            </div>


                            <div className="sales-chart">


                                {salesData.length === 0 ? (

                                    <div className="empty-chart">

                                        No sales data available

                                    </div>

                                ) : (

                                    <ResponsiveContainer
                                        width="100%"
                                        height={300}
                                    >

                                        <LineChart
                                            data={salesData}
                                        >

                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                            />


                                            <XAxis
                                                dataKey="date"
                                            />


                                            <YAxis />


                                            <Tooltip
                                                formatter={(value) =>
                                                    formatCurrency(
                                                        value
                                                    )
                                                }
                                            />


                                            <Line
                                                type="monotone"
                                                dataKey="sales"
                                                stroke="#0284c7"
                                                strokeWidth={3}
                                                dot={{
                                                    r: 5
                                                }}
                                                activeDot={{
                                                    r: 7
                                                }}
                                            />

                                        </LineChart>

                                    </ResponsiveContainer>

                                )}

                            </div>

                        </div>


                        {/* =========================
                            Inventory Status
                        ========================= */}

                        <div className="dashboard-section low-stock-section">

    <div className="section-header">

        <div>
            <h3>Low Stock Products</h3>

            <p>
                Garments that need restocking
            </p>
        </div>

    </div>


    {lowStockLoading ? (

        <div className="empty-section">
            Loading inventory...
        </div>

    ) : lowStockProducts.length === 0 ? (

        <div className="empty-section">
            All garments have sufficient stock.
        </div>

    ) : (

        <div className="low-stock-list">

            {lowStockProducts.slice(0, 5).map((product) => (

                <div
                    className="low-stock-item"
                    key={product.id}
                >

                    <div className="product-info">

                        <div className="product-icon">
                            👕
                        </div>

                        <div>

                            <strong>
                                {product.name}
                            </strong>

                            <span>
                                {product.categoryName ||
                                    "Garment"}
                            </span>

                        </div>

                    </div>


                    <div className="stock-info">

                        <strong>
                            {product.quantity}
                        </strong>

                        <span>
                            Reorder:{" "}
                            {product.reorderLevel ?? 5}
                        </span>

                    </div>

                </div>

            ))}

        </div>

    )}

</div>


                    </div>


                    {/* =========================
                        Billing Summary
                    ========================= */}

                    <div className="dashboard-section recent-bills">


                        <h3>
                            Billing Summary
                        </h3>


                        <div className="billing-summary">


                            {/* Total Bills */}

                            {/* Recent Bills */}

<div className="dashboard-section recent-bills">

    <div className="section-header">

        <div>
            <h3>Recent Bills</h3>

            <p>
                Latest billing transactions
            </p>
        </div>

    </div>


    {billsLoading ? (

        <div className="empty-section">
            Loading recent bills...
        </div>

    ) : recentBills.length === 0 ? (

        <div className="empty-section">
            No bills available
        </div>

    ) : (

        <div className="bills-table-container">

            <table className="bills-table">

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

                    {recentBills.map((bill) => (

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
                                    : "-"
                                }
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    )}

</div>


                            {/* Total Sales */}

                            <div>

                                <span>
                                    Total Sales
                                </span>

                                <strong>

                                    {loading
                                        ? "..."
                                        : formatCurrency(
                                            dashboard.totalSales
                                        )
                                    }

                                </strong>

                            </div>


                            {/* Today's Sales */}

                            <div>

                                <span>
                                    Today's Sales
                                </span>

                                <strong>

                                    {loading
                                        ? "..."
                                        : formatCurrency(
                                            dashboard.todaySales
                                        )
                                    }

                                </strong>

                            </div>


                        </div>

                    </div>


                </div>

            </div>

        </div>

    );
};


export default Dashboard;