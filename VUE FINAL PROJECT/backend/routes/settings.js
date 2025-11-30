const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all settings
router.get('/', async(req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT setting_key, setting_value, setting_type FROM system_settings ORDER BY category, setting_key'
        );

        // Convert to key-value object and parse types
        const settings = {};
        rows.forEach(row => {
            let value = row.setting_value;

            // Parse value based on type
            if (row.setting_type === 'number') {
                value = parseFloat(value) || 0;
            } else if (row.setting_type === 'boolean') {
                value = value === 'true' || value === '1';
            }

            settings[row.setting_key] = value;
        });

        res.json({ success: true, settings });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch settings',
            message: error.message
        });
    }
});

// GET single setting by key
router.get('/:key', async(req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT setting_value, setting_type FROM system_settings WHERE setting_key = ?', [req.params.key]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Setting not found'
            });
        }

        let value = rows[0].setting_value;

        // Parse value based on type
        if (rows[0].setting_type === 'number') {
            value = parseFloat(value) || 0;
        } else if (rows[0].setting_type === 'boolean') {
            value = value === 'true' || value === '1';
        }

        res.json({ success: true, value });
    } catch (error) {
        console.error('Error fetching setting:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch setting',
            message: error.message
        });
    }
});

// PUT update settings (bulk update)
router.put('/', async(req, res) => {
    try {
        const settings = req.body;

        if (!settings || typeof settings !== 'object') {
            return res.status(400).json({
                success: false,
                error: 'Invalid settings data'
            });
        }

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Update each setting
            for (const [key, value] of Object.entries(settings)) {
                // Convert value to string for storage
                let strValue = String(value);
                if (typeof value === 'boolean') {
                    strValue = value ? 'true' : 'false';
                }

                await connection.execute(
                    `UPDATE system_settings 
                     SET setting_value = ?, updated_at = CURRENT_TIMESTAMP 
                     WHERE setting_key = ?`, [strValue, key]
                );
            }

            await connection.commit();

            console.log('✓ Settings updated successfully');
            res.json({
                success: true,
                message: 'Settings updated successfully'
            });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update settings',
            message: error.message
        });
    }
});

// PUT update single setting
router.put('/:key', async(req, res) => {
    try {
        const { value } = req.body;

        if (value === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Value is required'
            });
        }

        // Convert value to string for storage
        let strValue = String(value);
        if (typeof value === 'boolean') {
            strValue = value ? 'true' : 'false';
        }

        const [result] = await pool.execute(
            `UPDATE system_settings 
             SET setting_value = ?, updated_at = CURRENT_TIMESTAMP 
             WHERE setting_key = ?`, [strValue, req.params.key]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Setting not found'
            });
        }

        console.log(`✓ Setting '${req.params.key}' updated to: ${strValue}`);
        res.json({
            success: true,
            message: 'Setting updated successfully'
        });
    } catch (error) {
        console.error('Error updating setting:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update setting',
            message: error.message
        });
    }
});

module.exports = router;