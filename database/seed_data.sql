-- =============================================================================
-- SMART BILLING SYSTEM - INITIAL SEED DATA
-- Target Database: MySQL 8.0+
-- Database Name: smart_billing_db
-- =============================================================================

USE smart_billing_db;

-- -----------------------------------------------------------------------------
-- 1. Seed Users
-- Password for admin@smartbilling.com: Admin@123 ($2a$10$V6b7Zp71/c57Y7nF4XNlSuB39wZt3tW5uG1Uf4qO2e1Qh8E2y.mKi)
-- Password for cashier@smartbilling.com: Cashier@123 ($2a$10$vD2m5EaO09GkGgYQeX9E8eS.YvY0c/1A6hZt2z4F4mE1I1t4O3k9u)
-- -----------------------------------------------------------------------------
INSERT INTO users (id, name, email, password, role, phone, created_at)
VALUES 
(1, 'System Administrator', 'admin@smartbilling.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'ADMIN', '9876543210', NOW()),
(2, 'Store Cashier 1', 'cashier@smartbilling.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'CASHIER', '9876543211', NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- -----------------------------------------------------------------------------
-- 2. Seed Categories
-- -----------------------------------------------------------------------------
INSERT INTO categories (id, name, description)
VALUES
(1, 'Groceries & Staples', 'Food grains, pulses, edible oils, spices, and flours'),
(2, 'Dairy & Bakery', 'Fresh milk, butter, cheese, sliced bread, and baked treats'),
(3, 'Beverages', 'Soft drinks, energy drinks, mineral water, tea, and roasted coffee'),
(4, 'Snacks & Munchies', 'Potato chips, salted namkeen, biscuits, cookies, and chocolate confectioneries'),
(5, 'Personal Care', 'Bathing soaps, herbal shampoos, oral care, and skincare essentials'),
(6, 'Household & Cleaning', 'Detergent powders, surface cleaners, dishwash bars, and insect repellents'),
(7, 'Electronics & Accessories', 'USB charging cables, mobile power banks, earphones, and power adapters')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- -----------------------------------------------------------------------------
-- 3. Seed Products
-- -----------------------------------------------------------------------------
INSERT INTO products (id, name, sku, barcode, category_id, price, gst, discount, discount_type, quantity, reorder_level, description, created_at)
VALUES
(1, 'India Gate Basmati Rice 5kg', 'GROC-RIC-001', '890103000001', 1, 450.00, 5.00, 20.00, 'FIXED', 45, 10, 'Aged premium long-grain aromatic basmati rice', NOW()),
(2, 'Fortune Sunlite Sunflower Oil 1L', 'GROC-OIL-002', '890103000002', 1, 155.00, 5.00, 0.00, 'NONE', 30, 8, 'Refined healthy cooking sunflower seed oil', NOW()),
(3, 'Tata Salt Vacuum Evaporated 1kg', 'GROC-SLT-003', '890103000003', 1, 28.00, 0.00, 0.00, 'NONE', 100, 25, 'Iodized vacuum evaporated refined salt', NOW()),
(4, 'Aashirvaad Superior MP Sharbati Atta 5kg', 'GROC-ATT-004', '890103000004', 1, 260.00, 5.00, 15.00, 'FIXED', 35, 10, '100% whole wheat grain chakki fresh flour', NOW()),
(5, 'Amul Gold Full Cream Fresh Milk 500ml', 'DAIR-MLK-001', '890103000005', 2, 33.00, 0.00, 0.00, 'NONE', 60, 20, 'Pasteurized fresh full cream homogenized cow-buffalo milk', NOW()),
(6, 'Amul Pasteurized Salted Butter 100g', 'DAIR-BUT-002', '890103000006', 2, 58.00, 12.00, 5.00, 'PERCENTAGE', 40, 12, 'Classic delicious creamy salted butter', NOW()),
(7, 'Britannia 100% Whole Wheat Brown Bread 400g', 'DAIR-BRD-003', '890103000007', 2, 50.00, 0.00, 0.00, 'NONE', 25, 8, 'Healthy high-fibre multigrain wheat bakery bread', NOW()),
(8, 'Coca-Cola Refreshing Carbonated Drink 750ml', 'BEV-COK-001', '890103000008', 3, 45.00, 18.00, 0.00, 'NONE', 80, 20, 'Crisp refreshing original formula soft drink', NOW()),
(9, 'Nescafe Classic Instant Coffee Jar 50g', 'BEV-NES-002', '890103000009', 3, 185.00, 18.00, 10.00, 'PERCENTAGE', 28, 6, 'Rich blend of robusta and arabica coffee beans', NOW()),
(10, 'Red Label Natural Care CTC Tea 500g', 'BEV-TEA-003', '890103000010', 3, 290.00, 5.00, 20.00, 'FIXED', 32, 10, 'Enriched black tea with 5 ayurvedic ingredients', NOW()),
(11, 'Lay''s India''s Magic Masala Chips 50g', 'SNAK-LAY-001', '890103000011', 4, 20.00, 12.00, 0.00, 'NONE', 120, 30, 'Spicy tangy crispy ripple potato chips', NOW()),
(12, 'Cadbury Dairy Milk Silk Chocolate 60g', 'SNAK-CAD-002', '890103000012', 4, 85.00, 18.00, 5.00, 'FIXED', 50, 15, 'Silky smooth melt-in-mouth milk chocolate bar', NOW()),
(13, 'Dove Cream Beauty Bathing Bar 100g', 'PCAR-DOV-001', '890103000013', 5, 65.00, 18.00, 5.00, 'FIXED', 45, 12, 'Mild gentle skin moisturizing cleanser soap', NOW()),
(14, 'Colgate Total Advanced Health Toothpaste 120g', 'PCAR-COL-002', '890103000014', 5, 115.00, 18.00, 10.00, 'PERCENTAGE', 40, 10, 'Antibacterial whole-mouth protection fluoride paste', NOW()),
(15, 'Surf Excel Easy Wash Detergent Powder 1kg', 'HOU-SRF-001', '890103000015', 6, 140.00, 18.00, 10.00, 'FIXED', 35, 8, 'Superior tough stain removing laundry washing powder', NOW()),
(16, 'Boat Type-C Fast Charging Nylon Cable 1.5m', 'ELEC-CAB-001', '890103000016', 7, 299.00, 18.00, 15.00, 'PERCENTAGE', 22, 5, 'Durable braided 3A fast charging data cable', NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- -----------------------------------------------------------------------------
-- 4. Seed Customers
-- -----------------------------------------------------------------------------
INSERT INTO customers (id, name, phone, email, address, created_at)
VALUES
(1, 'Walk-in Customer', '0000000000', 'walkin@smartbilling.local', 'Store Counter Express Checkout', NOW()),
(2, 'Rahul Sharma', '9811122334', 'rahul.sharma@example.com', 'Flat 302, Palm Grove, MG Road, Bengaluru', NOW()),
(3, 'Priya Patel', '9822233445', 'priya.patel@example.com', '14 Sunrise Villas, Ring Road, Ahmedabad', NOW()),
(4, 'Amit Verma', '9833344556', 'amit.verma@example.com', 'H-42, Sector 62, Noida, Uttar Pradesh', NOW()),
(5, 'Sneha Reddy', '9844455667', 'sneha.reddy@example.com', 'Plot 88, Jubilee Hills, Hyderabad', NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- -----------------------------------------------------------------------------
-- 5. Seed Sample Bills, Items & Payments
-- -----------------------------------------------------------------------------
INSERT INTO bills (id, invoice_number, customer_id, user_id, subtotal, discount, gst_amount, total_amount, payment_status, bill_date)
VALUES
(1, 'INV-20261115-0001', 2, 2, 605.00, 20.00, 48.40, 633.40, 'PAID', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 'INV-20261115-0002', 3, 2, 205.00, 5.00, 29.50, 229.50, 'PAID', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 'INV-20261115-0003', 1, 2, 105.00, 0.00, 15.60, 120.60, 'PAID', NOW())
ON DUPLICATE KEY UPDATE invoice_number=VALUES(invoice_number);

INSERT INTO bill_items (id, bill_id, product_id, quantity, original_price, discount, discount_type, discount_amount, price, gst, total)
VALUES
(1, 1, 1, 1, 450.00, 20.00, 'FIXED', 20.00, 430.00, 5.00, 451.50),
(2, 1, 2, 1, 155.00, 0.00, 'NONE', 0.00, 155.00, 5.00, 162.75),
(3, 2, 6, 2, 58.00, 5.00, 'PERCENTAGE', 5.80, 55.10, 12.00, 123.42),
(4, 2, 8, 2, 45.00, 0.00, 'NONE', 0.00, 45.00, 18.00, 106.20),
(5, 3, 11, 3, 20.00, 0.00, 'NONE', 0.00, 20.00, 12.00, 67.20),
(6, 3, 8, 1, 45.00, 0.00, 'NONE', 0.00, 45.00, 18.00, 53.10)
ON DUPLICATE KEY UPDATE bill_id=VALUES(bill_id);

INSERT INTO payments (id, bill_id, payment_method, amount, payment_date, status)
VALUES
(1, 1, 'UPI', 633.40, DATE_SUB(NOW(), INTERVAL 2 DAY), 'COMPLETED'),
(2, 2, 'CARD', 229.50, DATE_SUB(NOW(), INTERVAL 1 DAY), 'COMPLETED'),
(3, 3, 'CASH', 120.60, NOW(), 'COMPLETED')
ON DUPLICATE KEY UPDATE bill_id=VALUES(bill_id);

-- -----------------------------------------------------------------------------
-- 6. Seed Inventory Transactions
-- -----------------------------------------------------------------------------
INSERT INTO inventory (id, product_id, quantity, type, reference, created_at)
VALUES
(1, 1, 50, 'STOCK_IN', 'INITIAL_PURCHASE_PO101', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 2, 35, 'STOCK_IN', 'INITIAL_PURCHASE_PO101', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, 1, 1, 'SALE', 'INV-20261115-0001', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 2, 1, 'SALE', 'INV-20261115-0001', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 6, 2, 'SALE', 'INV-20261115-0002', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(6, 8, 2, 'SALE', 'INV-20261115-0002', DATE_SUB(NOW(), INTERVAL 1 DAY))
ON DUPLICATE KEY UPDATE product_id=VALUES(product_id);
