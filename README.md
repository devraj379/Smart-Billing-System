# 🧾 Smart Billing System

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19.x-blue.svg)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-orange.svg)](https://www.mysql.com/)
[![Java](https://img.shields.io/badge/Java-17%20LTS-red.svg)](https://www.oracle.com/java/)
[![JWT](https://img.shields.io/badge/Security-JWT%20Stateless-purple.svg)](https://jwt.io/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A complete, high-performance **Point of Sale (POS), Smart Billing, and Inventory Management System** built with **Spring Boot 3+** on the backend, **React 19** on the frontend, and **MySQL 8.0** as the relational database.

---

## ✨ Features

- **⚡ High-Speed POS Checkout**: Instant product lookup via hardware USB barcode scanner or built-in WebRTC camera scanner (powered by ZXing).
- **📦 Inventory Management**: Real-time stock tracking, stock-in receiving, physical stock adjustment audits, and automated low-stock warnings.
- **🏷️ Product & Category Catalog**: Full product lifecycle management with custom SKU, barcode, unit price, GST tax rates (0%, 5%, 12%, 18%), and percentage/fixed discounts.
- **👥 Customer CRM**: Register and manage customer profiles, phone numbers, emails, addresses, and track order histories.
- **📄 Dual Invoice Formats**:
  - **80mm Thermal Receipt**: Fast POS slip for receipt printers with automatic print dialog.
  - **Full A4 Tax Invoice**: Detailed tax invoice with customer info, HSN/SAC, GST breakup, and discounts.
- **💳 Multi-Method Payments**: Cash, UPI, Debit/Credit Card, and split settlement tracking.
- **📈 Real-Time Reports & Dashboards**:
  - Daily & monthly sales metrics.
  - Top-selling products ranking.
  - 7-day revenue trend charts with Recharts.
  - Custom date range reporting.
- **🛡️ Role-Based Access Control (RBAC)**: Secure stateless JWT authentication with separated `ADMIN` and `CASHIER` privileges.
- **🌱 Zero-Effort Database Seeding**: Automatic database schema creation (`ddl-auto=update`) and default seed data on startup.

---

## 🏗️ Project Architecture

```
Smart-Billing-System/
├── backend/
│   └── smart-billing-backend/       # Spring Boot 3+ REST API (Java 17)
│       ├── pom.xml                  # Maven dependencies & build configuration
│       └── src/
│           ├── main/
│           │   ├── java/.../smartbilling/
│           │   │   ├── config/      # Security, CORS & DataInitializer
│           │   │   ├── controller/  # REST API Controllers (10 controllers)
│           │   │   ├── dto/         # Request & Response DTOs
│           │   │   ├── entity/      # JPA Entities (8 database tables)
│           │   │   ├── repository/  # Spring Data JPA Repositories
│           │   │   ├── security/    # JWT Service & Authentication Filter
│           │   │   └── service/     # Business logic & transaction services
│           │   └── resources/
│           │       └── application.properties # App config & MySQL datasource
│           └── test/                # JUnit 5 & Mockito test suite
│
├── frontend/
│   └── smart-billing-frontend/      # React 19 Single Page Application
│       ├── package.json             # NPM dependencies & scripts
│       └── src/
│           ├── components/          # Sidebar, Navbar, ProtectedRoute
│           ├── pages/               # Dashboard, Products, Add/EditProduct,
│           │                        # Customers, Users, Billing, Bills,
│           │                        # BillReceipt, Invoice, Payments, Reports, Inventory
│           ├── services/            # Axios API client with JWT interceptor
│           └── styles/              # Dedicated component stylesheets
│
├── database/
│   ├── schema.sql                   # Complete MySQL DDL table schema
│   ├── seed_data.sql                # Pre-populated catalog, users, and transactions
│   └── README.md                    # Database import instructions
│
├── documentation/
│   ├── Details.txt                  # Full project specification & architecture manual
│   └── System_Architecture.md       # Mermaid architecture, ERD & POS sequence diagrams
│
└── testing/
    ├── Smart_Billing_System.postman_collection.json # 35+ API test endpoints
    ├── Postman_Environment.json     # Local environment variables
    └── Test_Plan_and_QA_Report.md   # Functional test matrix & QA report
```

---

## 🔑 Existing Login Credentials

| Role | Email | Password | Allowed Capabilities |
|---|---|---|---|
| **Administrator** | `admin@smartbilling.com` | `admin123` | Full access: User management, Product catalog, Inventory adjustments, Categories, Reports |
| **System Admin** | `systemadmin@smartbilling.com` | Configured password | Full administrative access |
| **Cashier** | `cashier@smartbilling.com` | Configured password | Operational access: POS Billing, Product search, Customer management, Receipts, Invoices |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Java 17** LTS or newer installed (`java -version`)
- **Maven 3.8+** installed (`mvn -v`)
- **Node.js 18+** and **npm** (`node -v`)
- **MySQL 8.0+** running on `localhost:3306`

---

### 2. Database Setup
Create the database in MySQL:
```sql
CREATE DATABASE IF NOT EXISTS smart_billing_db;
```
> **Note**: The backend is configured to automatically create tables and seed default users, categories, and products on first startup. Alternatively, you can import [`database/schema.sql`](file:///D:/Smart-Billing-System/database/schema.sql) and [`database/seed_data.sql`](file:///D:/Smart-Billing-System/database/seed_data.sql) directly via MySQL Workbench.

---

### 3. Backend Setup & Run

1. Navigate to the backend directory:
   ```bash
   cd backend/smart-billing-backend
   ```
2. Verify or update `src/main/resources/application.properties` with your local MySQL password:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/smart_billing_db
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```
3. Build and start the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   The backend API will start on **`http://localhost:8080`**.

---

### 4. Frontend Setup & Run

1. Navigate to the frontend directory:
   ```bash
   cd frontend/smart-billing-frontend
   ```
2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm start
   ```
   The application will open automatically at **`http://localhost:3000`**.

---

### 5. Run Everything with Docker (Option 2: Full Stack)

Start **Docker Desktop**, then run from the repository root:
```bash
docker compose up --build -d
```
- **Frontend UI**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080`
- **Containerized MySQL**: `localhost:3307` (uses port `3307` on host to avoid conflicting with an existing local MySQL on `3306`; initialized from [`database/smart_billing_backup.sql`](file:///D:/Smart-Billing-System/database/smart_billing_backup.sql) with persistent `mysql_data` volume)
- **Docker Login Credentials** (from [`smart_billing_backup.sql`](file:///D:/Smart-Billing-System/database/smart_billing_backup.sql)):
  - Admin: `admin@smartbilling.com` / `admin123`
- **Stop containers**: `docker compose down` (add `-v` only if you want to wipe the Docker MySQL volume)

---

## 📡 REST API Reference Summary

### Authentication
- `POST /api/auth/login` - Authenticate user and receive signed JWT token

### Products & Categories
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product details by ID
- `GET /api/products/barcode/:barcode` - Look up product by barcode
- `GET /api/products/search?name={name}` - Search products
- `GET /api/products/low-stock?quantity=5` - Filter low stock items
- `POST /api/products` - Create new product (*Admin*)
- `PUT /api/products/:id` - Update product (*Admin*)
- `DELETE /api/products/:id` - Remove product (*Admin*)
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (*Admin*)

### Customers
- `GET /api/customers` - List all customers
- `GET /api/customers/:id` - Get customer profile
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Point of Sale (POS) Billing
- `POST /api/bills` - Create new bill (checks stock, logs inventory, records payment)
- `GET /api/bills` - List recent bills
- `GET /api/bills/:id` - Get bill details with line items
- `GET /api/bills/invoice/:invoiceNumber` - Look up bill by invoice number

### Inventory Management
- `GET /api/inventory` - View full stock audit history
- `POST /api/inventory/stock-in` - Receive incoming stock (*Admin*)
- `POST /api/inventory/adjustment` - Physical stock count adjustment (*Admin*)

### Dashboard & Analytics
- `GET /api/dashboard` - Real-time KPI summaries (revenue, total bills, low stock)
- `GET /api/dashboard/sales` - 7-day revenue trend
- `GET /api/reports/sales/daily` - Daily sales breakdown
- `GET /api/reports/sales/monthly` - Monthly sales performance
- `GET /api/reports/products/top-selling` - Top revenue & volume products
- `GET /api/reports/sales/range?startDate=&endDate=` - Custom date range analysis

### User & Staff Management
- `GET /api/users` - List all staff accounts (*Admin*)
- `POST /api/users` - Create new cashier or admin (*Admin*)
- `PUT /api/users/:id` - Update staff account details (*Admin*)
- `DELETE /api/users/:id` - Remove staff account (*Admin*)

---

## 🧪 Testing

- **Backend Unit Tests**:
  ```bash
  cd backend/smart-billing-backend
  mvn test-compile
  ```
- **Postman API Suite**:
  Import [`testing/Smart_Billing_System.postman_collection.json`](file:///D:/Smart-Billing-System/testing/Smart_Billing_System.postman_collection.json) and [`testing/Postman_Environment.json`](file:///D:/Smart-Billing-System/testing/Postman_Environment.json) into Postman to run automated API verification across all 35+ endpoints.
- **QA Test Plan**:
  Detailed test cases and validation matrices are documented in [`testing/Test_Plan_and_QA_Report.md`](file:///D:/Smart-Billing-System/testing/Test_Plan_and_QA_Report.md).

---

## 📄 License
This project is licensed under the MIT License.
