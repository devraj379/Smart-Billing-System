import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";

import Billing from "./pages/Billing";
import Invoice from "./pages/Invoice";
import BillReceipt from "./pages/BillReceipt";
import Bills from "./pages/Bills";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Users from "./pages/Users";
import ShopSettings from "./pages/ShopSettings";

/**
 * Evaluates auth token dynamically on each navigation so logging in/out
 * or using browser Back/Forward never hits a stale token closure.
 */
function PublicOnlyRoute({ children }) {
    const token = localStorage.getItem("token");

    if (token) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

function RootRedirect() {
    const token = localStorage.getItem("token");
    return <Navigate to={token ? "/dashboard" : "/login"} replace />;
}

function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
            <Routes>
                {/* Public Route */}
                <Route
                    path="/login"
                    element={
                        <PublicOnlyRoute>
                            <Login />
                        </PublicOnlyRoute>
                    }
                />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />

                    <Route path="/products" element={<Products />} />
                    <Route path="/products/add" element={<AddProduct />} />
                    <Route path="/products/edit/:id" element={<EditProduct />} />

                    <Route path="/billing" element={<Billing />} />
                    <Route path="/bills" element={<Bills />} />
                    <Route path="/bills/:id/receipt" element={<BillReceipt />} />
                    <Route path="/invoice/:id" element={<Invoice />} />

                    <Route path="/payments" element={<Payments />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/customers" element={<Customers />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/shop-settings" element={<ShopSettings />} />
                </Route>

                {/* Default & Fallback Routes */}
                <Route path="/" element={<RootRedirect />} />
                <Route path="*" element={<RootRedirect />} />
            </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
