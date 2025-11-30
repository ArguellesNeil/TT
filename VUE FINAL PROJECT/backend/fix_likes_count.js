const pool = require('./db');

async function fixLikesCount() {
    try {
        console.log('Checking and fixing likes_count column...');

        // Check if column exists
        const [columns] = await pool.query(`
            SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_DEFAULT, DATA_TYPE
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'techtrack_db' 
            AND TABLE_NAME = 'product_reviews' 
            AND COLUMN_NAME = 'likes_count'
        `);

        if (columns.length === 0) {
            console.log('Adding likes_count column...');
            await pool.query(`
                ALTER TABLE product_reviews 
                ADD COLUMN likes_count INT NOT NULL DEFAULT 0
            `);
            console.log('✓ likes_count column added!');
        } else {
            console.log('Column exists:', columns[0]);

            // Update NULL values to 0
            console.log('Setting NULL values to 0...');
            await pool.query(`
                UPDATE product_reviews 
                SET likes_count = 0 
                WHERE likes_count IS NULL
            `);
            console.log('✓ NULL values updated!');

            // Make sure column is NOT NULL with DEFAULT 0
            console.log('Updating column definition...');
            await pool.query(`
                ALTER TABLE product_reviews 
                MODIFY COLUMN likes_count INT NOT NULL DEFAULT 0
            `);
            console.log('✓ Column definition updated!');
        }

        // Verify
        const [result] = await pool.query(`
            SELECT COUNT(*) as count, 
                   SUM(CASE WHEN likes_count IS NULL THEN 1 ELSE 0 END) as null_count
            FROM product_reviews
        `);
        console.log('Verification:', result[0]);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

fixLikesCount();