const express = require('express');
const router = express.Router();
const db = require('../db');

// Get user profile
router.get('/:userId', async(req, res) => {
    try {
        const { userId } = req.params;

        console.log('=== GET PROFILE REQUEST ===');
        console.log('User ID:', userId);

        // Get user info
        const [users] = await db.query(
            'SELECT id, name, email, role FROM users WHERE id = ?', [userId]
        );

        if (users.length === 0) {
            console.log('User not found');
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[0];
        console.log('User found:', user.name, user.email);

        // Get profile info
        const [profiles] = await db.query(
            'SELECT * FROM user_profiles WHERE user_id = ?', [userId]
        );

        if (profiles.length === 0) {
            console.log('Profile not found, creating default profile...');
            // Create default profile if not exists
            await db.query(
                'INSERT INTO user_profiles (user_id, full_name, created_at, updated_at) VALUES (?, ?, NOW(), NOW())', [userId, user.name]
            );

            const [newProfile] = await db.query(
                'SELECT * FROM user_profiles WHERE user_id = ?', [userId]
            );

            console.log('Default profile created:', newProfile[0]);
            console.log('=== GET PROFILE COMPLETE ===');

            return res.json({
                ...user,
                profile: newProfile[0]
            });
        }

        console.log('Profile found:', {
            full_name: profiles[0].full_name,
            street: profiles[0].street,
            barangay: profiles[0].barangay,
            city: profiles[0].city,
            province: profiles[0].province,
            phone: profiles[0].phone
        });
        console.log('=== GET PROFILE COMPLETE ===');

        res.json({
            ...user,
            profile: profiles[0]
        });
    } catch (error) {
        console.error('ERROR fetching profile:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({ error: 'Failed to fetch profile', details: error.message });
    }
});

// Update user profile
router.put('/:userId', async(req, res) => {
    try {
        const { userId } = req.params;
        const { full_name, phone, address, street, barangay, city, province, postal_code, latitude, longitude } = req.body;

        console.log('=== UPDATE PROFILE REQUEST ===');
        console.log('User ID:', userId);
        console.log('Data:', { full_name, phone, address, street, barangay, city, province, postal_code, latitude, longitude });

        // Validate required fields
        if (!full_name || !full_name.trim()) {
            console.log('Validation failed: full_name is required');
            return res.status(400).json({ error: 'Full name is required' });
        }

        // Check if profile exists
        const [existing] = await db.query(
            'SELECT id FROM user_profiles WHERE user_id = ?', [userId]
        );

        console.log('Existing profile:', existing.length > 0 ? 'Found' : 'Not found');

        let result;
        if (existing.length === 0) {
            // Create new profile
            console.log('Creating new profile...');
            result = await db.query(
                `INSERT INTO user_profiles 
                (user_id, full_name, phone, address, street, barangay, city, province, postal_code, latitude, longitude, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, [userId, full_name, phone || null, address || null, street || null, barangay || null, city || null, province || null, postal_code || null, latitude || null, longitude || null]
            );
            console.log('✅ Profile created, insertId:', result[0].insertId);
        } else {
            // Update existing profile
            console.log('Updating existing profile ID:', existing[0].id);
            result = await db.query(
                `UPDATE user_profiles 
                SET full_name = ?, phone = ?, address = ?, street = ?, barangay = ?, city = ?, province = ?, postal_code = ?, latitude = ?, longitude = ?, updated_at = NOW() 
                WHERE user_id = ?`, [full_name, phone || null, address || null, street || null, barangay || null, city || null, province || null, postal_code || null, latitude || null, longitude || null, userId]
            );
            console.log('✅ Profile updated, affectedRows:', result[0].affectedRows);
            console.log('✅ Changed rows:', result[0].changedRows);

            if (result[0].affectedRows === 0) {
                console.warn('⚠️ WARNING: No rows affected by UPDATE!');
            }
        }

        // Get updated profile to return
        const [profiles] = await db.query(
            'SELECT * FROM user_profiles WHERE user_id = ?', [userId]
        );

        if (profiles.length === 0) {
            console.error('ERROR: Profile not found after save operation');
            return res.status(500).json({ error: 'Profile save verification failed' });
        }

        console.log('Final profile data:', profiles[0]);
        console.log('=== UPDATE COMPLETE ===');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            profile: profiles[0]
        });
    } catch (error) {
        console.error('ERROR updating profile:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            error: 'Failed to update profile',
            details: error.message,
            code: error.code
        });
    }
});

// Save location to profile
router.post('/:userId/location', async(req, res) => {
    try {
        const { userId } = req.params;
        const { address, street, barangay, city, province, postal_code, latitude, longitude } = req.body;

        // Update profile with location and address details
        await db.query(
            'UPDATE user_profiles SET address = ?, street = ?, barangay = ?, city = ?, province = ?, postal_code = ?, latitude = ?, longitude = ?, updated_at = NOW() WHERE user_id = ?', [address, street, barangay, city, province, postal_code, latitude, longitude, userId]
        );

        // Also save to user_locations table for history
        await db.query(
            'INSERT INTO user_locations (user_id, address, latitude, longitude) VALUES (?, ?, ?, ?)', [userId, address, latitude, longitude]
        );

        res.json({
            message: 'Location saved to profile successfully',
            address,
            street,
            barangay,
            city,
            province,
            postal_code,
            latitude,
            longitude
        });
    } catch (error) {
        console.error('Error saving location:', error);
        res.status(500).json({ error: 'Failed to save location' });
    }
});

// DEBUG: Direct database check
router.get('/:userId/debug', async(req, res) => {
    try {
        const { userId } = req.params;
        const [profiles] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
        res.json({
            userId,
            found: profiles.length > 0,
            data: profiles[0] || null,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;