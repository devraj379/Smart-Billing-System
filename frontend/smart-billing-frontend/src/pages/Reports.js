import React, { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AutoRefreshControl from "../components/AutoRefreshControl";
import useAutoRefresh from "../hooks/useAutoRefresh";
import api from "../services/api";

import "../styles/Reports.css";

const Reports = () => {

    const [dailySales, setDailySales] = useState(null);
    const [monthlySales, setMonthlySales] = useState(null);
    const [topProducts, setTopProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [customReport, setCustomReport] = useState(null);
    const [customLoading, setCustomLoading] = useState(false);


    // ==========================================
    // Load Reports
    // ==========================================

    useEffect(() => {

        loadReports(false);

    }, []);

    useAutoRefresh(() => {
        loadReports(true);
    });


    const generateCustomReport = async () => {

        if (!startDate || !endDate) {
            setError("Please select both start and end dates.");
            return;
        }

        if (endDate < startDate) {
            setError("End date cannot be before start date.");
            return;
        }

        try {

            setCustomLoading(true);
            setError("");

            const response = await api.get(
                `/reports/sales/range?startDate=${startDate}&endDate=${endDate}`
            );

            setCustomReport(response.data);

        } catch (error) {

            console.error(
                "Custom Report API Error:",
                error
            );

            setError(
                "Unable to generate custom sales report."
            );

        } finally {

            setCustomLoading(false);

        }
    };

    const loadReports = async (silent = false) => {

        try {

            if (!silent) setLoading(true);
            setError("");

            const [
                dailyResponse,
                monthlyResponse,
                topProductsResponse
            ] = await Promise.all([
                api.get("/reports/sales/daily"),
                api.get("/reports/sales/monthly"),
                api.get("/reports/products/top-selling")
            ]);

            setDailySales(
                dailyResponse.data
            );

            setMonthlySales(
                monthlyResponse.data
            );

            setTopProducts(
                topProductsResponse.data || []
            );

        } catch (error) {

            console.error(
                "Reports API Error:",
                error
            );

            if (
                error.response?.status === 401
            ) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (
                error.response?.status === 403
            ) {

                setError(
                    "You don't have permission to view reports."
                );

            } else {

                setError(
                    "Unable to load reports."
                );

            }

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // Currency
    // ==========================================

    const money = (value) => {

        return Number(
            value || 0
        ).toLocaleString(
            "en-IN",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

    };


    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="dashboard-container">

            <Sidebar />

            <div className="dashboard-main">

                <Navbar />

                <div className="reports-content">


                    {/* ==================================
                        Header
                    ================================== */}

                    <div className="reports-header">

                        <div>

                            <h1>
                                Reports
                            </h1>

                            <p>
                                View sales and product
                                performance
                            </p>

                        </div>


                        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                            <AutoRefreshControl />

                            <button
                                className="reports-refresh-button"
                                onClick={() => loadReports(false)}
                                disabled={loading}
                            >
                                {loading
                                    ? "Refreshing..."
                                    : "↻ Refresh"
                                }
                            </button>
                        </div>

                    </div>


                    {/* ==================================
                        Error
                    ================================== */}

                    {error && (

                        <div className="reports-error">

                            {error}

                        </div>

                    )}


                    {/* ==================================
                        Sales Summary
                    ================================== */}

                    <div className="reports-section">

                        <div className="reports-section-header">

                            <div>

                                <h2>
                                    Sales Summary
                                </h2>

                                <p>
                                    Current sales performance
                                </p>

                            </div>

                        </div>
                        
                        <div className="reports-section">

                            <div className="reports-section-header">
                                            
                                <div>
                                            
                                    <h2>
                                        Custom Sales Report
                                    </h2>
                                            
                                    <p>
                                        Select a date range to view sales
                                    </p>
                                            
                                </div>
                                            
                            </div>
                                            
                                            
                            <div className="custom-report-filters">
                                            
                                <div>
                                            
                                    <label>
                                        From Date
                                    </label>
                                            
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) =>
                                            setStartDate(e.target.value)
                                        }
                                    />
                        
                                </div>
                                    
                                    
                                <div>
                                    
                                    <label>
                                        To Date
                                    </label>
                                    
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) =>
                                            setEndDate(e.target.value)
                                        }
                                    />
                        
                                </div>
                                    
                                    
                                <button
                                    type="button"
                                    onClick={generateCustomReport}
                                    disabled={customLoading}
                                >
                                    {customLoading
                                        ? "Generating..."
                                        : "Generate Report"
                                    }
                                </button>
                                
                            </div>
                                
                                
                            {customReport && (
                            
                                <div className="custom-report-result">
                                
                                    <div className="report-card">
                            
                                        <span>
                                            Sales
                                        </span>
                            
                                        <strong>
                                            ₹
                                            {money(
                                                customReport.totalSales
                                            )}
                                        </strong>
                                        
                                    </div>
                                        
                                        
                                    <div className="report-card">
                                        
                                        <span>
                                            Bills
                                        </span>
                                        
                                        <strong>
                                            {
                                                customReport.totalBills
                                            }
                                        </strong>
                                        
                                    </div>
                                        
                                </div>
                        
                            )}
                        
                        </div>

                        <div className="report-cards">


                            {/* Today's Sales */}

                            <div className="report-card">

                                <span>
                                    Today's Sales
                                </span>

                                <strong>

                                    ₹
                                    {loading
                                        ? "..."
                                        : money(
                                            dailySales?.totalSales
                                        )
                                    }

                                </strong>

                                <small>

                                    {loading
                                        ? "..."
                                        : `${dailySales?.totalBills || 0} bill(s)`
                                    }

                                </small>

                            </div>


                            {/* Monthly Sales */}

                            <div className="report-card">

                                <span>
                                    This Month's Sales
                                </span>

                                <strong>

                                    ₹
                                    {loading
                                        ? "..."
                                        : money(
                                            monthlySales?.totalSales
                                        )
                                    }

                                </strong>

                                <small>

                                    {loading
                                        ? "..."
                                        : `${monthlySales?.totalBills || 0} bill(s)`
                                    }

                                </small>

                            </div>


                            {/* Today's Bills */}

                            <div className="report-card">

                                <span>
                                    Today's Bills
                                </span>

                                <strong>

                                    {loading
                                        ? "..."
                                        : (
                                            dailySales?.totalBills ||
                                            0
                                        )
                                    }

                                </strong>

                                <small>
                                    Paid bills today
                                </small>

                            </div>


                            {/* Monthly Bills */}

                            <div className="report-card">

                                <span>
                                    Monthly Bills
                                </span>

                                <strong>

                                    {loading
                                        ? "..."
                                        : (
                                            monthlySales?.totalBills ||
                                            0
                                        )
                                    }

                                </strong>

                                <small>
                                    Paid bills this month
                                </small>

                            </div>

                        </div>

                    </div>


                    {/* ==================================
                        Top Selling Products
                    ================================== */}

                    <div className="reports-section">

                        <div className="reports-section-header">

                            <div>

                                <h2>
                                    Top Selling Products
                                </h2>

                                <p>
                                    Garments with the highest
                                    sales quantity
                                </p>

                            </div>

                        </div>


                        {loading ? (

                            <div className="reports-empty">
                                Loading product report...
                            </div>

                        ) : topProducts.length === 0 ? (

                            <div className="reports-empty">

                                <h3>
                                    No product sales found
                                </h3>

                                <p>
                                    Product sales will appear
                                    here after bills are created.
                                </p>

                            </div>

                        ) : (

                            <div className="top-products-table-wrapper">

                                <table className="top-products-table">

                                    <thead>

                                        <tr>

                                            <th>
                                                Rank
                                            </th>

                                            <th>
                                                Product
                                            </th>

                                            <th>
                                                Quantity Sold
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {topProducts.map(
                                            (product, index) => (

                                                <tr
                                                    key={
                                                        product.productId
                                                    }
                                                >

                                                    <td>

                                                        <span className="product-rank">

                                                            {index + 1}

                                                        </span>

                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                product.productName
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                product.totalQuantitySold
                                                            }
                                                        </strong>

                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>


                </div>

            </div>

        </div>
    );

};

export default Reports;