const express = require('express');
const router = express.Router();
const pool = require('../db');
// In-memory fallback store used when DB is not reachable (demo mode)
const fallbackProducts = [];

// GET all products
router.get('/', async(req, res, next) => {
    try {
        const [rows] = await pool.execute(`
      SELECT p.*, 
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
      FROM products p 
      ORDER BY p.featured DESC, p.created_at DESC
    `);
        res.json(rows);
    } catch (err) {
        console.error('Products list error (fallback):', err.message || err);
        // Return any in-memory fallback products so UI can still display created items
        return res.json(fallbackProducts);
    }
});

// GET single product by ID
router.get('/:id', async(req, res, next) => {
    try {
        const [products] = await pool.execute(`
      SELECT p.*, 
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
      FROM products p 
      WHERE p.id = ?
    `, [req.params.id]);

        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(products[0]);
    } catch (err) {
        next(err);
    }
});

// POST create product
router.post('/', async(req, res, next) => {
    try {
        const { name, sku, category, brand, description, price, stock, image } = req.body;

        const [result] = await pool.execute(
            `INSERT INTO products (name, sku, category, brand, description, price, stock, featured, is_new) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1)`, [name, sku, category, brand, description || '', price, stock || 0]
        );

        // Add image if provided
        if (image) {
            await pool.execute(
                'INSERT INTO product_images (product_id, image_url, is_main) VALUES (?, ?, 1)', [result.insertId, image]
            );
        }

        res.status(201).json({ id: result.insertId });
    } catch (err) {
        // If DB is not configured or connection fails, fallback to a mock success response
        console.error('Create product error (fallback):', err.message || err);
        try {
            const { name, sku, category, brand, description, price, stock, image } = req.body;
            const mockId = Date.now();
            const mockProduct = {
                id: mockId,
                name: name || 'Untitled Product',
                sku: sku || `SKU-${mockId}`,
                category: category || 'Uncategorized',
                brand: brand || 'Generic',
                description: description || '',
                price: price || 0,
                stock: stock || 0,
                image: image || null,
            };
            // store the mock product in-memory so it shows up for subsequent GET requests
            fallbackProducts.push(mockProduct);
            return res.status(201).json({ id: mockId, fallback: true, product: mockProduct });
        } catch (e) {
            // If fallback construction also fails, return a generic 500
            next(err);
        }
    }
});

// PUT update product
router.put('/:id', async(req, res, next) => {
    try {
        const { name, sku, category, brand, description, price, stock, image } = req.body;

        console.log('Updating product ID:', req.params.id);
        console.log('Update data:', { name, sku, category, brand, price, stock });

        // Validate required fields
        if (!name || !sku) {
            console.error('Validation failed: Missing name or sku');
            return res.status(400).json({ error: 'Product name and SKU are required' });
        }

        const [result] = await pool.execute(
            `UPDATE products 
       SET name=?, sku=?, category=?, brand=?, description=?, price=?, stock=? 
       WHERE id=?`, [name, sku, category || 'Uncategorized', brand || 'Generic', description || '', price, stock, req.params.id]
        );

        console.log('Update result - rows affected:', result.affectedRows);

        if (result.affectedRows === 0) {
            console.warn('No rows affected - product may not exist:', req.params.id);
            return res.status(404).json({ error: 'Product not found' });
        }

        // Update image if provided
        if (image) {
            // Check if product has an existing main image
            const [existingImages] = await pool.execute(
                'SELECT id FROM product_images WHERE product_id=? AND is_main=1', [req.params.id]
            );

            if (existingImages.length > 0) {
                // Update existing main image
                await pool.execute(
                    'UPDATE product_images SET image_url=? WHERE product_id=? AND is_main=1', [image, req.params.id]
                );
            } else {
                // Insert new main image
                await pool.execute(
                    'INSERT INTO product_images (product_id, image_url, is_main) VALUES (?, ?, 1)', [req.params.id, image]
                );
            }
            console.log('Image updated for product:', req.params.id);
        }

        // Fetch updated product to return
        const [updatedProduct] = await pool.execute(`
            SELECT p.*, 
                (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
            FROM products p 
            WHERE p.id = ?
        `, [req.params.id]);

        res.json({ updated: true, product: updatedProduct[0] });
    } catch (err) {
        console.error('Product update error:', err);
        console.error('Error stack:', err.stack);

        // Handle specific database errors
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'SKU already exists. Please use a unique SKU.' });
        }

        res.status(500).json({
            error: 'Failed to update product',
            details: err.message
        });
    }
});

// DELETE product
router.delete('/:id', async(req, res, next) => {
    try {
        await pool.execute('DELETE FROM product_images WHERE product_id=?', [req.params.id]);
        await pool.execute('DELETE FROM products WHERE id=?', [req.params.id]);
        res.json({ deleted: true });
    } catch (err) {
        next(err);
    }
});

// POST adjust stock: body { type: 'add'|'remove', quantity: number, reason?: string }
router.post('/adjust/:id', async(req, res, next) => {
    try {
        const { type, quantity } = req.body;
        const qty = Number(quantity) || 0;
        if (!['add', 'remove'].includes(type)) {
            return res.status(400).json({ error: 'Invalid adjustment type' });
        }

        if (qty <= 0) return res.status(400).json({ error: 'Quantity must be > 0' });

        if (type === 'add') {
            await pool.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [qty, req.params.id]);
        } else {
            await pool.execute('UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?', [qty, req.params.id]);
        }

        // Return updated product row if exists
        try {
            const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
            return res.json({ adjusted: true, product: rows[0] || null });
        } catch (e) {
            return res.json({ adjusted: true });
        }
    } catch (err) {
        // Fallback when DB unavailable: return mock success
        console.error('Product adjust error (fallback):', err.message || err);
        return res.json({ adjusted: true, fallback: true });
    }
});

module.exports = router;