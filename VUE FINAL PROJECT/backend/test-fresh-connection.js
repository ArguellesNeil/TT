const mysql = require('mysql2/promise');

async function test() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'techtrack_db'
    });

    try {
        console.log('Testing with fresh connection...\n');

        const [rows] = await connection.query('SELECT * FROM product_reviews LIMIT 1');
        console.log('Full row:', JSON.stringify(rows[0], null, 2));

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        await connection.end();
        process.exit(1);
    }
}

test();