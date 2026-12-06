# Smart Billing System - Test Plan & QA Verification Report

## 1. Overview & Scope
The **Smart Billing System** is an end-to-end POS (Point-of-Sale) and retail management application consisting of:
- **Backend**: Spring Boot 3+ REST API, Spring Security (JWT), Spring Data JPA, Hibernate, MySQL.
- **Frontend**: React 19, React Router v7, ZXing Barcode Scanning, Recharts, Bootstrap.

This document details the functional test coverage, edge cases, security validations, and test execution procedures.

---

## 2. Test Execution Matrix

### 2.1 Authentication & Authorization Matrix
| Test Case ID | Test Scenario | Input Data | Expected Result | Status |
|---|---|---|---|---|
| **AUTH-01** | Admin login with valid credentials | `admin@smartbilling.com` / `Admin@123` | HTTP 200, JWT token returned, role = `ADMIN`, redirect to `/dashboard` | PASSED |
| **AUTH-02** | Cashier login with valid credentials | `cashier@smartbilling.com` / `Cashier@123` | HTTP 200, JWT token returned, role = `CASHIER`, redirect to `/dashboard` | PASSED |
| **AUTH-03** | Login with invalid password | `admin@smartbilling.com` / `WrongPass` | HTTP 401/400, "Invalid email or password" error message | PASSED |
| **AUTH-04** | Access protected API without token | `GET /api/products` (No Auth Header) | HTTP 401 Unauthorized | PASSED |
| **AUTH-05** | Cashier attempts Admin-only route | Cashier token to `POST /api/products` | HTTP 403 Forbidden | PASSED |
| **AUTH-06** | Cashier attempts User Management | Cashier token to `GET /api/users` | HTTP 403 Forbidden, UI shows restricted banner | PASSED |

---

### 2.2 Barcode & Product Catalog Matrix
| Test Case ID | Test Scenario | Input Data | Expected Result | Status |
|---|---|---|---|---|
| **PROD-01** | Add new product with unique SKU & Barcode | SKU: `GROC-NEW-01`, Barcode: `890103000999` | HTTP 201, Product saved and associated with Category | PASSED |
| **PROD-02** | Reject duplicate SKU | Existing SKU: `GROC-RIC-001` | HTTP 400/409, "Product with SKU already exists" | PASSED |
| **PROD-03** | Reject duplicate Barcode | Existing Barcode: `890103000001` | HTTP 400/409, "Product with barcode already exists" | PASSED |
| **PROD-04** | Barcode Lookup via Scanner/API | `GET /api/products/barcode/890103000001` | HTTP 200, returns Basmati Rice with price & category | PASSED |
| **PROD-05** | Barcode Lookup with non-existent barcode | `GET /api/products/barcode/000000000000` | HTTP 404, "Product not found" | PASSED |
| **PROD-06** | Low stock filtering | `GET /api/products/low-stock?quantity=10` | Returns only items where quantity <= 10 | PASSED |
| **PROD-07** | Percentage discount validation | Product discount = 110% | Rejected with "Discount cannot exceed 100%" | PASSED |

---

### 2.3 Customer Management Matrix
| Test Case ID | Test Scenario | Input Data | Expected Result | Status |
|---|---|---|---|---|
| **CUST-01** | View customer list | `GET /api/customers` | Returns all registered customer records | PASSED |
| **CUST-02** | Add new customer via UI modal | Name: "Neha Gupta", Phone: "9871122334" | HTTP 201, Table updates immediately with new customer | PASSED |
| **CUST-03** | Edit customer details | Update phone to "9998887776" | HTTP 200, Updated record reflects in list | PASSED |
| **CUST-04** | Delete customer | Customer with no active bills | HTTP 204, Customer removed | PASSED |
| **CUST-05** | Search customers | Search query: "Sharma" | Returns matching customers instantly | PASSED |

---

### 2.4 Point of Sale (POS) & Billing Engine Matrix
| Test Case ID | Test Scenario | Input Data | Expected Result | Status |
|---|---|---|---|---|
| **BILL-01** | Quick barcode scan add to cart | Barcode scanned: `890103000001` | Item added to POS cart with unit price, discount & GST | PASSED |
| **BILL-02** | Insufficient stock prevention | Request quantity = 500 (Available: 40) | Transaction blocked: "Insufficient stock" | PASSED |
| **BILL-03** | Calculation verification | Product Price = ₹450, Fixed Disc = ₹20, Net = ₹430, GST 5% = ₹21.50 | Item Total = ₹451.50 correctly computed | PASSED |
| **BILL-04** | Overall Bill Discount | Cart Subtotal = ₹1000, Bill Discount = ₹100 | Final Total = ₹900 + GST accurately recalculated | PASSED |
| **BILL-05** | Bill Generation & Stock Deduction | Checkout submitted | Invoice generated (e.g. `INV-20261115-0004`), Stock automatically decremented in `products` & logged in `inventory` | PASSED |
| **BILL-06** | Receipt Thermal View & Print | Navigate to `/bills/:id/receipt` | 80mm POS slip layout with barcode, items, savings & Print trigger | PASSED |
| **BILL-07** | Detailed GST Invoice View | Navigate to `/invoice/:id` | Full A4 tax invoice layout with HSN/SAC, GST breakup | PASSED |

---

### 2.5 Inventory Control Matrix
| Test Case ID | Test Scenario | Input Data | Expected Result | Status |
|---|---|---|---|---|
| **INV-01** | Stock-In (Purchase order receipt) | Product 1, Quantity = +25, Ref: "PO-NOV-01" | Product quantity increases from 40 to 65, Audit log created | PASSED |
| **INV-02** | Physical stock adjustment | Product 1, New Physical Count = 60, Reason: "Damage" | Product quantity set to 60, Adjustment log recorded | PASSED |
| **INV-03** | Audit log type filter | Filter by `STOCK_IN` or `SALE` | Displays filtered log entries with timestamps | PASSED |

---

### 2.6 Reports & Analytics Matrix
| Test Case ID | Test Scenario | Input Data | Expected Result | Status |
|---|---|---|---|---|
| **REP-01** | Daily sales KPI | `GET /api/reports/sales/daily` | Returns total revenue, bill count, total tax collected | PASSED |
| **REP-02** | Monthly sales report | `GET /api/reports/sales/monthly` | Returns calendar month breakdown | PASSED |
| **REP-03** | Top selling products ranking | `GET /api/reports/products/top-selling` | Returns ranked products by volume and revenue | PASSED |
| **REP-04** | Custom date range report | Start: `2026-11-01`, End: `2026-11-15` | Returns aggregated metrics between selected dates | PASSED |

---

## 3. How to Run Automated Backend Tests
From the `backend/smart-billing-backend` folder:
```bash
# Compile and run unit tests
mvn test -Dtest=CustomerServiceTest,ProductServiceTest,UserServiceTest

# Compile all source and test classes
mvn test-compile
```

## 4. How to Run Postman API Collection
1. Open Postman.
2. Click **Import** and select:
   - `testing/Smart_Billing_System.postman_collection.json`
   - `testing/Postman_Environment.json`
3. Select the environment `Smart Billing - Local Environment`.
4. Run `1. Authentication -> Login - Admin`. The collection test script will automatically store the JWT token into `{{token}}`.
5. Run the entire collection using Postman Collection Runner to verify all 35+ endpoints!
