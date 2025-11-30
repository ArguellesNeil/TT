const pool = require('./db');

async function debugOrders(userId) {
    console.log(`\n🔎 Checking orders for user ${userId}\n`);
    try {
        const [orders] = await pool.execute(
            `SELECT id, order_code, customer_id, customer_email, status, payment_status, total, created_at 
       FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20`, [userId]
        );

        if (orders.length === 0) {
            console.log('No orders found for this user.');
        } else {
            console.table(orders);
        }

        const [rewards] = await pool.execute(
            'SELECT * FROM user_rewards WHERE user_id = ?', [userId]
        );

        console.log('\nCurrent rewards record:');
        console.table(rewards);

        const [history] = await pool.execute(
            'SELECT id, points, type, description, order_id, created_at FROM points_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', [userId]
        );

        console.log('\nPoints history:');
        console.table(history);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit(0);
    }
}

const userId = process.argv[2];
if (!userId) {
    console.error('Usage: node debug-orders.js <userId>');
    process.exit(1);
}

debugOrders(userId);