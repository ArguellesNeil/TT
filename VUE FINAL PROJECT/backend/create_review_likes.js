const pool = require('./db');
const fs = require('fs');
const path = require('path');

async function createReviewLikesTable() {
    try {
        console.log('Creating review_likes table...');

        const sql = `
CREATE TABLE IF NOT EXISTS review_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    review_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_review_user (review_id, user_id),
    INDEX idx_review_id (review_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `;

        await pool.query(sql);
        console.log('✓ review_likes table created successfully!');

        // Verify the table was created
        const [tables] = await pool.query("SHOW TABLES LIKE 'review_likes'");
        console.log('Table exists:', tables.length > 0);

        process.exit(0);
    } catch (error) {
        console.error('Error creating table:', error);
        process.exit(1);
    }
}

createReviewLikesTable();