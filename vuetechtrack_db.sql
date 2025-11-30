-- =====================================================
-- VueTechTrack Database Schema
-- Database: vuetechtrack_db
-- Generated: November 23, 2025
-- Description: Complete SQL schema for TechTrack E-commerce & POS System
-- =====================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- =====================================================
-- Create Database
-- =====================================================
CREATE DATABASE IF NOT EXISTS `vuetechtrack_db` 
DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE `vuetechtrack_db`;

-- =====================================================
-- Table: users
-- Description: System users (Admin, Cashier, Customer roles)
-- =====================================================
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'cashier', 'customer') NOT NULL DEFAULT 'customer',
  `phone` VARCHAR(20) DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  `last_login` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_role` (`role`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: products
-- Description: Product catalog with pricing, stock, and metadata
-- =====================================================
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `sku` VARCHAR(50) NOT NULL,
  `category` VARCHAR(100) DEFAULT NULL,
  `brand` VARCHAR(100) DEFAULT NULL,
  `description` TEXT,
  `price` DECIMAL(12,2) NOT NULL,
  `sale_price` DECIMAL(12,2) DEFAULT NULL,
  `discount` DECIMAL(5,2) DEFAULT NULL,
  `cost_price` DECIMAL(12,2) DEFAULT NULL,
  `stock` INT DEFAULT 0,
  `low_stock_threshold` INT DEFAULT 5,
  `reorder_point` INT DEFAULT 10,
  `rating` DECIMAL(3,2) DEFAULT 0.00,
  `review_count` INT DEFAULT 0,
  `featured` TINYINT(1) DEFAULT 0,
  `is_new` TINYINT(1) DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `weight` DECIMAL(8,2) DEFAULT NULL COMMENT 'Product weight in kg',
  `dimensions` VARCHAR(100) DEFAULT NULL COMMENT 'L x W x H in cm',
  `tags` TEXT,
  `meta_title` VARCHAR(200) DEFAULT NULL,
  `meta_description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  KEY `idx_category` (`category`),
  KEY `idx_brand` (`brand`),
  KEY `idx_featured` (`featured`),
  KEY `idx_stock` (`stock`),
  KEY `idx_price` (`price`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: product_images
-- Description: Product images (main and gallery)
-- =====================================================
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `is_main` TINYINT(1) DEFAULT 0,
  `sort_order` INT DEFAULT 0,
  `alt_text` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_is_main` (`is_main`),
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: product_specs
-- Description: Technical specifications for products
-- =====================================================
DROP TABLE IF EXISTS `product_specs`;
CREATE TABLE `product_specs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `spec_name` VARCHAR(100) NOT NULL,
  `spec_value` VARCHAR(255) NOT NULL,
  `sort_order` INT DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: customers
-- Description: Customer information and statistics
-- =====================================================
DROP TABLE IF EXISTS `customers`;
CREATE TABLE `customers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT DEFAULT NULL COMMENT 'Link to users table if registered',
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `total_orders` INT DEFAULT 0,
  `total_spent` DECIMAL(12,2) DEFAULT 0.00,
  `last_order_date` DATETIME DEFAULT NULL,
  `is_vip` TINYINT(1) DEFAULT 0,
  `loyalty_points` INT DEFAULT 0,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_total_spent` (`total_spent`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: customer_addresses
-- Description: Shipping and billing addresses
-- =====================================================
DROP TABLE IF EXISTS `customer_addresses`;
CREATE TABLE `customer_addresses` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `customer_id` INT NOT NULL,
  `address_type` ENUM('shipping', 'billing', 'both') DEFAULT 'shipping',
  `full_name` VARCHAR(150) DEFAULT NULL,
  `line1` VARCHAR(255) NOT NULL,
  `line2` VARCHAR(255) DEFAULT NULL,
  `city` VARCHAR(100) NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(20) DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT 'Philippines',
  `phone` VARCHAR(20) DEFAULT NULL,
  `is_default` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_is_default` (`is_default`),
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: orders
-- Description: Customer orders (online and POS)
-- =====================================================
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_code` VARCHAR(20) NOT NULL,
  `customer_id` INT DEFAULT NULL,
  `customer_name` VARCHAR(150) DEFAULT NULL,
  `customer_email` VARCHAR(100) DEFAULT NULL,
  `customer_phone` VARCHAR(20) DEFAULT NULL,
  `order_type` ENUM('online', 'pos', 'phone') DEFAULT 'online',
  `subtotal` DECIMAL(12,2) DEFAULT 0.00,
  `tax` DECIMAL(12,2) DEFAULT 0.00,
  `shipping` DECIMAL(12,2) DEFAULT 0.00,
  `discount` DECIMAL(12,2) DEFAULT 0.00,
  `total` DECIMAL(12,2) DEFAULT 0.00,
  `payment_method` ENUM('cash', 'gcash', 'paypal', 'card', 'bank_transfer') DEFAULT 'cash',
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
  `status` ENUM('pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  `tracking_number` VARCHAR(100) DEFAULT NULL,
  `courier` VARCHAR(100) DEFAULT NULL,
  `notes` TEXT,
  `processed_by` INT DEFAULT NULL COMMENT 'User ID who processed the order',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_code` (`order_code`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_status` (`status`),
  KEY `idx_payment_status` (`payment_status`),
  KEY `idx_created_at` (`created_at`),
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`processed_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: order_items
-- Description: Line items for each order
-- =====================================================
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `product_name` VARCHAR(150) NOT NULL,
  `product_sku` VARCHAR(50) DEFAULT NULL,
  `quantity` INT DEFAULT 1,
  `price` DECIMAL(12,2) NOT NULL,
  `discount` DECIMAL(12,2) DEFAULT 0.00,
  `subtotal` DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_product_id` (`product_id`),
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: shipping_addresses
-- Description: Shipping addresses for orders
-- =====================================================
DROP TABLE IF EXISTS `shipping_addresses`;
CREATE TABLE `shipping_addresses` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `line1` VARCHAR(255) NOT NULL,
  `line2` VARCHAR(255) DEFAULT NULL,
  `city` VARCHAR(100) NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(20) DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT 'Philippines',
  `phone` VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: inventory_transactions
-- Description: Track all inventory changes
-- =====================================================
DROP TABLE IF EXISTS `inventory_transactions`;
CREATE TABLE `inventory_transactions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `transaction_type` ENUM('add', 'remove') NOT NULL,
  `quantity` INT NOT NULL,
  `reason` ENUM('restock', 'sale', 'damage', 'return', 'adjustment', 'transfer') DEFAULT 'adjustment',
  `reference_type` VARCHAR(50) DEFAULT NULL COMMENT 'order, purchase_order, etc.',
  `reference_id` INT DEFAULT NULL,
  `notes` TEXT,
  `performed_by` INT DEFAULT NULL,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_performed_by` (`performed_by`),
  KEY `idx_timestamp` (`timestamp`),
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`performed_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: alerts
-- Description: System alerts and notifications
-- =====================================================
DROP TABLE IF EXISTS `alerts`;
CREATE TABLE `alerts` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `alert_type` ENUM('low_stock', 'out_of_stock', 'new_order', 'system', 'payment_failed') DEFAULT 'system',
  `severity` ENUM('info', 'warning', 'critical') DEFAULT 'info',
  `title` VARCHAR(255) NOT NULL,
  `message` TEXT,
  `product_id` INT DEFAULT NULL,
  `order_id` INT DEFAULT NULL,
  `is_read` TINYINT(1) DEFAULT 0,
  `is_dismissed` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_alert_type` (`alert_type`),
  KEY `idx_severity` (`severity`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_order_id` (`order_id`),
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: settings
-- Description: Application settings and configuration
-- =====================================================
DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `store_name` VARCHAR(150) DEFAULT 'TechTrack',
  `store_address` TEXT,
  `email` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(100) DEFAULT NULL,
  `business_hours` VARCHAR(100) DEFAULT NULL,
  `currency` VARCHAR(10) DEFAULT 'PHP',
  `currency_symbol` VARCHAR(10) DEFAULT '₱',
  `tax_rate` DECIMAL(5,2) DEFAULT 12.00,
  `include_tax` TINYINT(1) DEFAULT 1,
  `theme` ENUM('light', 'dark') DEFAULT 'light',
  `primary_color` VARCHAR(20) DEFAULT '#3B82F6',
  `logo_url` VARCHAR(255) DEFAULT NULL,
  `favicon_url` VARCHAR(255) DEFAULT NULL,
  `store_lat` DECIMAL(10,6) DEFAULT NULL,
  `store_lng` DECIMAL(10,6) DEFAULT NULL,
  `low_stock_threshold` INT DEFAULT 5,
  `critical_stock_threshold` INT DEFAULT 2,
  `auto_reorder` TINYINT(1) DEFAULT 0,
  `profit_margin` DECIMAL(5,2) DEFAULT 30.00,
  `receipt_header` VARCHAR(255) DEFAULT NULL,
  `receipt_footer` VARCHAR(255) DEFAULT NULL,
  `auto_print_receipt` TINYINT(1) DEFAULT 0,
  `track_serial` TINYINT(1) DEFAULT 0,
  `enable_loyalty` TINYINT(1) DEFAULT 0,
  `loyalty_points_rate` DECIMAL(5,2) DEFAULT 1.00 COMMENT 'Points per currency unit spent',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: product_reviews
-- Description: Customer product reviews and ratings
-- =====================================================
DROP TABLE IF EXISTS `product_reviews`;
CREATE TABLE `product_reviews` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `customer_id` INT DEFAULT NULL,
  `user_id` INT DEFAULT NULL,
  `rating` INT NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `title` VARCHAR(200) DEFAULT NULL,
  `comment` TEXT,
  `is_verified_purchase` TINYINT(1) DEFAULT 0,
  `is_approved` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_rating` (`rating`),
  KEY `idx_is_approved` (`is_approved`),
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: carts
-- Description: Shopping cart items for customers
-- =====================================================
DROP TABLE IF EXISTS `carts`;
CREATE TABLE `carts` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT DEFAULT NULL,
  `session_id` VARCHAR(100) DEFAULT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_session_id` (`session_id`),
  KEY `idx_product_id` (`product_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: wishlists
-- Description: Customer wishlists
-- =====================================================
DROP TABLE IF EXISTS `wishlists`;
CREATE TABLE `wishlists` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_product` (`user_id`, `product_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_product_id` (`product_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Table: payment_transactions
-- Description: Payment transaction logs
-- =====================================================
DROP TABLE IF EXISTS `payment_transactions`;
CREATE TABLE `payment_transactions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `transaction_id` VARCHAR(100) DEFAULT NULL,
  `payment_method` VARCHAR(50) NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `status` ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  `gateway_response` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_transaction_id` (`transaction_id`),
  KEY `idx_status` (`status`),
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- Insert Default Data
-- =====================================================

-- Insert default settings
INSERT INTO `settings` (`id`, `store_name`, `store_address`, `email`, `phone`, `business_hours`, `currency`, `tax_rate`, `theme`, `primary_color`, `low_stock_threshold`, `critical_stock_threshold`, `profit_margin`, `include_tax`, `receipt_header`, `receipt_footer`, `auto_print_receipt`) VALUES
(1, 'TechTrack Computer Shop', '123 Tech Street, Calapan City, Oriental Mindoro', 'info@techtrack.com', '+63 912 345 6789', 'Mon-Sat: 9AM-6PM', 'PHP', 12.00, 'light', '#3B82F6', 5, 2, 30.00, 1, 'Thank you for shopping with TechTrack!', 'Visit us at techtrack.com | Follow us on social media', 1);

-- Insert default admin user (password: admin123 - should be hashed in production)
INSERT INTO `users` (`name`, `email`, `password`, `role`, `phone`, `avatar`, `status`) VALUES
('Admin User', 'admin@techtrack.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '+63 912 345 6789', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin', 'active'),
('John Cashier', 'cashier@techtrack.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'cashier', '+63 912 345 6790', 'https://api.dicebear.com/7.x/avataaars/svg?seed=John', 'active'),
('Maria Santos', 'maria@techtrack.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'cashier', '+63 912 345 6791', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria', 'active'),
('Customer User', 'customer@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '+63 912 345 6792', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Customer', 'active');

-- Insert sample products
INSERT INTO `products` (`name`, `sku`, `category`, `brand`, `description`, `price`, `sale_price`, `stock`, `featured`, `is_new`, `rating`, `review_count`) VALUES
('Gaming Desktop RTX 4060', 'DESK-001', 'Desktop', 'TechBuild', 'High-performance gaming desktop with RTX 4060, Intel i5-13400F, 16GB RAM, 512GB NVMe SSD', 65999.00, 62999.00, 12, 1, 1, 4.80, 24),
('Gaming Laptop ROG', 'LAP-001', 'Laptop', 'ASUS', 'ASUS ROG Strix G16 - Intel i7-13650HX, RTX 4060, 16GB RAM, 512GB SSD, 16" 165Hz', 85999.00, 82999.00, 8, 1, 1, 4.70, 18),
('Mechanical Keyboard RGB', 'KB-001', 'Peripherals', 'Logitech', 'Logitech G Pro X Mechanical Gaming Keyboard - RGB, Hot-Swappable', 6999.00, NULL, 25, 1, 0, 4.60, 42),
('Wireless Gaming Mouse', 'MOUSE-001', 'Peripherals', 'Razer', 'Razer DeathAdder V3 Pro - Wireless, 30K DPI, 90 Hour Battery', 7999.00, 7499.00, 30, 1, 1, 4.50, 35),
('27" Gaming Monitor', 'MON-001', 'Monitors', 'LG', 'LG UltraGear 27" 1440p 165Hz IPS Gaming Monitor', 18999.00, NULL, 15, 1, 0, 4.70, 28),
('USB-C Hub', 'ACC-001', 'Accessories', 'Anker', 'Anker 7-in-1 USB-C Hub - HDMI, USB 3.0, SD Card Reader', 2499.00, 2199.00, 50, 0, 1, 4.40, 67),
('Gaming Headset', 'AUDIO-001', 'Peripherals', 'HyperX', 'HyperX Cloud II - 7.1 Surround Sound, Noise Cancelling Mic', 4999.00, NULL, 20, 0, 0, 4.50, 52),
('External SSD 1TB', 'STOR-001', 'Storage', 'Samsung', 'Samsung T7 Portable SSD 1TB - USB 3.2 Gen 2, 1050MB/s', 5999.00, 5699.00, 35, 0, 1, 4.80, 89);

-- Insert product images
INSERT INTO `product_images` (`product_id`, `image_url`, `is_main`, `sort_order`) VALUES
(1, 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800', 1, 1),
(2, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800', 1, 1),
(3, 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800', 1, 1),
(4, 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800', 1, 1),
(5, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800', 1, 1),
(6, 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800', 1, 1),
(7, 'https://images.unsplash.com/photo-1599669454699-248893623440?w=800', 1, 1),
(8, 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=800', 1, 1);

-- Insert sample customers
INSERT INTO `customers` (`name`, `email`, `phone`, `total_orders`, `total_spent`, `is_vip`) VALUES
('Anna Reyes', 'anna.reyes@example.com', '+63 917 123 4567', 5, 125000.00, 1),
('Carlos Martinez', 'carlos.m@example.com', '+63 918 234 5678', 3, 45000.00, 0),
('Diana Santos', 'diana.s@example.com', '+63 919 345 6789', 8, 185000.00, 1);

-- =====================================================
-- Create Indexes for Performance
-- =====================================================
CREATE INDEX idx_products_search ON products(name, sku, brand, category);
CREATE INDEX idx_orders_date_status ON orders(created_at, status);
CREATE INDEX idx_inventory_date ON inventory_transactions(timestamp, product_id);

-- =====================================================
-- Create Views for Reporting
-- =====================================================

-- View: Low Stock Products
CREATE OR REPLACE VIEW `view_low_stock_products` AS
SELECT 
    p.id,
    p.name,
    p.sku,
    p.category,
    p.brand,
    p.stock,
    p.low_stock_threshold,
    p.price,
    (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
FROM products p
WHERE p.stock <= p.low_stock_threshold AND p.is_active = 1
ORDER BY p.stock ASC;

-- View: Order Summary with Customer Details
CREATE OR REPLACE VIEW `view_order_summary` AS
SELECT 
    o.id,
    o.order_code,
    o.customer_name,
    o.customer_email,
    o.total,
    o.payment_status,
    o.status,
    o.order_type,
    o.created_at,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id
ORDER BY o.created_at DESC;

-- View: Best Selling Products
CREATE OR REPLACE VIEW `view_best_selling_products` AS
SELECT 
    p.id,
    p.name,
    p.sku,
    p.category,
    p.brand,
    p.price,
    SUM(oi.quantity) as total_sold,
    SUM(oi.subtotal) as total_revenue,
    COUNT(DISTINCT oi.order_id) as order_count
FROM products p
INNER JOIN order_items oi ON p.id = oi.product_id
GROUP BY p.id
ORDER BY total_sold DESC;

-- =====================================================
-- Create Triggers
-- =====================================================

DELIMITER $$

-- Trigger: Update product rating after review
CREATE TRIGGER after_review_insert
AFTER INSERT ON product_reviews
FOR EACH ROW
BEGIN
    UPDATE products p
    SET 
        rating = (SELECT AVG(rating) FROM product_reviews WHERE product_id = NEW.product_id AND is_approved = 1),
        review_count = (SELECT COUNT(*) FROM product_reviews WHERE product_id = NEW.product_id AND is_approved = 1)
    WHERE p.id = NEW.product_id;
END$$

-- Trigger: Update inventory after order item insert
CREATE TRIGGER after_order_item_insert
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    -- Reduce stock
    UPDATE products 
    SET stock = stock - NEW.quantity 
    WHERE id = NEW.product_id;
    
    -- Log inventory transaction
    INSERT INTO inventory_transactions (product_id, transaction_type, quantity, reason, reference_type, reference_id)
    VALUES (NEW.product_id, 'remove', NEW.quantity, 'sale', 'order', NEW.order_id);
    
    -- Create alert if stock is low
    IF (SELECT stock FROM products WHERE id = NEW.product_id) <= (SELECT low_stock_threshold FROM products WHERE id = NEW.product_id) THEN
        INSERT INTO alerts (alert_type, severity, title, message, product_id)
        SELECT 'low_stock', 'warning', 
               CONCAT('Low Stock Alert: ', name), 
               CONCAT('Product ', name, ' (SKU: ', sku, ') stock is low: ', stock, ' units remaining'),
               id
        FROM products WHERE id = NEW.product_id;
    END IF;
END$$

-- Trigger: Update customer statistics after order
CREATE TRIGGER after_order_complete
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF NEW.payment_status = 'paid' AND OLD.payment_status != 'paid' AND NEW.customer_id IS NOT NULL THEN
        UPDATE customers
        SET 
            total_orders = total_orders + 1,
            total_spent = total_spent + NEW.total,
            last_order_date = NEW.created_at
        WHERE id = NEW.customer_id;
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- Create Stored Procedures
-- =====================================================

DELIMITER $$

-- Procedure: Get Sales Report by Date Range
CREATE PROCEDURE sp_get_sales_report(
    IN start_date DATE,
    IN end_date DATE
)
BEGIN
    SELECT 
        DATE(o.created_at) as sale_date,
        COUNT(o.id) as order_count,
        SUM(o.subtotal) as subtotal,
        SUM(o.tax) as tax,
        SUM(o.shipping) as shipping,
        SUM(o.discount) as discount,
        SUM(o.total) as total_sales,
        AVG(o.total) as avg_order_value
    FROM orders o
    WHERE DATE(o.created_at) BETWEEN start_date AND end_date
    AND o.payment_status = 'paid'
    GROUP BY DATE(o.created_at)
    ORDER BY sale_date DESC;
END$$

-- Procedure: Restock Product
CREATE PROCEDURE sp_restock_product(
    IN p_product_id INT,
    IN p_quantity INT,
    IN p_notes TEXT,
    IN p_user_id INT
)
BEGIN
    -- Update stock
    UPDATE products 
    SET stock = stock + p_quantity 
    WHERE id = p_product_id;
    
    -- Log transaction
    INSERT INTO inventory_transactions 
    (product_id, transaction_type, quantity, reason, notes, performed_by)
    VALUES 
    (p_product_id, 'add', p_quantity, 'restock', p_notes, p_user_id);
    
    SELECT 'Product restocked successfully' as message;
END$$

DELIMITER ;

-- =====================================================
-- Grant Permissions (adjust as needed)
-- =====================================================
-- GRANT ALL PRIVILEGES ON vuetechtrack_db.* TO 'your_user'@'localhost';
-- FLUSH PRIVILEGES;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- =====================================================
-- End of SQL Schema
-- =====================================================
