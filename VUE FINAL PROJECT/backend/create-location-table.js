// Create user_locations table
require('dotenv').config();
const pool = require('./db');

async function createLocationTable() {
    console.log('\n🔧 Creating user_locations table...\n');

    const createTableSQL = `
        CREATE TABLE IF NOT EXISTS user_locations (
            id INT NOT NULL AUTO_INCREMENT,
            user_id INT NULL,
            session_id VARCHAR(255) NULL,
            latitude DECIMAL(10, 8) NOT NULL,
            longitude DECIMAL(11, 8) NOT NULL,
            address TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_user_id (user_id),
            KEY idx_session_id (session_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
    `;

    try {
        await pool.execute(createTableSQL);
        console.log('✅ Table user_locations created successfully!');

        // Check if table exists
        const [tables] = await pool.execute("SHOW TABLES LIKE 'user_locations'");
        console.log('\n📊 Table check:', tables.length > 0 ? '✅ EXISTS' : '❌ NOT FOUND');

        // Show table structure
        const [structure] = await pool.execute('DESCRIBE user_locations');
        console.log('\n📋 Table Structure:');
        console.table(structure);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating table:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    }
}

createLocationTable();