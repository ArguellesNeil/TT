const express = require('express');
const router = express.Router();
const db = require('../db');

// Get user profile
router.get('/:userId', async(req, res) => {
    try {
        const { userId } = req.params;

        // Get user info
        const [users] = await db.query(
            'SELECT id, name, email, role FROM users WHERE id = ?', [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[0];

        // Get profile info
        const [profiles] = await db.query(
            'SELECT * FROM user_profiles WHERE user_id = ?', [userId]
        );

        if (profiles.length === 0) {
            // Create default profile if not exists
            await db.query(
                'INSERT INTO user_profiles (user_id, full_name) VALUES (?, ?)', [userId, user.name]
            );

            const [newProfile] = await db.query(
                'SELECT * FROM user_profiles WHERE user_id = ?', [userId]
            );

            return res.json({
                ...user,
                profile: newProfile[0]
            });
        }

        res.json({
            ...user,
            profile: profiles[0]
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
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

        // Check if profile exists
        const [existing] = await db.query(
            'SELECT id FROM user_profiles WHERE user_id = ?', [userId]
        );

        console.log('Existing profile:', existing.length > 0 ? 'Found' : 'Not found');

        if (existing.length === 0) {
            // Create new profile
            console.log('Creating new profile...');
            const result = await db.query(
                'INSERT INTO user_profiles (user_id, full_name, phone, address, street, barangay, city, province, postal_code, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [userId, full_name, phone, address, street, barangay, city, province, postal_code, latitude, longitude]
            );
            console.log('Profile created, ID:', result[0].insertId);
        } else {
            // Update existing profile
            console.log('Updating existing profile...');
            const result = await db.query(
                'UPDATE user_profiles SET full_name = ?, phone = ?, address = ?, street = ?, barangay = ?, city = ?, province = ?, postal_code = ?, latitude = ?, longitude = ?, updated_at = NOW() WHERE user_id = ?', [full_name, phone, address, street, barangay, city, province, postal_code, latitude, longitude, userId]
            );
            console.log('Profile updated, affected rows:', result[0].affectedRows);
        }

        // Get updated profile
        const [profiles] = await db.query(
            'SELECT * FROM user_profiles WHERE user_id = ?', [userId]
        );

        console.log('Final profile data:', profiles[0]);
        console.log('=== UPDATE COMPLETE ===');

        res.json({
            message: 'Profile updated successfully',
            profile: profiles[0]
        });
    } catch (error) {
        console.error('ERROR updating profile:', error);
        res.status(500).json({ error: 'Failed to update profile', details: error.message });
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

module.exports = router;