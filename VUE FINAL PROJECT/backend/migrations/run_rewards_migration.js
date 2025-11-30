const db = require('../db');
const pool = db.pool;

async function runMigration() {
    try {
        console.log('Creating rewards tables...');

        const fs = require('fs');
        const path = require('path');
        const sql = fs.readFileSync(path.join(__dirname, 'create_rewards_tables.sql'), 'utf8');

        const statements = sql.split(';').filter(s => s.trim());

        for (const statement of statements) {
            if (statement.trim()) {
                await pool.execute(statement);
            }
        }

        console.log('✓ Rewards tables created successfully');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

runMigration();