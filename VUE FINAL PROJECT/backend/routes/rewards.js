const express = require('express');
const router = express.Router();
const pool = require('../db');

// Generate unique voucher code
function generateVoucherCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'TT-';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Get user rewards and points
router.get('/:userId', async(req, res) => {
    try {
        const userId = req.params.userId;

        // Get or create user rewards record
        let [rewards] = await pool.execute(
            'SELECT * FROM user_rewards WHERE user_id = ?', [userId]
        );

        if (rewards.length === 0) {
            // Create new rewards record
            await pool.execute(
                'INSERT INTO user_rewards (user_id, total_points, available_points) VALUES (?, 0, 0)', [userId]
            );
            rewards = [{ user_id: userId, total_points: 0, available_points: 0, redeemed_points: 0 }];
        }

        // Get redeemed vouchers
        const [vouchers] = await pool.execute(
            'SELECT * FROM redeemed_vouchers WHERE user_id = ? ORDER BY created_at DESC', [userId]
        );

        // Get points history
        const [history] = await pool.execute(
            'SELECT * FROM points_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [userId]
        );

        res.json({
            rewards: rewards[0],
            vouchers,
            history
        });
    } catch (error) {
        console.error('Get rewards error:', error);
        res.status(500).json({ error: 'Failed to get rewards' });
    }
});

// Calculate points from orders and update
router.post('/:userId/calculate', async(req, res) => {
    try {
        const userId = req.params.userId;

        // Get all completed/delivered orders for this user
        const [orders] = await pool.execute(
            `SELECT SUM(total) as total_spent 
       FROM orders 
       WHERE customer_id = ? AND status IN ('delivered', 'completed')`, [userId]
        );

        const totalSpent = (orders[0] && orders[0].total_spent) || 0;
        const earnedPoints = Math.floor(totalSpent / 100); // 1 point per ₱100

        // Get redeemed points
        const [redeemed] = await pool.execute(
            'SELECT COALESCE(SUM(points_spent), 0) as redeemed FROM redeemed_vouchers WHERE user_id = ?', [userId]
        );

        const redeemedPoints = (redeemed[0] && redeemed[0].redeemed) || 0;
        const availablePoints = Math.max(0, earnedPoints - redeemedPoints);

        // Calculate tier level based on total spent
        let tierLevel = 'Bronze';
        if (totalSpent >= 100000) tierLevel = 'Platinum';
        else if (totalSpent >= 50000) tierLevel = 'Gold';
        else if (totalSpent >= 10000) tierLevel = 'Silver';

        // Update user rewards with tier
        await pool.execute(
            `INSERT INTO user_rewards (user_id, total_points, available_points, redeemed_points, total_spent, tier_level) 
       VALUES (?, ?, ?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE 
       total_points = VALUES(total_points),
       available_points = VALUES(available_points),
       redeemed_points = VALUES(redeemed_points),
       total_spent = VALUES(total_spent),
       tier_level = VALUES(tier_level)`, [userId, earnedPoints, availablePoints, redeemedPoints, totalSpent, tierLevel]
        );

        res.json({
            total_points: earnedPoints,
            available_points: availablePoints,
            redeemed_points: redeemedPoints,
            total_spent: totalSpent,
            tier_level: tierLevel
        });
    } catch (error) {
        console.error('Calculate points error:', error);
        res.status(500).json({ error: 'Failed to calculate points' });
    }
});

// Redeem a reward
router.post('/:userId/redeem', async(req, res) => {
    try {
        const userId = req.params.userId;
        const { reward_type, reward_name, reward_value, points_cost } = req.body;

        // Check if user has enough points
        const [rewards] = await pool.execute(
            'SELECT available_points FROM user_rewards WHERE user_id = ?', [userId]
        );

        if (!rewards[0] || rewards[0].available_points < points_cost) {
            return res.status(400).json({ error: 'Insufficient points' });
        }

        // Generate voucher code
        let voucherCode;
        let attempts = 0;
        while (attempts < 10) {
            voucherCode = generateVoucherCode();
            const [existing] = await pool.execute(
                'SELECT id FROM redeemed_vouchers WHERE voucher_code = ?', [voucherCode]
            );
            if (existing.length === 0) break;
            attempts++;
        }

        if (!voucherCode) {
            return res.status(500).json({ error: 'Failed to generate voucher code' });
        }

        // Set expiration (30 days from now)
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);

        // Create redeemed voucher
        await pool.execute(
            `INSERT INTO redeemed_vouchers 
       (user_id, reward_type, reward_name, reward_value, points_spent, voucher_code, expires_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`, [userId, reward_type, reward_name, reward_value, points_cost, voucherCode, expiresAt]
        );

        // Update user points
        await pool.execute(
            `UPDATE user_rewards 
       SET available_points = available_points - ?, 
           redeemed_points = redeemed_points + ?
       WHERE user_id = ?`, [points_cost, points_cost, userId]
        );

        // Add to points history
        await pool.execute(
            'INSERT INTO points_history (user_id, points, type, description) VALUES (?, ?, ?, ?)', [userId, -points_cost, 'spent', `Redeemed: ${reward_name}`]
        );

        res.json({
            success: true,
            voucher_code: voucherCode,
            expires_at: expiresAt
        });
    } catch (error) {
        console.error('Redeem reward error:', error);
        res.status(500).json({ error: 'Failed to redeem reward' });
    }
});

// Get user's available vouchers
router.get('/:userId/vouchers', async(req, res) => {
    try {
        const userId = req.params.userId;

        const [vouchers] = await pool.execute(
            `SELECT * FROM redeemed_vouchers 
       WHERE user_id = ? AND is_used = FALSE 
       AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY created_at DESC`, [userId]
        );

        res.json(vouchers);
    } catch (error) {
        console.error('Get vouchers error:', error);
        res.status(500).json({ error: 'Failed to get vouchers' });
    }
});

// Apply voucher to order
router.post('/voucher/apply', async(req, res) => {
    try {
        const { voucher_code, user_id } = req.body;

        // Get voucher
        const [vouchers] = await pool.execute(
            `SELECT * FROM redeemed_vouchers 
       WHERE voucher_code = ? AND user_id = ? AND is_used = FALSE
       AND (expires_at IS NULL OR expires_at > NOW())`, [voucher_code, user_id]
        );

        if (vouchers.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired voucher code' });
        }

        res.json({
            valid: true,
            voucher: vouchers[0]
        });
    } catch (error) {
        console.error('Apply voucher error:', error);
        res.status(500).json({ error: 'Failed to apply voucher' });
    }
});

// Mark voucher as used
router.post('/voucher/use', async(req, res) => {
    try {
        const { voucher_code, order_id } = req.body;

        await pool.execute(
            'UPDATE redeemed_vouchers SET is_used = TRUE, used_at = NOW(), order_id = ? WHERE voucher_code = ?', [order_id, voucher_code]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Use voucher error:', error);
        res.status(500).json({ error: 'Failed to mark voucher as used' });
    }
});

// Award points for order
router.post('/award-points', async(req, res) => {
    try {
        const { user_id, order_id, order_total } = req.body;

        const points = Math.floor(order_total / 100);

        // Update user rewards and total spent
        await pool.execute(
            `INSERT INTO user_rewards (user_id, total_points, available_points, total_spent) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE 
       total_points = total_points + VALUES(total_points),
       available_points = available_points + VALUES(available_points),
       total_spent = total_spent + VALUES(total_spent)`, [user_id, points, points, order_total]
        );

        // Calculate and update tier
        const [rewards] = await pool.execute(
            'SELECT total_spent FROM user_rewards WHERE user_id = ?', [user_id]
        );

        if (rewards.length > 0) {
            const totalSpent = parseFloat(rewards[0].total_spent);
            let tier = 'Bronze';
            if (totalSpent >= 100000) tier = 'Platinum';
            else if (totalSpent >= 50000) tier = 'Gold';
            else if (totalSpent >= 10000) tier = 'Silver';

            await pool.execute(
                'UPDATE user_rewards SET tier_level = ? WHERE user_id = ?', [tier, user_id]
            );
        }

        // Add to history
        await pool.execute(
            'INSERT INTO points_history (user_id, points, type, description, order_id) VALUES (?, ?, ?, ?, ?)', [user_id, points, 'earned', `Earned from order #${order_id}`, order_id]
        );

        res.json({ points_awarded: points });
    } catch (error) {
        console.error('Award points error:', error);
        res.status(500).json({ error: 'Failed to award points' });
    }
});

module.exports = router;