import React, {
    useEffect,
    useMemo,
    useState
} from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

import "../styles/Payments.css";


const Payments = () => {

    const [payments, setPayments] = useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // ==============================
    // Filters
    // ==============================

    const [search, setSearch] =
        useState("");

    const [methodFilter, setMethodFilter] =
        useState("ALL");

    const [fromDate, setFromDate] =
        useState("");

    const [toDate, setToDate] =
        useState("");


    // ==============================
    // Load Payments
    // ==============================

    useEffect(() => {

        loadPayments();

    }, []);


    const loadPayments = async () => {

        try {

            setLoading(true);
            setError("");

            const response =
                await api.get("/payments");

            setPayments(
                response.data || []
            );

        } catch (error) {

            console.error(
                "Payments API Error:",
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
                    "You don't have permission to view payments."
                );

            } else {

                setError(
                    "Unable to load payments."
                );

            }

        } finally {

            setLoading(false);

        }

    };


    // ==============================
    // Currency
    // ==============================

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


    // ==============================
    // Date Helpers
    // ==============================

    const getPaymentDate = (payment) => {

        if (!payment.paymentDate) {
            return null;
        }

        const date =
            new Date(
                payment.paymentDate
            );

        return Number.isNaN(
            date.getTime()
        )
            ? null
            : date;

    };


    const isDateInRange = (
        payment
    ) => {

        const paymentDate =
            getPaymentDate(payment);

        if (!paymentDate) {
            return false;
        }


        // From date

        if (fromDate) {

            const startDate =
                new Date(
                    `${fromDate}T00:00:00`
                );

            if (
                paymentDate <
                startDate
            ) {

                return false;

            }

        }


        // To date

        if (toDate) {

            const endDate =
                new Date(
                    `${toDate}T23:59:59.999`
                );

            if (
                paymentDate >
                endDate
            ) {

                return false;

            }

        }


        return true;

    };


    // ==============================
    // Filter Payments
    // ==============================

    const filteredPayments =
        useMemo(() => {

            const searchText =
                search
                    .trim()
                    .toLowerCase();


            return payments
                .filter(
                    (payment) => {

                        const matchesSearch =
                            !searchText ||
                            payment.invoiceNumber
                                ?.toLowerCase()
                                .includes(
                                    searchText
                                );


                        const matchesMethod =
                            methodFilter ===
                                "ALL" ||
                            payment.paymentMethod ===
                                methodFilter;


                        const matchesDate =
                            isDateInRange(
                                payment
                            );


                        return (
                            matchesSearch &&
                            matchesMethod &&
                            matchesDate
                        );

                    }
                )
                .sort((a, b) => {

                    const dateA =
                        getPaymentDate(a)?.getTime() ||
                        0;
                    const dateB =
                        getPaymentDate(b)?.getTime() ||
                        0;

                    if (dateB !== dateA) {
                        return dateB - dateA;
                    }

                    return (
                        Number(b.paymentId || 0) -
                        Number(a.paymentId || 0)
                    );

                });

        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [
            payments,
            search,
            methodFilter,
            fromDate,
            toDate
        ]);


    // ==============================
    // Overall Collection
    // ==============================

    const totalCollected =
        filteredPayments.reduce(
            (sum, payment) =>
                sum +
                Number(
                    payment.amount || 0
                ),
            0
        );


    const cashTotal =
        filteredPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "CASH"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    const upiTotal =
        filteredPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "UPI"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    const cardTotal =
        filteredPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "CARD"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    const otherTotal =
        filteredPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "OTHER"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    // ==============================
    // Today's Payments
    // ==============================

    const today = new Date();


    const isToday = (
        payment
    ) => {

        const paymentDate =
            getPaymentDate(payment);

        if (!paymentDate) {
            return false;
        }

        return (
            paymentDate.getFullYear() ===
                today.getFullYear() &&
            paymentDate.getMonth() ===
                today.getMonth() &&
            paymentDate.getDate() ===
                today.getDate()
        );

    };


    const todayPayments =
        payments.filter(
            (payment) =>
                isToday(payment)
        );


    const todayTotal =
        todayPayments.reduce(
            (sum, payment) =>
                sum +
                Number(
                    payment.amount || 0
                ),
            0
        );


    const todayCash =
        todayPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "CASH"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    const todayUpi =
        todayPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "UPI"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    const todayCard =
        todayPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "CARD"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    const todayOther =
        todayPayments
            .filter(
                (payment) =>
                    payment.paymentMethod ===
                    "OTHER"
            )
            .reduce(
                (sum, payment) =>
                    sum +
                    Number(
                        payment.amount || 0
                    ),
                0
            );


    // ==============================
    // Status Class
    // ==============================

    const getStatusClass = (
        status
    ) => {

        if (!status) {
            return "payment-status";
        }

        return `payment-status ${
            status.toLowerCase()
        }`;

    };


    // ==============================
    // Reset Filters
    // ==============================

    const resetFilters = () => {

        setSearch("");
        setMethodFilter("ALL");
        setFromDate("");
        setToDate("");

    };


    // ==============================
    // UI
    // ==============================

    return (

        <div className="dashboard-container">

            <Sidebar />


            <div className="dashboard-main">

                <Navbar />


                <div className="payments-content">


                    {/* Header */}

                    <div className="payments-header">

                        <div>

                            <h1>
                                Payments
                            </h1>

                            <p>
                                Track and manage
                                customer payments
                            </p>

                        </div>

                    </div>


                    {/* Error */}

                    {error && (

                        <div
                            className="payments-error"
                        >
                            {error}
                        </div>

                    )}


                    {/* =========================
                        Today's Collection
                    ========================= */}

                    <div className="today-payment-section">

                        <div className="today-payment-header">

                            <div>

                                <h2>
                                    Today's Collection
                                </h2>

                                <p>
                                    Payments received
                                    today
                                </p>

                            </div>

                        </div>


                        <div className="today-payment-cards">

                            <div className="today-payment-card">

                                <span>
                                    Today's Total
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        todayTotal
                                    )}
                                </strong>

                            </div>


                            <div className="today-payment-card">

                                <span>
                                    Cash Today
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        todayCash
                                    )}
                                </strong>

                            </div>


                            <div className="today-payment-card">

                                <span>
                                    UPI Today
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        todayUpi
                                    )}
                                </strong>

                            </div>


                            <div className="today-payment-card">

                                <span>
                                    Card Today
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        todayCard
                                    )}
                                </strong>

                            </div>


                            <div className="today-payment-card">

                                <span>
                                    Other Today
                                </span>

                                <strong>
                                    ₹
                                    {money(
                                        todayOther
                                    )}
                                </strong>

                            </div>

                        </div>

                    </div>


                    {/* =========================
                        Filtered Summary
                    ========================= */}

                    <div className="payments-cards">

                        <div className="payment-card">

                            <span>
                                Filtered Collection
                            </span>

                            <strong>
                                ₹
                                {money(
                                    totalCollected
                                )}
                            </strong>

                        </div>


                        <div className="payment-card">

                            <span>
                                Cash
                            </span>

                            <strong>
                                ₹
                                {money(
                                    cashTotal
                                )}
                            </strong>

                        </div>


                        <div className="payment-card">

                            <span>
                                UPI
                            </span>

                            <strong>
                                ₹
                                {money(
                                    upiTotal
                                )}
                            </strong>

                        </div>


                        <div className="payment-card">

                            <span>
                                Card
                            </span>

                            <strong>
                                ₹
                                {money(
                                    cardTotal
                                )}
                            </strong>

                        </div>


                        <div className="payment-card">

                            <span>
                                Other
                            </span>

                            <strong>
                                ₹
                                {money(
                                    otherTotal
                                )}
                            </strong>

                        </div>

                    </div>


                    {/* =========================
                        Filters
                    ========================= */}

                    <div className="payments-filters">

                        <input
                            type="text"
                            placeholder="Search invoice number..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                        />


                        <select
                            value={
                                methodFilter
                            }
                            onChange={(e) =>
                                setMethodFilter(
                                    e.target.value
                                )
                            }
                        >

                            <option value="ALL">
                                All Payment Methods
                            </option>

                            <option value="CASH">
                                Cash
                            </option>

                            <option value="UPI">
                                UPI
                            </option>

                            <option value="CARD">
                                Card
                            </option>

                            <option value="OTHER">
                                Other
                            </option>

                        </select>


                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) =>
                                setFromDate(
                                    e.target.value
                                )
                            }
                            title="From date"
                        />


                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) =>
                                setToDate(
                                    e.target.value
                                )
                            }
                            title="To date"
                        />


                        <button
                            type="button"
                            onClick={
                                resetFilters
                            }
                        >
                            Reset
                        </button>

                    </div>


                    {/* =========================
                        Payment Table
                    ========================= */}

                    {loading ? (

                        <div className="payments-empty">
                            Loading payments...
                        </div>

                    ) : filteredPayments.length === 0 ? (

                        <div className="payments-empty">

                            <h3>
                                No payments found
                            </h3>

                            <p>
                                Try changing your
                                search or filters.
                            </p>

                        </div>

                    ) : (

                        <div className="payments-table-card">

                            <div className="payments-table-wrapper">

                                <table className="payments-table">

                                    <thead>

                                        <tr>

                                            <th>
                                                Payment ID
                                            </th>

                                            <th>
                                                Invoice
                                            </th>

                                            <th>
                                                Payment Method
                                            </th>

                                            <th>
                                                Amount
                                            </th>

                                            <th>
                                                Payment Date
                                            </th>

                                            <th>
                                                Status
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {filteredPayments.map(
                                            (payment) => (

                                                <tr
                                                    key={
                                                        payment.paymentId
                                                    }
                                                >

                                                    <td>
                                                        #
                                                        {
                                                            payment.paymentId
                                                        }
                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                payment.invoiceNumber ||
                                                                "-"
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>
                                                        {
                                                            payment.paymentMethod ||
                                                            "-"
                                                        }
                                                    </td>


                                                    <td>

                                                        <strong>
                                                            ₹
                                                            {money(
                                                                payment.amount
                                                            )}
                                                        </strong>

                                                    </td>


                                                    <td>

                                                        {
                                                            payment.paymentDate
                                                                ? new Date(
                                                                    payment.paymentDate
                                                                ).toLocaleString(
                                                                    "en-IN"
                                                                )
                                                                : "-"
                                                        }

                                                    </td>


                                                    <td>

                                                        <span
                                                            className={
                                                                getStatusClass(
                                                                    payment.status
                                                                )
                                                            }
                                                        >
                                                            {
                                                                payment.status ||
                                                                "UNKNOWN"
                                                            }
                                                        </span>

                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
};

export default Payments;