const pool = require('./db');

async function checkLocationTable() {
    try {
        console.log('🔍 Checking user_locations table...\n');

        const [rows] = await pool.execute('SELECT * FROM user_locations ORDER BY created_at DESC LIMIT 5');

        if (rows.length === 0) {
            console.log('⚠️  No locations found in database');
        } else {
            console.log(`✅ Found ${rows.length} location(s):\n`);
            rows.forEach((row, index) => {
                console.log(`📍 Location ${index + 1}:`);
                console.log(`   ID: ${row.id}`);
                console.log(`   User ID: ${row.user_id || 'NULL'}`);
                console.log(`   Session ID: ${row.session_id || 'NULL'}`);
                console.log(`   Latitude: ${row.latitude}`);
                console.log(`   Longitude: ${row.longitude}`);
                console.log(`   Address: ${row.address || 'NULL'}`);
                console.log(`   Created: ${row.created_at}`);
                console.log(`   Updated: ${row.updated_at}`);
                console.log('');
            });
        }

        await pool.end();
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkLocationTable();