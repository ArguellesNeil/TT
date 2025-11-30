// Create email_verifications table
require('dotenv').config();
const pool = require('./db');

async function createTable() {
    console.log('\n🔧 Creating email_verifications table...\n');

    const createTableSQL = `
        CREATE TABLE IF NOT EXISTS email_verifications (
            id INT NOT NULL AUTO_INCREMENT,
            email VARCHAR(100) NOT NULL,
            verification_code VARCHAR(6) NOT NULL,
            expires_at TIMESTAMP NOT NULL,
            is_used TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_email (email),
            KEY idx_code (verification_code),
            KEY idx_expires (expires_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
    `;

    try {
        await pool.execute(createTableSQL);
        console.log('✅ Table email_verifications created successfully!');

        // Check if table exists
        const [tables] = await pool.execute("SHOW TABLES LIKE 'email_verifications'");
        console.log('\n📊 Table check:', tables.length > 0 ? '✅ EXISTS' : '❌ NOT FOUND');

        // Show table structure
        const [structure] = await pool.execute('DESCRIBE email_verifications');
        console.log('\n📋 Table Structure:');
        console.table(structure);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating table:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    }
}

createTable();