const pool = require('./db');

async function run(userId) {
    try {
        const [orders] = await pool.execute(`SELECT SUM(total) as total_spent FROM orders WHERE customer_id = ? AND status IN ('delivered', 'completed')`, [userId]);
        console.log('orders sum', orders);
        const totalSpent = (orders[0] && orders[0].total_spent) || 0;
        console.log('totalSpent', totalSpent);
        const earnedPoints = Math.floor(totalSpent / 100);
        console.log('earnedPoints', earnedPoints);

        const [redeemed] = await pool.execute(`SELECT COALESCE(SUM(points_spent), 0) as redeemed FROM redeemed_vouchers WHERE user_id = ?`, [userId]);
        console.log('redeemed', redeemed);

        const redeemedPoints = (redeemed[0] && redeemed[0].redeemed) || 0;
        const availablePoints = Math.max(0, earnedPoints - redeemedPoints);

        let tierLevel = 'Bronze';
        if (totalSpent >= 100000) tierLevel = 'Platinum';
        else if (totalSpent >= 50000) tierLevel = 'Gold';
        else if (totalSpent >= 10000) tierLevel = 'Silver';

        const [result] = await pool.execute(`INSERT INTO user_rewards (user_id, total_points, available_points, redeemed_points, total_spent, tier_level) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE total_points = VALUES(total_points), available_points = VALUES(available_points), redeemed_points = VALUES(redeemed_points), total_spent = VALUES(total_spent), tier_level = VALUES(tier_level)`, [userId, earnedPoints, availablePoints, redeemedPoints, totalSpent, tierLevel]);
        console.log('insert result', result);

        process.exit(0);
    } catch (err) {
        console.error('Error', err);
        process.exit(1);
    }
}

const userId = process.argv[2];
if (!userId) {
    console.log('Usage: node debug-calc.js <userId>');
    process.exit(1);
}

run(userId);