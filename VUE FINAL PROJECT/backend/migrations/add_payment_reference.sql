-- Add payment_reference column to orders table for PayMongo integration
-- Check if columns exist first, then add them

-- Add payment_reference column
SET @column_exists = (
  SELECT COUNT(*) 
  FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'techtrack_db' 
  AND TABLE_NAME = 'orders' 
  AND COLUMN_NAME = 'payment_reference'
);

SET @sql = IF(@column_exists = 0, 
  'ALTER TABLE orders ADD COLUMN payment_reference VARCHAR(255) NULL AFTER payment_method',
  'SELECT "Column payment_reference already exists" AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add payment_response column
SET @column_exists = (
  SELECT COUNT(*) 
  FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'techtrack_db' 
  AND TABLE_NAME = 'orders' 
  AND COLUMN_NAME = 'payment_response'
);

SET @sql = IF(@column_exists = 0, 
  'ALTER TABLE orders ADD COLUMN payment_response TEXT NULL AFTER payment_reference',
  'SELECT "Column payment_response already exists" AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add index for faster lookups (ignore if exists)
CREATE INDEX idx_payment_reference ON orders(payment_reference);
