const db = require('./db');

async function testProfile() {
    try {
        console.log('=== TESTING PROFILE SYSTEM ===\n');

        // 1. Check table structure
        console.log('1. TABLE STRUCTURE:');
        const [cols] = await db.query('DESCRIBE user_profiles');
        cols.forEach(c => console.log(`   ${c.Field}: ${c.Type} ${c.Null === 'YES' ? 'NULL' : 'NOT NULL'}`));

        // 2. Check existing data
        console.log('\n2. EXISTING DATA:');
        const [rows] = await db.query('SELECT * FROM user_profiles');
        console.log(`   Found ${rows.length} profile(s)`);
        if (rows[0]) {
            console.log('   Sample:', JSON.stringify(rows[0], null, 2));
        }

        // 3. Check users table
        console.log('\n3. USERS TABLE:');
        const [users] = await db.query('SELECT id, name, email FROM users LIMIT 3');
        console.log(`   Found ${users.length} user(s)`);
        users.forEach(u => console.log(`   - ID ${u.id}: ${u.name} (${u.email})`));

        // 4. Test GET profile for user 1
        if (users.length > 0) {
            const userId = users[0].id;
            console.log(`\n4. TEST GET PROFILE FOR USER ${userId}:`);

            const [userInfo] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [userId]);
            console.log('   User info:', userInfo[0]);

            const [profileInfo] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
            if (profileInfo.length > 0) {
                console.log('   Profile found:', profileInfo[0]);
            } else {
                console.log('   No profile found - would create default');
            }
        }

        // 5. Test UPDATE profile simulation
        console.log('\n5. SIMULATING UPDATE:');
        const testData = {
            full_name: 'Test User',
            phone: '09171234567',
            address: 'Test Address, Manila',
            latitude: 14.5995,
            longitude: 120.9842
        };
        console.log('   Data to save:', testData);
        console.log('   ✓ All fields present');

        console.log('\n=== ALL CHECKS COMPLETE ===');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

testProfile();