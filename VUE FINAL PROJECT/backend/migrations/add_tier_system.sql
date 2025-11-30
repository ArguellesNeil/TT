-- Add tier level and total spent tracking to user_rewards
ALTER TABLE user_rewards 
ADD COLUMN tier_level ENUM('Bronze', 'Silver', 'Gold', 'Platinum') DEFAULT 'Bronze' AFTER redeemed_points,
ADD COLUMN total_spent DECIMAL(10,2) DEFAULT 0.00 AFTER tier_level;

-- Add index for tier queries
ALTER TABLE user_rewards ADD INDEX idx_tier_level (tier_level);

-- Tier Requirements:
-- Bronze: ₱0 - ₱9,999 (default)
-- Silver: ₱10,000 - ₱49,999
-- Gold: ₱50,000 - ₱99,999
-- Platinum: ₱100,000+
