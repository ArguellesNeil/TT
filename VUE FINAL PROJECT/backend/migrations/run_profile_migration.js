const db = require('../db');

async function runMigration() {
    try {
        console.log('Creating user_profiles table...');

        const createTableSQL = `
      CREATE TABLE IF NOT EXISTS user_profiles (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL UNIQUE,
        full_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `;

        await db.query(createTableSQL);
        console.log('✓ user_profiles table created successfully');

        // Insert default profiles for existing users
        console.log('Creating default profiles for existing users...');
        const insertDefaultSQL = `
      INSERT INTO user_profiles (user_id, full_name, phone)
      SELECT id, name, NULL
      FROM users
      WHERE NOT EXISTS (
        SELECT 1 FROM user_profiles WHERE user_profiles.user_id = users.id
      )
    `;

        const result = await db.query(insertDefaultSQL);
        console.log(`✓ Created ${result.affectedRows} default profiles`);

        console.log('Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

runMigration();