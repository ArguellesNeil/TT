const express = require('express');
const router = express.Router();
const pool = require('../db');

// =====================================================
// GET all reviews for a product
// =====================================================
router.get('/product/:productId', async(req, res) => {
    try {
        const { productId } = req.params;
        const { approved_only = 'true', limit = '50', offset = '0' } = req.query;

        const limitNum = parseInt(limit);
        const offsetNum = parseInt(offset);

        let query = `
      SELECT 
        pr.*,
        u.name as user_name,
        u.email as user_email
      FROM product_reviews pr
      LEFT JOIN users u ON pr.user_id = u.id
      WHERE pr.product_id = ?
    `;

        const params = [productId];

        if (approved_only === 'true') {
            query += ' AND pr.is_approved = 1';
        }

        query += ` ORDER BY pr.created_at DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

        const [reviews] = await pool.query(query, params);

        // Add default likes_count if not present
        const reviewsWithLikes = reviews.map(review => ({
            ...review,
            likes_count: review.likes_count || 0
        }));

        // Get rating summary
        const [summary] = await pool.execute(`
      SELECT 
        ROUND(AVG(rating), 1) as average_rating,
        COUNT(*) as total_reviews,
        SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
        SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
        SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
        SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
        SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
      FROM product_reviews
      WHERE product_id = ? AND is_approved = 1
    `, [productId]);

        // Convert string values to numbers for proper JSON serialization
        const summaryData = summary[0];
        const processedSummary = {
            average_rating: parseFloat(summaryData.average_rating) || 0,
            total_reviews: parseInt(summaryData.total_reviews) || 0,
            five_star: parseInt(summaryData.five_star) || 0,
            four_star: parseInt(summaryData.four_star) || 0,
            three_star: parseInt(summaryData.three_star) || 0,
            two_star: parseInt(summaryData.two_star) || 0,
            one_star: parseInt(summaryData.one_star) || 0
        };

        res.json({
            reviews: reviewsWithLikes,
            summary: processedSummary
        });
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});

// =====================================================
// CHECK eligibility to review a product (must have completed/delivered order)
// Keep this BEFORE routes like '/:id' so it doesn't get shadowed
// =====================================================
router.get('/eligible/:productId/:userId', async(req, res) => {
    try {
        const { productId, userId } = req.params;

        if (!productId || !userId) {
            return res.status(400).json({ eligible: false, error: 'Missing productId or userId' });
        }

        const [rows] = await pool.query(`
            SELECT 1
            FROM orders o
            INNER JOIN order_items oi ON oi.order_id = o.id
            WHERE o.customer_id = ?
              AND oi.product_id = ?
              AND LOWER(o.status) IN ('completed','delivered')
            LIMIT 1
        `, [userId, productId]);

        res.json({ eligible: rows.length > 0 });
    } catch (error) {
        console.error('Eligibility (GET) error:', error);
        res.status(500).json({ eligible: false, error: 'Failed to determine eligibility' });
    }
});

// =====================================================
// GET all reviews (admin only) - MUST BE BEFORE /:id route
// =====================================================
router.get('/all', async(req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const offset = parseInt(req.query.offset) || 0;

        // Join with users table to get customer names
        // Note: LIMIT and OFFSET cannot use prepared statement placeholders
        const [reviews] = await pool.query(`
      SELECT 
        pr.*,
        u.name as user_name,
        u.email as user_email
      FROM product_reviews pr
      LEFT JOIN users u ON pr.user_id = u.id
      ORDER BY pr.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `);

        // Add default likes_count if not present
        const reviewsWithLikes = reviews.map(review => ({
            ...review,
            likes_count: review.likes_count || 0
        }));

        res.json({
            reviews: reviewsWithLikes
        });
    } catch (error) {
        console.error('Get all reviews error:', error);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});

// =====================================================
// GET single review by ID
// =====================================================
router.get('/:id', async(req, res) => {
    try {
        const [reviews] = await pool.execute(`
      SELECT 
        pr.*,
        u.name as user_name,
        u.email as user_email
      FROM product_reviews pr
      LEFT JOIN users u ON pr.user_id = u.id
      WHERE pr.id = ?
    `, [req.params.id]);

        if (reviews.length === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json(reviews[0]);
    } catch (error) {
        console.error('Get review error:', error);
        res.status(500).json({ error: 'Failed to fetch review' });
    }
});

// =====================================================
// CHECK if user already reviewed a product
// =====================================================
router.get('/check/:productId/:userId', async(req, res) => {
    try {
        const { productId, userId } = req.params;

        const [existing] = await pool.execute(`
      SELECT id, rating, title, comment, is_approved
      FROM product_reviews
      WHERE product_id = ? AND user_id = ?
      LIMIT 1
    `, [productId, userId]);

        res.json({
            hasReviewed: existing.length > 0,
            review: existing[0] || null
        });
    } catch (error) {
        console.error('Check review error:', error);
        res.status(500).json({ error: 'Failed to check review status' });
    }
});

// =====================================================
// POST create new review
// =====================================================
router.post('/', async(req, res) => {
    try {
        const {
            product_id,
            user_id,
            customer_id,
            rating,
            title,
            comment,
            is_verified_purchase = 0
        } = req.body;

        // Validation
        if (!product_id) {
            return res.status(400).json({ error: 'Product ID is required' });
        }

        if (!user_id && !customer_id) {
            return res.status(400).json({ error: 'User ID or Customer ID is required' });
        }

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Eligibility: require completed purchase of this product by the user
        try {
            const reviewUserId = user_id || customer_id;
            if (!reviewUserId) {
                return res.status(400).json({ error: 'Missing user identifier for eligibility' });
            }
            const [eligibility] = await pool.query(`
                SELECT oi.product_id
                FROM orders o
                INNER JOIN order_items oi ON oi.order_id = o.id
                WHERE o.customer_id = ?
                  AND oi.product_id = ?
                  AND LOWER(o.status) IN ('completed','delivered')
                LIMIT 1
            `, [reviewUserId, product_id]);

            if (eligibility.length === 0) {
                return res.status(403).json({
                    error: 'Not eligible to review. Complete a purchase of this product first.'
                });
            }
        } catch (e) {
            console.error('Eligibility query error:', e);
            return res.status(500).json({ error: 'Eligibility check failed' });
        }

        // Allow multiple reviews - removed duplicate check to let customers submit multiple reviews

        // Insert review
        const [result] = await pool.execute(`
      INSERT INTO product_reviews 
      (product_id, user_id, customer_id, rating, title, comment, is_verified_purchase, is_approved) 
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `, [
            product_id,
            user_id || null,
            customer_id || null,
            rating,
            title || null,
            comment || null,
            is_verified_purchase
        ]);

        // Get the created review
        const [newReview] = await pool.execute(`
      SELECT pr.*
      FROM product_reviews pr
      WHERE pr.id = ?
    `, [result.insertId]);

        res.status(201).json({
            message: 'Review submitted successfully',
            review: newReview[0],
            id: result.insertId
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ error: 'Failed to submit review' });
    }
});

// =====================================================
// PUT update existing review
// =====================================================
router.put('/:id', async(req, res) => {
    try {
        const { rating, title, comment } = req.body;
        const { id } = req.params;

        // Validation
        if (rating && (rating < 1 || rating > 5)) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Build update query dynamically
        const updates = [];
        const values = [];

        if (rating !== undefined) {
            updates.push('rating = ?');
            values.push(rating);
        }
        if (title !== undefined) {
            updates.push('title = ?');
            values.push(title);
        }
        if (comment !== undefined) {
            updates.push('comment = ?');
            values.push(comment);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        values.push(id);

        const [result] = await pool.execute(`
      UPDATE product_reviews 
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        // Get updated review
        const [updated] = await pool.execute(`
      SELECT 
        pr.*,
        u.name as user_name
      FROM product_reviews pr
      LEFT JOIN users u ON pr.user_id = u.id
      WHERE pr.id = ?
    `, [id]);

        res.json({
            message: 'Review updated successfully',
            review: updated[0]
        });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({ error: 'Failed to update review' });
    }
});

// =====================================================
// DELETE review
// =====================================================
router.delete('/:id', async(req, res) => {
    try {
        const [result] = await pool.execute(
            'DELETE FROM product_reviews WHERE id = ?', [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({ error: 'Failed to delete review' });
    }
});

// =====================================================
// POST toggle review approval (admin only)
// =====================================================
router.post('/:id/approve', async(req, res) => {
    try {
        const { id } = req.params;

        // First get current approval status
        const [current] = await pool.execute(
            'SELECT is_approved FROM product_reviews WHERE id = ?', [id]
        );

        if (current.length === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        // Toggle the approval status
        const newStatus = current[0].is_approved === 1 ? 0 : 1;

        const [result] = await pool.execute(`
      UPDATE product_reviews 
      SET is_approved = ?
      WHERE id = ?
    `, [newStatus, id]);

        res.json({
            message: newStatus ? 'Review approved' : 'Review unapproved',
            is_approved: newStatus === 1
        });
    } catch (error) {
        console.error('Approve review error:', error);
        res.status(500).json({ error: 'Failed to update review approval' });
    }
});

// =====================================================
// POST like/unlike a review
// =====================================================
router.post('/:id/like', async(req, res) => {
    try {
        const { id } = req.params;
        const { user_id } = req.body;

        if (!user_id) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        // Check if user already liked this review
        const [existingLike] = await pool.execute(
            'SELECT id FROM review_likes WHERE review_id = ? AND user_id = ?', [id, user_id]
        );
        if (existingLike.length > 0) {
            // Unlike - remove the like
            await pool.execute(
                'DELETE FROM review_likes WHERE review_id = ? AND user_id = ?', [id, user_id]
            );

            // Decrement likes count
            await pool.execute(
                'UPDATE product_reviews SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = ?', [id]
            );

            // Get updated count
            const [review] = await pool.execute(
                'SELECT likes_count FROM product_reviews WHERE id = ?', [id]
            );

            const likesCount = review[0] ? review[0].likes_count || 0 : 0;

            res.json({
                message: 'Review unliked',
                liked: false,
                likes_count: likesCount
            });
        } else {
            // Like - add the like
            await pool.execute(
                'INSERT INTO review_likes (review_id, user_id) VALUES (?, ?)', [id, user_id]
            );

            // Increment likes count
            await pool.execute(
                'UPDATE product_reviews SET likes_count = likes_count + 1 WHERE id = ?', [id]
            );

            // Get updated count
            const [review] = await pool.execute(
                'SELECT likes_count FROM product_reviews WHERE id = ?', [id]
            );

            const likesCount = review[0] ? review[0].likes_count || 0 : 0;

            res.json({
                message: 'Review liked',
                liked: true,
                likes_count: likesCount
            });
        }
    } catch (error) {
        console.error('Like review error:', error);
        res.status(500).json({ error: 'Failed to toggle review like' });
    }
}); // =====================================================
// GET check if user liked a review
// =====================================================
router.get('/:id/liked/:userId', async(req, res) => {
    try {
        const { id, userId } = req.params;

        const [likes] = await pool.execute(
            'SELECT id FROM review_likes WHERE review_id = ? AND user_id = ?', [id, userId]
        );

        res.json({
            liked: likes.length > 0
        });
    } catch (error) {
        console.error('Check like error:', error);
        res.status(500).json({ error: 'Failed to check like status' });
    }
});

module.exports = router;