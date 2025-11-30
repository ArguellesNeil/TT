const pool = require('./db');

async function test() {
    try {
        console.log('Testing /all endpoint query...');

        const limit = 100;
        const offset = 0;

        const [reviews] = await pool.query(`
      SELECT 
        pr.*
      FROM product_reviews pr
      ORDER BY pr.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `);

        console.log('✓ Query successful');
        console.log('Reviews found:', reviews.length);
        console.log('\nFirst review:', JSON.stringify(reviews[0], null, 2));

        process.exit(0);
    } catch (error) {
        console.error('✗ Error:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

test();