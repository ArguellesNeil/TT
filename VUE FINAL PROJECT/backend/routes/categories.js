const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all categories
router.get('/', async(req, res, next) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM categories ORDER BY name ASC');
        res.json(rows);
    } catch (err) {
        console.error('Categories list error:', err.message || err);
        // Return default categories as fallback
        res.json([
            { id: 1, name: 'Desktop', description: 'Desktop computers' },
            { id: 2, name: 'Laptop', description: 'Laptops and notebooks' },
            { id: 3, name: 'Accessories', description: 'Computer accessories' },
            { id: 4, name: 'Components', description: 'PC components' },
            { id: 5, name: 'Peripherals', description: 'Peripherals' },
            { id: 6, name: 'Monitors', description: 'Monitors' },
            { id: 7, name: 'Audio', description: 'Audio equipment' },
            { id: 8, name: 'Software', description: 'Software' }
        ]);
    }
});

// POST create new category
router.post('/', async(req, res, next) => {
    try {
        const { name, description } = req.body;

        if (!name || name.trim() === '') {
            return res.status(400).json({ error: 'Category name is required' });
        }

        const trimmedName = name.trim();

        // Check if category already exists
        const [existing] = await pool.execute(
            'SELECT id FROM categories WHERE LOWER(name) = LOWER(?)', [trimmedName]
        );

        if (existing.length > 0) {
            return res.status(409).json({ error: 'Category already exists' });
        }

        const [result] = await pool.execute(
            'INSERT INTO categories (name, description) VALUES (?, ?)', [trimmedName, description || '']
        );

        res.status(201).json({
            id: result.insertId,
            name: trimmedName,
            description: description || '',
            message: 'Category created successfully'
        });
    } catch (err) {
        console.error('Category creation error:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Category already exists' });
        }
        next(err);
    }
});

// DELETE category
router.delete('/:id', async(req, res, next) => {
    try {
        const categoryId = req.params.id;

        // Check if category is in use
        const [productsUsing] = await pool.execute(
            'SELECT COUNT(*) as count FROM products WHERE category = (SELECT name FROM categories WHERE id = ?)', [categoryId]
        );

        if (productsUsing[0].count > 0) {
            return res.status(400).json({
                error: `Cannot delete category. ${productsUsing[0].count} product(s) are using this category.`
            });
        }

        const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [categoryId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ deleted: true, message: 'Category deleted successfully' });
    } catch (err) {
        console.error('Category deletion error:', err);
        next(err);
    }
});

module.exports = router;