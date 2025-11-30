const pool = require('../db');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    const connection = await pool.getConnection();
    try {
        console.log('Running orders table migration...');

        const migrationPath = path.join(__dirname, 'add_order_fields.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        // Split by semicolon and execute each statement
        const statements = sql.split(';').filter(stmt => stmt.trim());

        for (const statement of statements) {
            if (statement.trim()) {
                await connection.query(statement);
            }
        }

        console.log('✓ Migration completed successfully!');
        console.log('✓ Orders table now supports:');
        console.log('  - shipping_method (for tracking shipping type)');
        console.log('  - estimated_delivery (for delivery estimates)');
        console.log('  - payment_response (for PayMongo data)');
        console.log('  - status "completed" (for POS transactions)');

    } catch (error) {
        console.error('✗ Migration failed:', error.message);
        throw error;
    } finally {
        connection.release();
        await pool.end();
    }
}

runMigration().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});