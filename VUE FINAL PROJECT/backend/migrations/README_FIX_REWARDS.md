# REWARDS SYSTEM - DATABASE SETUP GUIDE

## ⚠️ CURRENT ISSUE
Your `user_rewards` table is **MISSING** these columns:
- `tier_level` (for Bronze/Silver/Gold/Platinum)
- `total_spent` (for tracking total spending)

## 🔧 SOLUTION - Choose ONE method:

### METHOD 1: Run ALTER TABLE (If table already has data)
```sql
-- Run this in phpMyAdmin SQL tab or MySQL:

ALTER TABLE user_rewards 
ADD COLUMN tier_level ENUM('Bronze', 'Silver', 'Gold', 'Platinum') DEFAULT 'Bronze' AFTER redeemed_points,
ADD COLUMN total_spent DECIMAL(10,2) DEFAULT 0.00 AFTER tier_level;

ALTER TABLE user_rewards ADD INDEX idx_tier_level (tier_level);
```

### METHOD 2: Drop and Recreate (If no important data)
```sql
-- ⚠️ WARNING: This will DELETE all existing rewards data!

DROP TABLE IF EXISTS points_history;
DROP TABLE IF EXISTS redeemed_vouchers;
DROP TABLE IF EXISTS user_rewards;

-- Then run: migrations/complete_rewards_system.sql
```

## 📋 STEPS TO FIX:

1. **Open phpMyAdmin** (http://localhost/phpmyadmin)
2. **Select your database** (techtrack_db or similar)
3. **Click SQL tab**
4. **Copy and paste** the ALTER TABLE commands from Method 1
5. **Click "Go"**
6. **Restart your backend server**

## ✅ VERIFY FIX:
Run this command after migration:
```bash
node check-rewards-tables.js
```

You should see:
```
✅ user_rewards table exists
✅ Tier system columns present
```

## 🎯 After Fix:
- Points will be automatically awarded when orders are "completed"
- Tier levels will auto-update based on spending
- Everything will work! 🎉
