-- Categories table for managing product categories
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default categories
INSERT IGNORE INTO `categories` (`name`, `description`) VALUES
('Desktop', 'Desktop computers and workstations'),
('Laptop', 'Portable laptops and notebooks'),
('Accessories', 'Computer accessories and peripherals'),
('Components', 'PC components and parts'),
('Peripherals', 'Input and output devices'),
('Monitors', 'Display screens and monitors'),
('Audio', 'Audio equipment and speakers'),
('Furniture', 'Computer furniture and desks'),
('Software', 'Software and licenses'),
('Networking', 'Network equipment and routers');
