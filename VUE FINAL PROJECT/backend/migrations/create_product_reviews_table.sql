-- =====================================================
-- Migration: Create product_reviews table
-- Description: Customer product reviews and ratings system
-- Date: 2025-11-26
-- =====================================================

-- Drop table if exists (be careful in production!)
DROP TABLE IF EXISTS `product_reviews`;

-- Create product_reviews table
CREATE TABLE `product_reviews` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `customer_id` INT DEFAULT NULL,
  `user_id` INT DEFAULT NULL,
  `rating` INT NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `title` VARCHAR(200) DEFAULT NULL,
  `comment` TEXT,
  `is_verified_purchase` TINYINT(1) DEFAULT 0,
  `is_approved` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_rating` (`rating`),
  KEY `idx_is_approved` (`is_approved`),
  CONSTRAINT `fk_review_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_review_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_review_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Create trigger to auto-update product rating
DROP TRIGGER IF EXISTS `update_product_rating_on_review`;

DELIMITER $$
CREATE TRIGGER `update_product_rating_on_review`
AFTER INSERT ON `product_reviews`
FOR EACH ROW
BEGIN
    UPDATE `products`
    SET 
        `rating` = (SELECT ROUND(AVG(rating), 1) FROM `product_reviews` WHERE `product_id` = NEW.product_id AND `is_approved` = 1),
        `review_count` = (SELECT COUNT(*) FROM `product_reviews` WHERE `product_id` = NEW.product_id AND `is_approved` = 1)
    WHERE `id` = NEW.product_id;
END$$
DELIMITER ;

-- Create trigger for updates
DROP TRIGGER IF EXISTS `update_product_rating_on_review_update`;

DELIMITER $$
CREATE TRIGGER `update_product_rating_on_review_update`
AFTER UPDATE ON `product_reviews`
FOR EACH ROW
BEGIN
    UPDATE `products`
    SET 
        `rating` = (SELECT ROUND(AVG(rating), 1) FROM `product_reviews` WHERE `product_id` = NEW.product_id AND `is_approved` = 1),
        `review_count` = (SELECT COUNT(*) FROM `product_reviews` WHERE `product_id` = NEW.product_id AND `is_approved` = 1)
    WHERE `id` = NEW.product_id;
END$$
DELIMITER ;

-- Create trigger for deletes
DROP TRIGGER IF EXISTS `update_product_rating_on_review_delete`;

DELIMITER $$
CREATE TRIGGER `update_product_rating_on_review_delete`
AFTER DELETE ON `product_reviews`
FOR EACH ROW
BEGIN
    UPDATE `products`
    SET 
        `rating` = COALESCE((SELECT ROUND(AVG(rating), 1) FROM `product_reviews` WHERE `product_id` = OLD.product_id AND `is_approved` = 1), 0),
        `review_count` = COALESCE((SELECT COUNT(*) FROM `product_reviews` WHERE `product_id` = OLD.product_id AND `is_approved` = 1), 0)
    WHERE `id` = OLD.product_id;
END$$
DELIMITER ;

-- Add rating and review_count columns to products table if they don't exist
ALTER TABLE `products` 
ADD COLUMN IF NOT EXISTS `rating` DECIMAL(3,1) DEFAULT 0.0,
ADD COLUMN IF NOT EXISTS `review_count` INT DEFAULT 0;

-- Success message
SELECT 'Product reviews table and triggers created successfully!' AS message;
