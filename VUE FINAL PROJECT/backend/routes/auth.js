const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');
const { sendVerificationEmail, generateVerificationCode } = require('../services/emailService');

function mapRole(input) {
    if (!input) return null;
    const r = String(input).toLowerCase();
    if (r === 'admin') return 'Admin';
    if (r === 'cashier') return 'Cashier';
    if (r === 'customer' || r === 'user') return 'Customer';
    return null;
}

// POST /api/auth/register
router.post('/register', async(req, res, next) => {
    try {
        const { name, email, role, password, confirmPassword } = req.body;

        if (!name || !email || !role || !password || !confirmPassword) {
            return res.status(400).json({ message: 'Name, email, role, password and confirmPassword are required' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }

        const mappedRole = mapRole(role);
        if (!mappedRole) {
            return res.status(400).json({ message: 'Invalid role. Allowed: Admin, Cashier, Customer' });
        }

        // Check if email already exists
        const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
        if (existing && existing.length > 0) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const hashed = await bcrypt.hash(password, 10);

        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, role, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())', [name, email, hashed, mappedRole, 'active']
        );

        const [rows] = await pool.execute('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?', [result.insertId]);
        res.status(201).json({ message: 'Registration successful', user: rows[0] });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/login
router.post('/login', async(req, res, next) => {
    try {
        const { email, password, loginRole } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
        if (!rows || rows.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = rows[0];
        const stored = user.password || '';

        let passwordMatches = false;
        if (stored.startsWith('$2')) {
            passwordMatches = await bcrypt.compare(password, stored);
        } else {
            // fallback for legacy plain-text passwords in the DB
            passwordMatches = password === stored;
            // optionally, upgrade plaintext password to hashed on successful login
            if (passwordMatches) {
                try {
                    const newHash = await bcrypt.hash(password, 10);
                    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [newHash, user.id]);
                } catch (e) {
                    // non-fatal; continue
                    console.error('Failed to upgrade plaintext password to hash for user', user.id, e.message || e);
                }
            }
        }

        if (!passwordMatches) return res.status(401).json({ message: 'Invalid email or password' });

        // Role-based login validation
        if (loginRole) {
            const expectedRole = mapRole(loginRole);
            const actualRole = user.role;

            if (expectedRole && actualRole && expectedRole !== actualRole) {
                // User is trying to login with wrong role interface
                let correctInterface = actualRole.toLowerCase();
                return res.status(403).json({
                    message: `This account is registered as ${actualRole}. Please use the ${correctInterface} login.`,
                    correctRole: actualRole.toLowerCase()
                });
            }
        }

        const { password: _, ...userWithoutPassword } = user;

        // Store user in session
        req.session.user = userWithoutPassword;

        res.json({ message: 'Login successful', user: userWithoutPassword });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/logout
router.post('/logout', async(req, res, next) => {
    try {
        req.session.destroy((err) => {
            if (err) console.error('Session destroy error:', err);
        });
        res.json({ message: 'Logout successful' });
    } catch (err) {
        next(err);
    }
});

// GET /api/auth/me
router.get('/me', async(req, res, next) => {
    try {
        if (req.session && req.session.user) {
            res.json(req.session.user);
        } else {
            res.json(null);
        }
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/send-verification-code
router.post('/send-verification-code', async(req, res, next) => {
    try {
        const { email, name } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        // Generate 6-digit verification code
        const code = generateVerificationCode();

        // Set expiration time (10 minutes from now)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        // Store code in database
        await pool.execute(
            'INSERT INTO email_verifications (email, verification_code, expires_at) VALUES (?, ?, ?)', [email, code, expiresAt]
        );

        // Send verification email
        try {
            await sendVerificationEmail(email, code, name || 'User');
            res.json({
                message: 'Verification code sent to your email',
                success: true
            });
        } catch (emailError) {
            console.error('Error sending verification email:', emailError);
            // Delete the code from database if email fails
            await pool.execute(
                'DELETE FROM email_verifications WHERE email = ? AND verification_code = ?', [email, code]
            );
            return res.status(500).json({
                message: 'Failed to send verification email. Please check email configuration.',
                error: emailError.message
            });
        }
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/verify-code
router.post('/verify-code', async(req, res, next) => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({ message: 'Email and verification code are required' });
        }

        // Find valid verification code
        const [rows] = await pool.execute(
            `SELECT * FROM email_verifications 
             WHERE email = ? AND verification_code = ? AND is_used = 0 AND expires_at > NOW() 
             ORDER BY created_at DESC LIMIT 1`, [email, code]
        );

        if (!rows || rows.length === 0) {
            return res.status(400).json({
                message: 'Invalid or expired verification code',
                success: false
            });
        }

        // Mark code as used
        await pool.execute(
            'UPDATE email_verifications SET is_used = 1 WHERE id = ?', [rows[0].id]
        );

        res.json({
            message: 'Email verified successfully',
            success: true
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;