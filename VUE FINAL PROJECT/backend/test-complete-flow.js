const express = require('express');
const profileRouter = require('./routes/profile');
const db = require('./db');

async function testCompleteFlow() {
    console.log('=== TESTING COMPLETE PROFILE FLOW ===\n');

    try {
        // Step 1: Simulate user login state
        console.log('STEP 1: User Authentication');
        const [users] = await db.query('SELECT id, name, email FROM users WHERE role = "Customer" LIMIT 1');
        if (users.length === 0) {
            throw new Error('No customer user found in database');
        }
        const testUser = users[0];
        console.log('✓ Test user:', testUser);

        // Step 2: Simulate GET /api/profile/:userId
        console.log('\nSTEP 2: Load Profile (GET /api/profile/' + testUser.id + ')');
        const [userInfo] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [testUser.id]);
        const [profiles] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [testUser.id]);

        let profileData;
        if (profiles.length === 0) {
            console.log('⚠ No profile found, creating default...');
            await db.query('INSERT INTO user_profiles (user_id, full_name) VALUES (?, ?)', [testUser.id, testUser.name]);
            const [newProfile] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [testUser.id]);
            profileData = newProfile[0];
        } else {
            profileData = profiles[0];
        }

        const getResponse = {
            ...userInfo[0],
            profile: profileData
        };
        console.log('✓ GET Response:', JSON.stringify(getResponse, null, 2));

        // Step 3: Simulate user filling form
        console.log('\nSTEP 3: User Fills Form');
        const formData = {
            full_name: 'Juan Dela Cruz',
            phone: '09171234567',
            address: '123 Main St, Quezon City, Metro Manila, Philippines',
            latitude: 14.6760,
            longitude: 121.0437
        };
        console.log('✓ Form data:', formData);

        // Step 4: Simulate PUT /api/profile/:userId
        console.log('\nSTEP 4: Save Profile (PUT /api/profile/' + testUser.id + ')');
        const [existing] = await db.query('SELECT id FROM user_profiles WHERE user_id = ?', [testUser.id]);

        if (existing.length === 0) {
            console.log('Creating new profile...');
            await db.query(
                'INSERT INTO user_profiles (user_id, full_name, phone, address, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)', [testUser.id, formData.full_name, formData.phone, formData.address, formData.latitude, formData.longitude]
            );
        } else {
            console.log('Updating existing profile...');
            const result = await db.query(
                'UPDATE user_profiles SET full_name = ?, phone = ?, address = ?, latitude = ?, longitude = ?, updated_at = NOW() WHERE user_id = ?', [formData.full_name, formData.phone, formData.address, formData.latitude, formData.longitude, testUser.id]
            );
            console.log('✓ Rows affected:', result[0].affectedRows);
        }

        // Step 5: Verify data was saved
        console.log('\nSTEP 5: Verify Save');
        const [savedProfile] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [testUser.id]);
        console.log('✓ Saved profile:', JSON.stringify(savedProfile[0], null, 2));

        // Step 6: Simulate page refresh - reload profile
        console.log('\nSTEP 6: Simulate Refresh (GET /api/profile/' + testUser.id + ')');
        const [reloadedUser] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [testUser.id]);
        const [reloadedProfile] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [testUser.id]);

        const reloadResponse = {
            ...reloadedUser[0],
            profile: reloadedProfile[0]
        };
        console.log('✓ Reloaded data:', JSON.stringify(reloadResponse.profile, null, 2));

        // Step 7: Verify data persistence
        console.log('\nSTEP 7: Verify Data Persistence');
        const matches =
            reloadedProfile[0].full_name === formData.full_name &&
            reloadedProfile[0].phone === formData.phone &&
            reloadedProfile[0].address === formData.address;

        if (matches) {
            console.log('✅ SUCCESS! Data persisted correctly!');
            console.log('   Full Name:', reloadedProfile[0].full_name);
            console.log('   Phone:', reloadedProfile[0].phone);
            console.log('   Address:', reloadedProfile[0].address);
        } else {
            console.log('❌ FAILURE! Data did not persist!');
            console.log('Expected:', formData);
            console.log('Got:', reloadedProfile[0]);
        }

        console.log('\n=== TEST COMPLETE ===');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ TEST FAILED:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

testCompleteFlow();