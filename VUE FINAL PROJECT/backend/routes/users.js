const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all users
router.get('/', async(req, res, next) => {
    try {
        // Get users with order statistics and address
        const [rows] = await pool.execute(`
            SELECT 
                u.id, 
                u.name, 
                u.email, 
                u.role, 
                u.status, 
                u.created_at,
                up.phone,
                up.street,
                up.barangay,
                up.city,
                up.province,
                up.postal_code,
                COUNT(DISTINCT o.id) as total_orders,
                COALESCE(SUM(o.total), 0) as total_spent
            FROM users u
            LEFT JOIN user_profiles up ON u.id = up.user_id
            LEFT JOIN orders o ON u.id = o.customer_id
            WHERE u.role = 'Customer'
            GROUP BY u.id, u.name, u.email, u.role, u.status, u.created_at, 
                     up.phone, up.street, up.barangay, up.city, up.province, up.postal_code
            ORDER BY u.id DESC
        `);
        res.json(rows);
    } catch (err) {
        next(err);
    }
});

// GET single user by id
router.get('/:id', async(req, res, next) => {
    try {
        const [rows] = await pool.execute(`
            SELECT 
                u.id, 
                u.name, 
                u.email, 
                u.role, 
                u.status, 
                u.created_at,
                up.phone,
                up.street,
                up.barangay,
                up.city,
                up.province,
                up.postal_code,
                COUNT(DISTINCT o.id) as total_orders,
                COALESCE(SUM(o.total), 0) as total_spent
            FROM users u
            LEFT JOIN user_profiles up ON u.id = up.user_id
            LEFT JOIN orders o ON u.id = o.customer_id
            WHERE u.id = ?
            GROUP BY u.id, u.name, u.email, u.role, u.status, u.created_at,
                     up.phone, up.street, up.barangay, up.city, up.province, up.postal_code
        `, [req.params.id]);

        if (!rows || rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('users GET /:id error:', err.message || err);
        next(err);
    }
});

// POST create
router.post('/', async(req, res, next) => {
    try {
        const { name, email, password, role } = req.body;
        // Basic validation
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Use default password if not provided (for customer creation from admin)
        const pwd = password || 'password123';
        const userRole = role || 'Customer';

        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, pwd, userRole]
        );
        const [rows] = await pool.execute('SELECT id, name, email, role, status, created_at FROM users WHERE id=?', [result.insertId]);
        res.status(201).json(rows[0]);
    } catch (err) {
        // Handle duplicate email
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        next(err);
    }
});

// PUT update
router.put('/:id', async(req, res, next) => {
    try {
        const { name, email, role, status, phone, street, barangay, city, province, postal_code } = req.body;

        // Basic validation
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Build dynamic update query based on provided fields
        const updates = [];
        const values = [];

        if (name) {
            updates.push('name=?');
            values.push(name);
        }
        if (email) {
            updates.push('email=?');
            values.push(email);
        }
        if (role) {
            updates.push('role=?');
            values.push(role);
        }
        if (status) {
            updates.push('status=?');
            values.push(status);
        }

        values.push(req.params.id);

        await pool.execute(
            `UPDATE users SET ${updates.join(', ')} WHERE id=?`,
            values
        );

        // Update or insert user profile with address and phone fields
        const hasProfileData = phone || street || barangay || city || province || postal_code;
        if (hasProfileData) {
            const [profileCheck] = await pool.execute(
                'SELECT id FROM user_profiles WHERE user_id = ?', [req.params.id]
            );

            if (profileCheck.length > 0) {
                // Update existing profile
                const profileUpdates = [];
                const profileValues = [];

                if (phone !== undefined) {
                    profileUpdates.push('phone=?');
                    profileValues.push(phone);
                }
                if (street !== undefined) {
                    profileUpdates.push('street=?');
                    profileValues.push(street);
                }
                if (barangay !== undefined) {
                    profileUpdates.push('barangay=?');
                    profileValues.push(barangay);
                }
                if (city !== undefined) {
                    profileUpdates.push('city=?');
                    profileValues.push(city);
                }
                if (province !== undefined) {
                    profileUpdates.push('province=?');
                    profileValues.push(province);
                }
                if (postal_code !== undefined) {
                    profileUpdates.push('postal_code=?');
                    profileValues.push(postal_code);
                }

                if (profileUpdates.length > 0) {
                    profileValues.push(req.params.id);
                    await pool.execute(
                        `UPDATE user_profiles SET ${profileUpdates.join(', ')} WHERE user_id=?`,
                        profileValues
                    );
                }
            } else {
                // Create new profile
                await pool.execute(
                    'INSERT INTO user_profiles (user_id, full_name, phone, street, barangay, city, province, postal_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [req.params.id, name, phone, street, barangay, city, province, postal_code]
                );
            }
        }

        // Return updated user with profile data
        const [rows] = await pool.execute(`
            SELECT u.id, u.name, u.email, u.role, u.status, u.created_at,
                   up.phone, up.street, up.barangay, up.city, up.province, up.postal_code
            FROM users u
            LEFT JOIN user_profiles up ON u.id = up.user_id
            WHERE u.id=?
        `, [req.params.id]);
        res.json(rows[0]);
    } catch (err) {
        // Handle duplicate email
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        next(err);
    }
});

// DELETE
router.delete('/:id', async(req, res, next) => {
    try {
        await pool.execute('DELETE FROM users WHERE id=?', [req.params.id]);
        res.json({ message: 'User deleted' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;