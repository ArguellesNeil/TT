const pool = require('./db');

async function checkRewardsTables() {
    console.log('\n🔍 CHECKING REWARDS SYSTEM TABLES...\n');

    try {
        // Check user_rewards table
        console.log('1️⃣ Checking user_rewards table...');
        const [userRewardsCheck] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'user_rewards'
        `);

        if (userRewardsCheck[0].count > 0) {
            console.log('✅ user_rewards table exists');

            // Check columns
            const [columns] = await pool.execute(`
                SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_DEFAULT 
                FROM information_schema.COLUMNS 
                WHERE TABLE_SCHEMA = DATABASE() 
                AND TABLE_NAME = 'user_rewards'
                ORDER BY ORDINAL_POSITION
            `);

            console.log('   Columns:');
            columns.forEach(col => {
                console.log(`   - ${col.COLUMN_NAME} (${col.COLUMN_TYPE})`);
            });

            // Check if tier_level and total_spent exist
            const hasTier = columns.find(c => c.COLUMN_NAME === 'tier_level');
            const hasTotalSpent = columns.find(c => c.COLUMN_NAME === 'total_spent');

            if (!hasTier || !hasTotalSpent) {
                console.log('\n⚠️  WARNING: Missing tier_level or total_spent columns!');
                console.log('   Run this migration: migrations/add_tier_system.sql');
                console.log('   OR run: migrations/complete_rewards_system.sql');
            } else {
                console.log('✅ Tier system columns present');
            }

        } else {
            console.log('❌ user_rewards table NOT found');
            console.log('   Run: migrations/complete_rewards_system.sql');
        }

        // Check redeemed_vouchers table
        console.log('\n2️⃣ Checking redeemed_vouchers table...');
        const [vouchersCheck] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'redeemed_vouchers'
        `);

        if (vouchersCheck[0].count > 0) {
            console.log('✅ redeemed_vouchers table exists');
        } else {
            console.log('❌ redeemed_vouchers table NOT found');
        }

        // Check points_history table
        console.log('\n3️⃣ Checking points_history table...');
        const [historyCheck] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'points_history'
        `);

        if (historyCheck[0].count > 0) {
            console.log('✅ points_history table exists');
        } else {
            console.log('❌ points_history table NOT found');
        }

        // Sample data check
        console.log('\n4️⃣ Checking for sample data...');
        const [rewardsCount] = await pool.execute('SELECT COUNT(*) as count FROM user_rewards');
        const [vouchersCount] = await pool.execute('SELECT COUNT(*) as count FROM redeemed_vouchers');
        const [historyCount] = await pool.execute('SELECT COUNT(*) as count FROM points_history');

        console.log(`   user_rewards records: ${rewardsCount[0].count}`);
        console.log(`   redeemed_vouchers records: ${vouchersCount[0].count}`);
        console.log(`   points_history records: ${historyCount[0].count}`);

        if (rewardsCount[0].count > 0) {
            console.log('\n5️⃣ Sample user rewards data:');
            const [sampleRewards] = await pool.execute(`
                SELECT ur.*, u.username 
                FROM user_rewards ur 
                LEFT JOIN users u ON ur.user_id = u.id 
                LIMIT 5
            `);
            console.table(sampleRewards);
        }

        console.log('\n✅ Database check complete!\n');

    } catch (error) {
        console.error('❌ Error checking tables:', error.message);

        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.log('\n📋 ACTION REQUIRED:');
            console.log('Run this SQL file in phpMyAdmin or MySQL:');
            console.log('migrations/complete_rewards_system.sql');
        }
    } finally {
        process.exit(0);
    }
}

checkRewardsTables();