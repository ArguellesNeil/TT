const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all wishlist items for user
router.get('/', async(req, res, next) => {
    try {
        const userId = req.query.user_id || null;

        if (!userId) {
            return res.json([]);
        }

        const query = `
            SELECT w.*, 
                p.name, p.sku, p.category, p.brand, p.price, p.stock, p.description,
                (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
            FROM wishlists w
            LEFT JOIN products p ON w.product_id = p.id
            WHERE w.user_id = ?
            ORDER BY w.created_at DESC
        `;

        const [rows] = await pool.execute(query, [userId]);
        res.json(rows);
    } catch (err) {
        console.error('Wishlist GET error:', err.message || err);
        res.status(500).json({ error: 'Failed to fetch wishlist' });
    }
});

// POST add item to wishlist
router.post('/', async(req, res, next) => {
    try {
        const { user_id, product_id } = req.body;

        if (!product_id || !user_id) {
            return res.status(400).json({ error: 'Product ID and User ID are required' });
        }

        // Check if product exists
        const [products] = await pool.execute('SELECT id FROM products WHERE id = ?', [product_id]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        // Check if already in wishlist
        const [existing] = await pool.execute(
            'SELECT id FROM wishlists WHERE product_id = ? AND user_id = ?', [product_id, user_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: 'Product already in wishlist' });
        }

        // Add to wishlist
        const [result] = await pool.execute(
            'INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)', [user_id, product_id]
        );

        res.status(201).json({
            id: result.insertId,
            message: 'Added to wishlist',
            product_id: product_id
        });
    } catch (err) {
        console.error('Wishlist POST error:', err.message || err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Product already in wishlist' });
        }
        res.status(500).json({ error: 'Failed to add to wishlist' });
    }
});

// DELETE remove by product_id
router.delete('/product/:productId', async(req, res, next) => {
    try {
        const userId = req.query.user_id || null;
        const productId = req.params.productId;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const [result] = await pool.execute(
            'DELETE FROM wishlists WHERE product_id = ? AND user_id = ?', [productId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not in wishlist' });
        }

        res.json({ deleted: true, message: 'Removed from wishlist' });
    } catch (err) {
        console.error('Wishlist DELETE error:', err.message || err);
        res.status(500).json({ error: 'Failed to remove from wishlist' });
    }
});

// GET check if product is in wishlist
router.get('/check/:productId', async(req, res, next) => {
    try {
        const userId = req.query.user_id || null;
        const productId = req.params.productId;

        if (!userId) {
            return res.json({ inWishlist: false });
        }

        const [rows] = await pool.execute(
            'SELECT id FROM wishlists WHERE product_id = ? AND user_id = ?', [productId, userId]
        );

        res.json({ inWishlist: rows.length > 0, id: rows[0] ? rows[0].id : null });
    } catch (err) {
        console.error('Wishlist check error:', err.message || err);
        res.status(500).json({ error: 'Failed to check wishlist' });
    }
});

module.exports = router;