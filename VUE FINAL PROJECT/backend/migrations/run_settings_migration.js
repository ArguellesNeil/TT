const mysql = require('mysql2/promise');
require('dotenv').config();

async function createSettingsTable() {
    console.log('Creating system_settings table...');

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASS || '',
        database: process.env.DB_NAME || 'techtrack_db'
    });

    try {
        // Create system_settings table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS system_settings (
              id INT AUTO_INCREMENT PRIMARY KEY,
              setting_key VARCHAR(100) NOT NULL UNIQUE,
              setting_value TEXT,
              setting_type VARCHAR(50) DEFAULT 'string',
              description TEXT,
              category VARCHAR(50),
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              INDEX idx_setting_key (setting_key),
              INDEX idx_category (category)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✓ system_settings table created');

        // Insert default settings
        const settings = [
            ['storeName', 'TechTrack Store', 'string', 'Store name', 'general'],
            ['storeTagline', 'Your Technology Partner', 'string', 'Store tagline', 'general'],
            ['email', 'info@techtrack.com', 'string', 'Store email', 'general'],
            ['phone', '+63 123 456 7890', 'string', 'Store phone', 'general'],
            ['currency', 'PHP', 'string', 'Currency code', 'general'],
            ['address', '', 'string', 'Full store address', 'general'],
            ['location_public', '', 'string', 'Public location display', 'general'],
            ['logo', '', 'string', 'Store logo (base64 or URL)', 'branding'],
            ['favicon', '', 'string', 'Site favicon (base64 or URL)', 'branding'],
            ['taxRate', '12', 'number', 'Tax rate percentage', 'business'],
            ['shippingFee', '100', 'number', 'Standard shipping fee', 'business'],
            ['freeShippingThreshold', '5000', 'number', 'Minimum order for free shipping', 'business'],
            ['lowStockThreshold', '10', 'number', 'Low stock alert threshold', 'business'],
            ['emailNotifications', 'true', 'boolean', 'Enable email notifications', 'notifications'],
            ['orderNotifications', 'true', 'boolean', 'Enable order notifications', 'notifications'],
            ['lowStockAlerts', 'true', 'boolean', 'Enable low stock alerts', 'notifications'],
            ['customerReviewAlerts', 'true', 'boolean', 'Enable customer review alerts', 'notifications'],
            ['productsPerPage', '12', 'number', 'Products per page', 'display'],
            ['enableWishlist', 'true', 'boolean', 'Enable wishlist feature', 'display'],
            ['enableReviews', 'true', 'boolean', 'Enable product reviews', 'display'],
            ['showStockCount', 'true', 'boolean', 'Show stock count to customers', 'display'],
            ['requireEmailVerification', 'false', 'boolean', 'Require email verification', 'security'],
            ['enableTwoFactor', 'false', 'boolean', 'Enable two-factor authentication', 'security'],
            ['sessionTimeout', '60', 'number', 'Session timeout in minutes', 'security'],
            ['facebook', '', 'string', 'Facebook page URL', 'social'],
            ['twitter', '', 'string', 'Twitter profile URL', 'social'],
            ['instagram', '', 'string', 'Instagram account URL', 'social'],
            ['linkedin', '', 'string', 'LinkedIn page URL', 'social']
        ];

        for (const [key, value, type, desc, cat] of settings) {
            await connection.execute(
                `INSERT INTO system_settings (setting_key, setting_value, setting_type, description, category) 
                 VALUES (?, ?, ?, ?, ?) 
                 ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`, [key, value, type, desc, cat]
            );
        }

        console.log('✓ Default settings inserted');
        console.log('✓ System settings table created successfully!');

    } catch (error) {
        console.error('Error creating system_settings table:', error);
        throw error;
    } finally {
        await connection.end();
    }
}

createSettingsTable()
    .then(() => process.exit(0))
    .catch(err => {
        console.error(err);
        process.exit(1);
    });