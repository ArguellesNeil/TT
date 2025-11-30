-- Safe migration: Only add columns if they don't exist
-- Run this in phpMyAdmin

-- Check and add shipping_method
SET @dbname = DATABASE();
SET @tablename = 'orders';
SET @columnname = 'shipping_method';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = @tablename
     AND table_schema = @dbname
     AND column_name = @columnname
  ) > 0,
  'SELECT "Column shipping_method already exists" AS message',
  'ALTER TABLE orders ADD COLUMN shipping_method VARCHAR(50) NULL AFTER shipping'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Check and add estimated_delivery
SET @columnname = 'estimated_delivery';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = @tablename
     AND table_schema = @dbname
     AND column_name = @columnname
  ) > 0,
  'SELECT "Column estimated_delivery already exists" AS message',
  'ALTER TABLE orders ADD COLUMN estimated_delivery VARCHAR(100) NULL AFTER shipping_method'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Check and add payment_response
SET @columnname = 'payment_response';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = @tablename
     AND table_schema = @dbname
     AND column_name = @columnname
  ) > 0,
  'SELECT "Column payment_response already exists" AS message',
  'ALTER TABLE orders ADD COLUMN payment_response TEXT NULL AFTER payment_reference'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Update status enum to include 'completed' (this is safe to run multiple times)
ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'processing', 'packed', 'shipped', 'delivered', 'completed', 'cancelled') DEFAULT 'pending';

SELECT 'Migration completed - all columns checked and updated' AS result;
