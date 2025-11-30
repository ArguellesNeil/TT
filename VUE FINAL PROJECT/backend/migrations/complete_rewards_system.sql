-- ========================================
-- COMPLETE REWARDS SYSTEM MIGRATION
-- Run this file to create all rewards tables
-- ========================================

-- Drop existing tables if you need to recreate (CAREFUL!)
-- DROP TABLE IF EXISTS points_history;
-- DROP TABLE IF EXISTS redeemed_vouchers;
-- DROP TABLE IF EXISTS user_rewards;

-- User Rewards Table (tracks points, tier, and spending)
CREATE TABLE IF NOT EXISTS user_rewards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_points INT DEFAULT 0 COMMENT 'Total points earned lifetime',
  available_points INT DEFAULT 0 COMMENT 'Points available to redeem',
  redeemed_points INT DEFAULT 0 COMMENT 'Points already spent',
  tier_level ENUM('Bronze', 'Silver', 'Gold', 'Platinum') DEFAULT 'Bronze' COMMENT 'Customer tier level',
  total_spent DECIMAL(10,2) DEFAULT 0.00 COMMENT 'Total money spent (for tier calculation)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user (user_id),
  INDEX idx_tier_level (tier_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Redeemed Vouchers Table (tracks what rewards user has redeemed)
CREATE TABLE IF NOT EXISTS redeemed_vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  reward_type VARCHAR(50) NOT NULL COMMENT 'discount, shipping, credit',
  reward_name VARCHAR(255) NOT NULL,
  reward_value DECIMAL(10,2) DEFAULT 0 COMMENT 'Discount % or credit amount',
  points_spent INT NOT NULL,
  voucher_code VARCHAR(50) UNIQUE NOT NULL COMMENT 'Unique voucher code (e.g., TT-ABC12345)',
  is_used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMP NULL,
  order_id INT NULL COMMENT 'Order where voucher was used',
  expires_at TIMESTAMP NULL COMMENT 'Voucher expiration (30 days)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  INDEX idx_user_voucher (user_id, is_used),
  INDEX idx_voucher_code (voucher_code),
  INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Points History Table (tracks point earning and spending transactions)
CREATE TABLE IF NOT EXISTS points_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  points INT NOT NULL COMMENT 'Positive for earned, negative for spent',
  type ENUM('earned', 'spent', 'expired') DEFAULT 'earned',
  description VARCHAR(255),
  order_id INT NULL COMMENT 'Related order if applicable',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  INDEX idx_user_points (user_id, created_at),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TIER REQUIREMENTS:
-- Bronze:   ₱0 - ₱9,999 (default)
-- Silver:   ₱10,000 - ₱49,999
-- Gold:     ₱50,000 - ₱99,999
-- Platinum: ₱100,000+
--
-- POINTS EARNING:
-- 1 point = ₱100 spent
-- Example: ₱5,000 order = 50 points
-- ========================================
