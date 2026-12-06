import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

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

function App() {

    const token =
        localStorage.getItem("token");


    return (

        <BrowserRouter>

            <Routes>


                {/* ====================================
                    Public Route
                ==================================== */}

                <Route
                    path="/login"
                    element={
                        token
                            ? (
                                <Navigate
                                    to="/dashboard"
                                    replace
                                />
                            )
                            : (
                                <Login />
                            )
                    }
                />


                {/* ====================================
                    Protected Routes
                ==================================== */}

                <Route
                    element={<ProtectedRoute />}
                >

                    {/* Dashboard */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />


                    {/* Products */}

                    <Route
                        path="/products"
                        element={<Products />}
                    />

                    <Route
                        path="/products/add"
                        element={<AddProduct />}
                    />

                    <Route
                        path="/products/edit/:id"
                        element={<EditProduct />}
                    />


                    {/* Billing */}

                    <Route
                        path="/billing"
                        element={<Billing />}
                    />


                    {/* Bills History */}

                    <Route
                        path="/bills"
                        element={<Bills />}
                    />


                    {/* Thermal Bill / Receipt */}

                    <Route
                        path="/bills/:id/receipt"
                        element={<BillReceipt />}
                    />


                    {/* Detailed Invoice */}

                    <Route
                        path="/invoice/:id"
                        element={<Invoice />}
                    />


                    {/* Payments */}

                    <Route
                        path="/payments"
                        element={<Payments />}
                    />

                     <Route
                        path="/reports"
                        element={<Reports />}
                    />

                    <Route
                        path="/inventory"
                        element={<Inventory />}
                    />

                    {/* Customers */}
                    <Route
                        path="/customers"
                        element={<Customers />}
                    />

                    {/* Users / Staff */}
                    <Route
                        path="/users"
                        element={<Users />}
                    />

                </Route>


                {/* ====================================
                    Default Route
                ==================================== */}

                <Route
                    path="/"
                    element={
                        <Navigate
                            to={
                                token
                                    ? "/dashboard"
                                    : "/login"
                            }
                            replace
                        />
                    }
                />


                {/* ====================================
                    Unknown Route
                ==================================== */}

                <Route
                    path="*"
                    element={
                        <Navigate
                            to={
                                token
                                    ? "/dashboard"
                                    : "/login"
                            }
                            replace
                        />
                    }
                />

            </Routes>

        </BrowserRouter>

    );
}

export default App;