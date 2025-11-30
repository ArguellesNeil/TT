const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /shop/save-location - Save user location
router.post('/save-location', async(req, res, next) => {
    try {
        console.log('📍 Received location save request:', req.body);
        const { lat, lng, address } = req.body;

        if (!lat || !lng) {
            console.log('❌ Missing lat or lng');
            return res.status(400).json({
                success: false,
                message: 'Latitude and longitude are required'
            });
        }

        // Get user_id from session if logged in, otherwise use session_id
        const userId = (req.session && req.session.user && req.session.user.id) ? req.session.user.id : null;
        const sessionId = req.sessionID || null;
        console.log('👤 User ID:', userId, 'Session ID:', sessionId);

        // Convert to proper decimal format
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);

        // Check if location already exists for this user/session
        let existingLocation = null;

        if (userId) {
            const [rows] = await pool.execute(
                'SELECT id FROM user_locations WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [userId]
            );
            existingLocation = rows[0];
        } else if (sessionId) {
            const [rows] = await pool.execute(
                'SELECT id FROM user_locations WHERE session_id = ? ORDER BY created_at DESC LIMIT 1', [sessionId]
            );
            existingLocation = rows[0];
        }

        if (existingLocation) {
            // Update existing location
            await pool.execute(
                'UPDATE user_locations SET latitude = ?, longitude = ?, address = ?, updated_at = NOW() WHERE id = ?', [latitude, longitude, address || null, existingLocation.id]
            );
            console.log('✅ Location updated for ID:', existingLocation.id);

            res.json({
                success: true,
                message: 'Location updated successfully',
                locationId: existingLocation.id
            });
        } else {
            // Insert new location
            const [result] = await pool.execute(
                'INSERT INTO user_locations (user_id, session_id, latitude, longitude, address) VALUES (?, ?, ?, ?, ?)', [userId, sessionId, latitude, longitude, address || null]
            );
            console.log('✅ New location saved with ID:', result.insertId);

            res.json({
                success: true,
                message: 'Location saved successfully',
                locationId: result.insertId
            });
        }
    } catch (err) {
        console.error('Error saving location:', err);
        next(err);
    }
});

// GET /shop/get-location - Get user's saved location
router.get('/get-location', async(req, res, next) => {
    try {
        const userId = (req.session && req.session.user && req.session.user.id) ? req.session.user.id : null;
        const sessionId = req.sessionID || null;

        let location = null;

        if (userId) {
            const [rows] = await pool.execute(
                'SELECT * FROM user_locations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1', [userId]
            );
            location = rows[0];
        } else if (sessionId) {
            const [rows] = await pool.execute(
                'SELECT * FROM user_locations WHERE session_id = ? ORDER BY updated_at DESC LIMIT 1', [sessionId]
            );
            location = rows[0];
        }

        if (location) {
            res.json({
                success: true,
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    address: location.address,
                    updatedAt: location.updated_at
                }
            });
        } else {
            res.json({
                success: true,
                location: null,
                message: 'No saved location found'
            });
        }
    } catch (err) {
        console.error('Error getting location:', err);
        next(err);
    }
});

module.exports = router;