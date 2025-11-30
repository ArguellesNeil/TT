const pool = require('./db');

async function test() {
    try {
        console.log('Testing database connection...');
        const [result] = await pool.execute('SELECT 1');
        console.log('✓ Database connected');

        console.log('\nTesting reviews query...');
        const [reviews] = await pool.execute('SELECT * FROM product_reviews LIMIT 1');
        console.log('✓ Query successful');
        console.log('Reviews found:', reviews.length);

        process.exit(0);
    } catch (error) {
        console.error('✗ Error:', error.message);
        process.exit(1);
    }
}

test();