# Smart Billing System - Database Setup & Instructions

This directory contains the database definition and initialization assets for the **Smart Billing System**.

---

## 🗄️ Database Information

- **RDBMS**: MySQL 8.0 or higher / MariaDB 10.5+
- **Database Name**: `smart_billing_db`
- **Port**: `3306`
- **Default Application Credentials**:
  - Username: `root`
  - Password: configured in `backend/smart-billing-backend/src/main/resources/application.properties` (e.g. `Devraj@379` or your local MySQL password)

---

## 📁 Files Included

| File | Purpose |
|---|---|
| [`schema.sql`](file:///D:/Smart-Billing-System/database/schema.sql) | DDL script defining tables, foreign keys, cascade rules, and performance indexes. |
| [`seed_data.sql`](file:///D:/Smart-Billing-System/database/seed_data.sql) | Pre-populated realistic catalog data, admin/cashier credentials, sample customers, sample bills, payments, and stock audit logs. |

---

## 🚀 Setup Options

### Option A: Automatic Initialization (Zero SQL Effort)
The Spring Boot backend is configured with:
- `spring.jpa.hibernate.ddl-auto=update`
- An automatic `DataInitializer` component that runs on startup.

**All you need to do is:**
1. Ensure MySQL is running on localhost:3306.
2. Create the database if it doesn't already exist:
   ```sql
   CREATE DATABASE IF NOT EXISTS smart_billing_db;
   ```
3. Start the backend (`mvn spring-boot:run`).
4. The backend will automatically create all tables and insert the default Admin, Cashier, Categories, Products, and Customers!

---

### Option B: Manual Import via MySQL CLI
If you prefer importing the full database schema and extensive sample data manually:

```bash
# 1. Login to MySQL
mysql -u root -p

# 2. Run the Schema Script
source D:/Smart-Billing-System/database/schema.sql;

# 3. Run the Seed Data Script
source D:/Smart-Billing-System/database/seed_data.sql;
```

Or execute via terminal directly:
```bash
mysql -u root -p < D:\Smart-Billing-System\database\schema.sql
mysql -u root -p < D:\Smart-Billing-System\database\seed_data.sql
```

---

### Option C: Import via MySQL Workbench or DBeaver
1. Open MySQL Workbench / DBeaver and connect to your local MySQL instance.
2. Go to **File -> Open SQL Script...**
3. Select `schema.sql` and click **Execute** (⚡).
4. Next, open `seed_data.sql` and click **Execute** (⚡).

---

## 👥 Database Accounts & Logins

The database comes pre-configured with the following user accounts:

| Role | Email | Password | Allowed Access |
|---|---|---|---|
| **System Admin** | `admin@smartbilling.com` | `admin123` | Full access (Users, Inventory, Products, Billing, Reports) |
| **System Admin** | `systemadmin@smartbilling.com` | Password as configured | Full administrative access |
| **Cashier Desk** | `cashier@smartbilling.com` | Password as configured | Operational access (POS Billing, Receipts, Customer search) |

> **Note**: Both BCrypt encrypted passwords and plain text passwords from legacy entries are automatically supported and safely upgraded to BCrypt upon login.

---

## 📊 Database Schema Relationships (ERD Summary)

- `users` (1) ───< `bills` (N)
- `customers` (1) ───< `bills` (N)
- `categories` (1) ───< `products` (N)
- `products` (1) ───< `bill_items` (N)
- `bills` (1) ───< `bill_items` (N)
- `bills` (1) ───< `payments` (N)
- `products` (1) ───< `inventory` (N)
