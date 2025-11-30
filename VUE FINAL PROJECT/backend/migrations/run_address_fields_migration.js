const db = require('../db');

async function addAddressFields() {
    try {
        console.log('Adding segregated address fields to user_profiles table...');

        await db.query(`
            ALTER TABLE user_profiles
            ADD COLUMN street VARCHAR(255) DEFAULT NULL AFTER address,
            ADD COLUMN barangay VARCHAR(255) DEFAULT NULL AFTER street,
            ADD COLUMN city VARCHAR(255) DEFAULT NULL AFTER barangay,
            ADD COLUMN province VARCHAR(255) DEFAULT NULL AFTER city,
            ADD COLUMN postal_code VARCHAR(20) DEFAULT NULL AFTER province
        `);

        console.log('✅ Successfully added address fields!');
        console.log('New columns: street, barangay, city, province, postal_code');

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
}

addAddressFields();