const pool = require('./db');

async function fixStatusEnum() {
    try {
        console.log('Adding "completed" to status ENUM...');

        await pool.execute(
            "ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled') DEFAULT 'pending'"
        );

        console.log('✓ Successfully added "completed" to status ENUM');

        // Verify the change
        const [rows] = await pool.execute('DESCRIBE orders');
        const statusField = rows.find(r => r.Field === 'status');
        console.log('\nStatus column type:', statusField.Type);

        process.exit(0);
    } catch (error) {
        console.error('ERROR:', error.message);
        process.exit(1);
    }
}

fixStatusEnum();