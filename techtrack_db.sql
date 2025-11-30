-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Nov 19, 2025 at 03:32 PM
-- Server version: 9.1.0
-- PHP Version: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `techtrack_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `alerts`
--

DROP TABLE IF EXISTS `alerts`;
CREATE TABLE IF NOT EXISTS `alerts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alert_type` enum('low_stock','out_of_stock','new_order','system') COLLATE utf8mb4_general_ci DEFAULT 'system',
  `severity` enum('info','warning','critical') COLLATE utf8mb4_general_ci DEFAULT 'info',
  `title` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `message` text COLLATE utf8mb4_general_ci,
  `product_id` int DEFAULT NULL,
  `order_id` int DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `is_dismissed` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `order_id` (`order_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
CREATE TABLE IF NOT EXISTS `customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `total_orders` int DEFAULT '0',
  `total_spent` decimal(12,2) DEFAULT '0.00',
  `last_order_date` datetime DEFAULT NULL,
  `is_vip` tinyint(1) DEFAULT '0',
  `notes` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `email`, `phone`, `total_orders`, `total_spent`, `last_order_date`, `is_vip`, `notes`, `created_at`) VALUES
(1, 'Anna Reyes', 'anna.reyes@example.com', '09171234567', 3, 4500.00, '2025-10-20 00:00:00', 1, 'Frequent buyer', '2025-09-14 16:00:00'),
(2, 'Test Customer 004929', 'testcustomer1763340569@example.com', '+63 912 345 6789', 0, 0.00, NULL, 0, NULL, '2025-11-17 00:49:29');

-- --------------------------------------------------------

--
-- Table structure for table `customer_addresses`
--

DROP TABLE IF EXISTS `customer_addresses`;
CREATE TABLE IF NOT EXISTS `customer_addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL,
  `address_type` enum('shipping','billing') COLLATE utf8mb4_general_ci DEFAULT 'shipping',
  `line1` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `line2` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `province` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `country` varchar(100) COLLATE utf8mb4_general_ci DEFAULT 'Philippines',
  `is_default` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `customer_id` (`customer_id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customer_addresses`
--

INSERT INTO `customer_addresses` (`id`, `customer_id`, `address_type`, `line1`, `line2`, `city`, `province`, `postal_code`, `country`, `is_default`) VALUES
(1, 1, '', '123 Mango St.', NULL, 'Calapan', 'Oriental Mindoro', '5200', 'Philippines', 1);

-- --------------------------------------------------------

--
-- Table structure for table `inventory_transactions`
--

DROP TABLE IF EXISTS `inventory_transactions`;
CREATE TABLE IF NOT EXISTS `inventory_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `transaction_type` enum('add','remove') COLLATE utf8mb4_general_ci NOT NULL,
  `quantity` int NOT NULL,
  `reason` enum('restock','sale','damage','return','adjustment') COLLATE utf8mb4_general_ci DEFAULT 'adjustment',
  `notes` text COLLATE utf8mb4_general_ci,
  `performed_by` int DEFAULT NULL,
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `performed_by` (`performed_by`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `inventory_transactions`
--

INSERT INTO `inventory_transactions` (`id`, `product_id`, `transaction_type`, `quantity`, `reason`, `notes`, `performed_by`, `timestamp`) VALUES
(1, 101, '', 50, '', 'First batch received', 0, '2025-10-01 01:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
CREATE TABLE IF NOT EXISTS `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_code` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `customer_id` int DEFAULT NULL,
  `customer_name` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `customer_email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `customer_phone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `subtotal` decimal(12,2) DEFAULT '0.00',
  `tax` decimal(12,2) DEFAULT '0.00',
  `shipping` decimal(12,2) DEFAULT '0.00',
  `discount` decimal(12,2) DEFAULT '0.00',
  `total` decimal(12,2) DEFAULT '0.00',
  `payment_method` enum('cash','gcash','paypal','card') COLLATE utf8mb4_general_ci DEFAULT 'cash',
  `payment_status` enum('pending','paid','failed') COLLATE utf8mb4_general_ci DEFAULT 'pending',
  `status` enum('pending','processing','shipped','delivered','cancelled') COLLATE utf8mb4_general_ci DEFAULT 'pending',
  `tracking_number` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `courier` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_code` (`order_code`),
  KEY `customer_id` (`customer_id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_code`, `customer_id`, `customer_name`, `customer_email`, `customer_phone`, `subtotal`, `tax`, `shipping`, `discount`, `total`, `payment_method`, `payment_status`, `status`, `tracking_number`, `courier`, `created_at`, `updated_at`) VALUES
(1, 'ORD-20251020-0001', 1, 'Anna Reyes', 'anna.reyes@example.com', '09171234567', 1300.00, 100.00, 50.00, 0.00, 1500.00, '', 'paid', '', 'TRK123456789', 'LBC', '2025-10-20 02:00:00', '2025-10-20 02:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `product_name` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `quantity` int DEFAULT '1',
  `price` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `quantity`, `price`, `subtotal`) VALUES
(1, 1, 101, NULL, 2, 750.00, 0.00);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
CREATE TABLE IF NOT EXISTS `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `sku` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `category` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `brand` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `price` decimal(12,2) NOT NULL,
  `sale_price` decimal(12,2) DEFAULT NULL,
  `discount` decimal(5,2) DEFAULT NULL,
  `stock` int DEFAULT '0',
  `low_stock_threshold` int DEFAULT '5',
  `reorder_point` int DEFAULT '10',
  `rating` decimal(3,2) DEFAULT '0.00',
  `review_count` int DEFAULT '0',
  `featured` tinyint(1) DEFAULT '0',
  `is_new` tinyint(1) DEFAULT '0',
  `tags` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`)
) ENGINE=MyISAM AUTO_INCREMENT=104 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `sku`, `category`, `brand`, `description`, `price`, `sale_price`, `discount`, `stock`, `low_stock_threshold`, `reorder_point`, `rating`, `review_count`, `featured`, `is_new`, `tags`, `created_at`, `updated_at`) VALUES
(101, 'TechTrack Mouse', 'TTM-001', 'Accessories', 'TechTrack', 'Wireless ergonomic mouse', 750.00, 699.00, 6.80, 48, 5, 10, 4.50, 12, 1, 1, 'mouse,wireless,ergonomic', '2025-10-01 00:00:00', '2025-10-01 00:00:00'),
(102, 'TechTrack Keyboard', 'TTM-002', 'Peripherals', 'Asus', 'Asus Gaming Keyboard', 1599.00, 1299.00, NULL, 15, 5, 10, 0.00, 0, 1, 0, NULL, '2025-10-31 16:47:54', '2025-10-31 16:47:54'),
(103, 'TechTrack Headphone', 'TTM-003', 'Accesories', 'Boss', '', 4599.00, 4399.00, NULL, 10, 3, 10, 0.00, 0, 1, 0, NULL, '2025-10-31 16:50:01', '2025-10-31 16:50:01');

-- --------------------------------------------------------

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
CREATE TABLE IF NOT EXISTS `product_images` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `image_url` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `is_main` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `image_url`, `is_main`) VALUES
(2, 101, 'http://localhost:3000/public/uploads/products/product_101_1761930283_0.webp', 1),
(3, 102, 'http://localhost:3000/public/uploads/products/product_102_1761930297_0.jpg', 1),
(4, 103, 'http://localhost:3000/public/uploads/products/product_103_1761930341_0.webp', 1);

-- --------------------------------------------------------

--
-- Table structure for table `product_specs`
--

DROP TABLE IF EXISTS `product_specs`;
CREATE TABLE IF NOT EXISTS `product_specs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `spec_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `spec_value` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_specs`
--

INSERT INTO `product_specs` (`id`, `product_id`, `spec_name`, `spec_value`) VALUES
(1, 101, 'Connectivity', 'Wireless');

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
CREATE TABLE IF NOT EXISTS `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `store_name` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `store_address` text COLLATE utf8mb4_general_ci,
  `contact_info` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `business_hours` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `currency` varchar(10) COLLATE utf8mb4_general_ci DEFAULT 'PHP',
  `tax_rate` decimal(5,2) DEFAULT '12.00',
  `theme` enum('light','dark') COLLATE utf8mb4_general_ci DEFAULT 'light',
  `primary_color` varchar(20) COLLATE utf8mb4_general_ci DEFAULT '#3B82F6',
  `logo_url` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `favicon_url` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `auto_reorder` tinyint(1) DEFAULT '0',
  `default_low_stock_threshold` int DEFAULT '5',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `store_lat` decimal(10,6) DEFAULT NULL,
  `store_lng` decimal(10,6) DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `phone` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `address` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `low_stock_threshold` int DEFAULT NULL,
  `critical_stock_threshold` int DEFAULT NULL,
  `profit_margin` decimal(5,2) DEFAULT NULL,
  `include_tax` tinyint(1) DEFAULT '0',
  `receipt_header` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `receipt_footer` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `auto_print_receipt` tinyint(1) DEFAULT '0',
  `track_serial` tinyint(1) DEFAULT '0',
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`id`, `store_name`, `store_address`, `contact_info`, `business_hours`, `currency`, `tax_rate`, `theme`, `primary_color`, `logo_url`, `favicon_url`, `auto_reorder`, `default_low_stock_threshold`, `created_at`, `store_lat`, `store_lng`, `email`, `phone`, `address`, `low_stock_threshold`, `critical_stock_threshold`, `profit_margin`, `include_tax`, `receipt_header`, `receipt_footer`, `auto_print_receipt`, `track_serial`, `updated_at`) VALUES
(1, '', '123 Tech Street, San Francisco, CA 94102', NULL, NULL, 'PHP', 12.00, 'dark', '#3B82F6', NULL, NULL, 0, 5, '2025-10-28 15:41:21', NULL, NULL, 'info@techtrack.com', '+1 (555) 123-4567', '123 Tech Street, San Francisco, CA 94102', 5, 2, 30.00, 1, 'Thank you for shopping with us!', 'Visit us again at techtrack.com', 1, 0, '2025-11-01 02:36:37');

-- --------------------------------------------------------

--
-- Table structure for table `shipping_addresses`
--

DROP TABLE IF EXISTS `shipping_addresses`;
CREATE TABLE IF NOT EXISTS `shipping_addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `line1` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `line2` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `province` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `country` varchar(100) COLLATE utf8mb4_general_ci DEFAULT 'Philippines',
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`)
) ENGINE=MyISAM AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `shipping_addresses`
--

INSERT INTO `shipping_addresses` (`id`, `order_id`, `line1`, `line2`, `city`, `province`, `postal_code`, `country`) VALUES
(1, 1001, '123 Mabini St.', 'Brgy. San Jose', 'Calapan', 'Oriental Mindoro', '5200', 'Philippines'),
(2, 1002, '456 Rizal Ave.', NULL, 'San Pablo', 'Laguna', '4000', 'Philippines');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `role` enum('Admin','Cashier','Customer') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Customer',
  `status` enum('active','inactive') COLLATE utf8mb4_general_ci DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `status`, `created_at`) VALUES
(8, 'BoreNik', 'Borenik12345@gmail.com', '$2y$10$4tmGsxOniXDn7.qPu6H57edq04UmgxAO9uBmMKcUb4TekQT0SrBkS', 'Customer', 'active', '2025-11-16 19:06:22'),
(7, 'BoreNik', 'Borenik123@gmail.com', '$2y$10$RSIGYHzkA6VOIBURwa8lkOhtACev2e314wZXT/6G.ByO9DlUaz/Mi', 'Customer', 'active', '2025-11-01 00:02:27'),
(4, 'Admin User', 'admin@techtrack.com', 'admin123', 'Admin', 'active', '2025-10-31 18:28:05'),
(5, 'Cashier User', 'cashier@techtrack.com', 'cashier123', 'Cashier', 'active', '2025-10-31 18:28:05'),
(6, 'Customer User', 'customer@email.com', 'customer123', 'Customer', 'active', '2025-10-31 18:28:05');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
