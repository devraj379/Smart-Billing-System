# Smart Billing System - System Architecture & Workflows

## 1. High-Level Architecture

```mermaid
flowchart TD
    Client["Client Browser / POS Device\n(React 19 + Bootstrap 5 + ZXing)"]
    API["Spring Boot Backend API (:8080)\n(Spring Security + JWT Filter)"]
    DB[("MySQL Database (:3306)\n(smart_billing_db)")]

    Client -->|"HTTP / REST (Bearer JWT)"| API
    API -->|"Spring Data JPA / Hibernate"| DB
```

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ BILLS : generates
    CUSTOMERS ||--o{ BILLS : receives
    CATEGORIES ||--o{ PRODUCTS : categorizes
    PRODUCTS ||--o{ BILL_ITEMS : contains
    BILLS ||--|{ BILL_ITEMS : includes
    BILLS ||--|{ PAYMENTS : settles
    PRODUCTS ||--o{ INVENTORY : audits

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        varchar role
        varchar phone
        datetime created_at
    }

    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
    }

    PRODUCTS {
        bigint id PK
        varchar name
        varchar sku UK
        varchar barcode UK
        bigint category_id FK
        decimal price
        decimal gst
        decimal discount
        varchar discount_type
        int quantity
        int reorder_level
        varchar description
        datetime created_at
    }

    CUSTOMERS {
        bigint id PK
        varchar name
        varchar phone
        varchar email
        varchar address
        datetime created_at
    }

    BILLS {
        bigint id PK
        varchar invoice_number UK
        bigint customer_id FK
        bigint user_id FK
        decimal subtotal
        decimal discount
        decimal gst_amount
        decimal total_amount
        varchar payment_status
        datetime bill_date
    }

    BILL_ITEMS {
        bigint id PK
        bigint bill_id FK
        bigint product_id FK
        int quantity
        decimal original_price
        decimal discount
        varchar discount_type
        decimal discount_amount
        decimal price
        decimal gst
        decimal total
    }

    PAYMENTS {
        bigint id PK
        bigint bill_id FK
        varchar payment_method
        decimal amount
        datetime payment_date
        varchar status
    }

    INVENTORY {
        bigint id PK
        bigint product_id FK
        int quantity
        varchar type
        varchar reference
        datetime created_at
    }
```

---

## 3. Point of Sale (POS) Billing Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant Frontend as React POS UI
    participant Scanner as ZXing / USB Scanner
    participant Backend as Spring Boot API
    participant DB as MySQL DB

    Cashier->>Frontend: Open /billing
    Frontend->>Backend: GET /api/customers & GET /api/products
    Backend-->>Frontend: Customer List & Product List

    Cashier->>Scanner: Scan Item Barcode
    Scanner->>Frontend: Deliver Barcode String
    Frontend->>Backend: GET /api/products/barcode/{barcode}
    Backend-->>Frontend: Product details (Price, GST, Disc, Stock)
    Frontend->>Frontend: Add to Cart & Recalculate Totals

    Cashier->>Frontend: Select Payment (CASH / UPI / CARD) & Checkout
    Frontend->>Backend: POST /api/bills (Items, Customer, Discount, Method)
    
    activate Backend
    Backend->>DB: Check stock availability
    Backend->>DB: Save Bill & Bill Items
    Backend->>DB: Decrement Product Stock
    Backend->>DB: Record Inventory Audit Log ('SALE')
    Backend->>DB: Record Payment Settlement
    Backend-->>Frontend: BillResponse (Invoice #, Total, Status: PAID)
    deactivate Backend

    Frontend->>Cashier: Open Thermal Bill Receipt (/bills/{id}/receipt)
    Frontend->>Cashier: Trigger Print Dialog
```

---

## 4. Security & Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Admin / Cashier)
    participant UI as React Client
    participant Auth as AuthController
    participant JWT as JwtService
    participant Filter as JwtAuthenticationFilter
    participant SEC as SecurityContext

    User->>UI: Submit credentials (email, password)
    UI->>Auth: POST /api/auth/login
    Auth->>Auth: Verify BCrypt password
    Auth->>JWT: generateToken(id, email, role)
    JWT-->>Auth: Signed JWT Token
    Auth-->>UI: { token, userId, name, role }
    UI->>UI: Save to localStorage

    Note over UI,Filter: Subsequent API Requests
    UI->>Filter: Request with Authorization: Bearer {token}
    Filter->>JWT: extractEmail & validate
    Filter->>SEC: setAuthentication(User, ROLE_ADMIN/ROLE_CASHIER)
    Filter-->>UI: Authorized Response
```
