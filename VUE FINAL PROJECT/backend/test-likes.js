const pool = require('./db');

async function test() {
    try {
        console.log('Testing likes_count column...');

        // Test 1: Check column exists
        const [cols] = await pool.query('SHOW COLUMNS FROM product_reviews LIKE "likes_count"');
        console.log('Column exists:', cols);

        // Test 2: Select explicitly
        const [explicit] = await pool.query('SELECT id, likes_count FROM product_reviews LIMIT 1');
        console.log('\nExplicit select:', explicit);

        // Test 3: Select with pr.*
        const [rows] = await pool.query('SELECT pr.*, u.name as user_name FROM product_reviews pr LEFT JOIN users u ON pr.user_id = u.id LIMIT 1');

        console.log('\nFirst review:');
        console.log(JSON.stringify(rows[0], null, 2));

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

test();