CREATE DATABASE  IF NOT EXISTS `smart_billing_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `smart_billing_db`;
-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: smart_billing_db
-- ------------------------------------------------------
-- Server version	8.2.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `bill_items`
--

DROP TABLE IF EXISTS `bill_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bill_id` bigint NOT NULL,
  `product_id` bigint NOT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `gst` decimal(5,2) DEFAULT '0.00',
  `total` decimal(10,2) NOT NULL,
  `original_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `discount` decimal(10,2) DEFAULT '0.00',
  `discount_type` varchar(20) NOT NULL DEFAULT 'NONE',
  `discount_amount` decimal(10,2) DEFAULT '0.00',
  PRIMARY KEY (`id`),
  KEY `fk_bill_item_bill` (`bill_id`),
  KEY `fk_bill_item_product` (`product_id`),
  CONSTRAINT `fk_bill_item_bill` FOREIGN KEY (`bill_id`) REFERENCES `bills` (`id`),
  CONSTRAINT `fk_bill_item_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_items`
--

LOCK TABLES `bill_items` WRITE;
/*!40000 ALTER TABLE `bill_items` DISABLE KEYS */;
INSERT INTO `bill_items` VALUES (1,1,4,2,799.00,18.00,1885.64,0.00,0.00,'NONE',0.00),(2,2,6,2,424.15,0.00,848.30,0.00,0.00,'NONE',0.00),(3,3,4,1,799.00,18.00,942.82,0.00,0.00,'NONE',0.00),(4,4,6,1,424.15,0.00,424.15,0.00,0.00,'NONE',0.00),(5,5,6,1,424.15,0.00,424.15,499.00,15.00,'PERCENTAGE',74.85),(6,6,6,1,424.15,0.00,424.15,499.00,15.00,'PERCENTAGE',74.85),(7,7,4,1,799.00,18.00,942.82,799.00,0.00,'NONE',0.00),(8,8,6,1,424.15,0.00,424.15,499.00,15.00,'PERCENTAGE',74.85),(9,9,4,2,799.00,18.00,1885.64,799.00,0.00,'NONE',0.00);
/*!40000 ALTER TABLE `bill_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bills`
--

DROP TABLE IF EXISTS `bills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bills` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `invoice_number` varchar(50) NOT NULL,
  `customer_id` bigint DEFAULT NULL,
  `user_id` bigint NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `discount` decimal(10,2) DEFAULT '0.00',
  `gst_amount` decimal(10,2) DEFAULT '0.00',
  `total_amount` decimal(10,2) NOT NULL,
  `payment_status` varchar(20) NOT NULL,
  `bill_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoice_number` (`invoice_number`),
  KEY `fk_bill_customer` (`customer_id`),
  KEY `fk_bill_user` (`user_id`),
  CONSTRAINT `fk_bill_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `fk_bill_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bills`
--

LOCK TABLES `bills` WRITE;
/*!40000 ALTER TABLE `bills` DISABLE KEYS */;
INSERT INTO `bills` VALUES (1,'INV-20260815211943',2,1,1598.00,100.00,287.64,1785.64,'PAID','2026-08-15 15:49:44'),(2,'INV-20260820203531',2,2,848.30,0.00,0.00,848.30,'PAID','2026-08-20 15:05:32'),(3,'INV-20260821200310',2,2,799.00,0.00,143.82,942.82,'PAID','2026-08-21 14:33:11'),(4,'INV-20260821200347',2,2,424.15,0.00,0.00,424.15,'PAID','2026-08-21 14:33:48'),(5,'INV-20260821210725',2,2,424.15,8.48,0.00,415.67,'PAID','2026-08-21 15:37:25'),(6,'INV-20260821212019',2,2,424.15,0.00,0.00,424.15,'PAID','2026-08-21 15:50:19'),(7,'INV-20260821215314',2,2,799.00,0.00,143.82,942.82,'PAID','2026-08-21 16:23:14'),(8,'INV-20260830213040',2,2,424.15,0.00,0.00,424.15,'PAID','2026-08-30 16:00:41'),(9,'INV-20261116123756',2,1,1598.00,282.85,287.64,1602.79,'PAID','2026-11-16 07:07:57');
/*!40000 ALTER TABLE `bills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (2,'Clothing','Clothing products');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES (2,'Rahul Kumar','9876543210','rahul@gmail.com','Jajpur, Odisha','2026-08-15 15:47:32');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventory`
--

DROP TABLE IF EXISTS `inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_id` bigint NOT NULL,
  `quantity` int NOT NULL,
  `type` varchar(30) NOT NULL,
  `reference` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_inventory_product` (`product_id`),
  CONSTRAINT `fk_inventory_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventory`
--

LOCK TABLES `inventory` WRITE;
/*!40000 ALTER TABLE `inventory` DISABLE KEYS */;
INSERT INTO `inventory` VALUES (4,4,2,'SALE','INV-20260815211943','2026-08-15 15:49:44'),(5,5,10,'STOCK_IN','New stock','2026-08-16 15:39:56'),(6,6,2,'SALE','INV-20260820203531','2026-08-20 15:05:32'),(7,4,1,'SALE','INV-20260821200310','2026-08-21 14:33:11'),(8,6,1,'SALE','INV-20260821200347','2026-08-21 14:33:48'),(9,6,1,'SALE','INV-20260821210725','2026-08-21 15:37:25'),(10,6,1,'SALE','INV-20260821212019','2026-08-21 15:50:19'),(11,4,1,'SALE','INV-20260821215314','2026-08-21 16:23:14'),(12,6,1,'SALE','INV-20260830213040','2026-08-30 16:00:41'),(13,6,20,'STOCK_IN','PURCHASE-001','2026-08-30 17:07:04'),(14,6,5,'STOCK_IN','sh agarwal','2026-08-30 17:29:03'),(15,6,45,'ADJUSTMENT','OLD: 49 | NEW: 45 | Damaged 2 pieces','2026-08-30 17:43:14'),(16,6,30,'ADJUSTMENT','OLD: 45 | NEW: 30 | Damaged','2026-08-30 17:57:40'),(17,4,2,'SALE','INV-20261116123756','2026-11-16 07:07:57');
/*!40000 ALTER TABLE `inventory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bill_id` bigint NOT NULL,
  `payment_method` varchar(20) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_payment_bill` (`bill_id`),
  CONSTRAINT `fk_payment_bill` FOREIGN KEY (`bill_id`) REFERENCES `bills` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'CASH',1785.64,'2026-08-15 15:49:44','SUCCESS'),(2,2,'CASH',848.30,'2026-08-20 15:05:32','SUCCESS'),(3,3,'UPI',942.82,'2026-08-21 14:33:11','SUCCESS'),(4,4,'UPI',424.15,'2026-08-21 14:33:48','SUCCESS'),(5,5,'CARD',415.67,'2026-08-21 15:37:25','SUCCESS'),(6,6,'CASH',424.15,'2026-08-21 15:50:19','SUCCESS'),(7,7,'UPI',942.82,'2026-08-21 16:23:14','SUCCESS'),(8,8,'UPI',424.15,'2026-08-30 16:00:41','SUCCESS'),(9,9,'UPI',1602.79,'2026-11-16 07:07:57','SUCCESS');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `barcode` varchar(100) DEFAULT NULL,
  `category_id` bigint NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `gst` decimal(5,2) DEFAULT '0.00',
  `quantity` int DEFAULT '0',
  `reorder_level` int DEFAULT '5',
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `discount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `discount_type` varchar(20) NOT NULL DEFAULT 'NONE',
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  UNIQUE KEY `barcode` (`barcode`),
  KEY `fk_product_category` (`category_id`),
  CONSTRAINT `fk_product_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (4,'Formal Shirt','FS-001','12345',2,799.00,18.00,44,5,'Men\'s formal full-sleeve shirt','2026-08-15 15:12:16',0.00,'NONE'),(5,'Test T-Shirt','TS-TEST-001','8951234567890',2,499.00,18.00,30,5,'Test product for cashier authorization','2026-08-15 18:08:22',0.00,'NONE'),(6,'T Shirt','DUKE-S','2364829318',2,499.00,0.00,30,5,'Discount - 15%','2026-08-18 16:07:30',15.00,'PERCENTAGE');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin User','admin@smartbilling.com','$2a$10$UeEPvBTN4004aW/iiAi4cuZpmGyl/IXxRwLTD.bLNI31y4bkCI/me','ADMIN','9876543210','2026-08-15 15:42:27'),(2,'System Admin','systemadmin@smartbilling.com','$2a$10$ORY1kmfmbaKGujXwYtTa3OqmQ.38B3k0CsgO5Q6eeaZXZFXvk03ze','ADMIN','9876543211','2026-08-15 17:05:02'),(3,'Cashier User','cashier@smartbilling.com','$2a$10$PP40AqkulrbOKwUZyprlWe/DVo.nrJDL6lwchf/8sQ3aYWAUzmFjS','CASHIER','9876543212','2026-08-15 17:57:40');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-06 21:52:06
