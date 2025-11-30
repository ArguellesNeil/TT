-- Add segregated address fields to user_profiles table
ALTER TABLE user_profiles
  ADD COLUMN street VARCHAR(255) DEFAULT NULL AFTER address,
  ADD COLUMN barangay VARCHAR(255) DEFAULT NULL AFTER street,
  ADD COLUMN city VARCHAR(255) DEFAULT NULL AFTER barangay,
  ADD COLUMN province VARCHAR(255) DEFAULT NULL AFTER city,
  ADD COLUMN postal_code VARCHAR(20) DEFAULT NULL AFTER province;

-- Optional: You can keep the old 'address' column for backward compatibility
-- or drop it if you want to fully migrate:
-- ALTER TABLE user_profiles DROP COLUMN address;
