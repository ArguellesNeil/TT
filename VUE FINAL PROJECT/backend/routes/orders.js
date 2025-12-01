const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all orders with items and shipping address
router.get('/', async(req, res, next) => {
    try {
        const [orders] = await pool.execute(`
      SELECT * FROM orders 
      ORDER BY created_at DESC
    `);

        // Fetch items and shipping address for each order
        for (let order of orders) {
            // Fetch order items
            const [items] = await pool.execute(`
        SELECT oi.*, 
          COALESCE(oi.product_name, p.name) as product_name,
          p.brand, p.category,
          (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [order.id]);
            order.items = items;

            // Fetch shipping address
            const [addresses] = await pool.execute(`
        SELECT * FROM shipping_addresses WHERE order_id = ? LIMIT 1
      `, [order.id]);

            if (addresses.length > 0) {
                // Return as object for proper display in receipt
                const addr = addresses[0];
                order.shipping_address = {
                    line1: addr.line1,
                    line2: addr.line2,
                    city: addr.city,
                    province: addr.province,
                    postal_code: addr.postal_code,
                    country: addr.country || 'Philippines'
                };
            } else {
                order.shipping_address = order.shipping_address || 'N/A';
            }
        }

        res.json(orders);
    } catch (err) {
        console.error('Orders GET / error, returning fallback:', err.message || err);
        // Fallback mock when DB unavailable
        const now = new Date().toISOString();
        return res.json([{
            id: 1,
            order_code: 'ORD-DEMO-1',
            customer_name: 'Demo Customer',
            total: 0,
            status: 'pending',
            created_at: now,
            items: [],
            shipping_address: 'N/A'
        }]);
    }
});

// GET single order by ID with items and shipping address
router.get('/:id', async(req, res, next) => {
    try {
        const [orders] = await pool.execute(`
      SELECT * FROM orders WHERE id = ?
    `, [req.params.id]);

        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const order = orders[0];

        // Fetch order items
        const [items] = await pool.execute(`
      SELECT oi.*, 
        COALESCE(oi.product_name, p.name) as product_name,
        p.brand, p.category,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_main = 1 LIMIT 1) as image
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [req.params.id]);

        // Fetch shipping address
        const [addresses] = await pool.execute(`
      SELECT * FROM shipping_addresses WHERE order_id = ? LIMIT 1
    `, [req.params.id]);

        if (addresses.length > 0) {
            const addr = addresses[0];
            // Return as object for proper display in receipt
            order.shipping_address = {
                line1: addr.line1,
                line2: addr.line2,
                city: addr.city,
                province: addr.province,
                postal_code: addr.postal_code,
                country: addr.country || 'Philippines'
            };
        } else {
            order.shipping_address = order.shipping_address || 'N/A';
        }

        // Fetch any redeemed voucher applied to this order
        const [voucherRows] = await pool.execute(`
            SELECT voucher_code, reward_name, reward_type, reward_value, points_spent, used_at, expires_at
            FROM redeemed_vouchers
            WHERE order_id = ?
            ORDER BY used_at DESC
            LIMIT 1
        `, [req.params.id]);

        order.voucher = voucherRows.length ? voucherRows[0] : null;

        res.json({...order, items });
    } catch (err) {
        console.error('Orders GET /:id error, returning fallback:', err.message || err);
        // Fallback mock order
        const now = new Date().toISOString();
        return res.json({ id: req.params.id, order_code: 'ORD-DEMO-' + req.params.id, customer_name: 'Demo', total: 0, status: 'pending', created_at: now, items: [], shipping_address: 'N/A' });
    }
});

// POST create order
router.post('/', async(req, res, next) => {
    console.log('=== ORDER CREATION START ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    try {
        const connection = await pool.getConnection();
        console.log('Database connection acquired');

        try {
            await connection.beginTransaction();
            console.log('Transaction started');

            const {
                customer_id,
                customer_name,
                customer_email,
                customer_phone,
                items,
                subtotal,
                tax,
                shipping,
                shipping_method,
                estimated_delivery,
                discount,
                total,
                payment_method,
                payment_reference,
                payment_response,
                payment_status,
                status,
                shipping_address
            } = req.body;

            // Generate order code
            const orderCode = `ORD-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;

            // Use provided status/payment_status or default to 'pending'
            const finalStatus = status || 'pending';
            const finalPaymentStatus = payment_status || 'pending';

            // Insert order with all optional fields
            const [orderResult] = await connection.execute(
                `INSERT INTO orders 
         (order_code, customer_id, customer_name, customer_email, customer_phone, 
          subtotal, tax, shipping, shipping_method, estimated_delivery, discount, total, 
          payment_method, payment_reference, payment_response, payment_status, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                    orderCode,
                    customer_id || null,
                    customer_name,
                    customer_email,
                    customer_phone,
                    subtotal,
                    tax,
                    shipping,
                    shipping_method || null,
                    estimated_delivery || null,
                    discount || 0,
                    total,
                    payment_method,
                    payment_reference || null,
                    payment_response ? JSON.stringify(payment_response) : null,
                    finalPaymentStatus,
                    finalStatus
                ]
            );

            const orderId = orderResult.insertId;
            console.log(`Order created with ID: ${orderId}, Code: ${orderCode}`);

            // Insert order items and update stock
            console.log(`Processing ${items.length} items...`);
            for (const item of items) {
                console.log(`Processing item: ${item.product_name} (ID: ${item.product_id}) - Qty: ${item.quantity}`);

                await connection.execute(
                    `INSERT INTO order_items (order_id, product_id, product_name, quantity, price, subtotal) 
           VALUES (?, ?, ?, ?, ?, ?)`, [orderId, item.product_id, item.product_name, item.quantity, item.price, item.subtotal]
                );
                console.log(`Order item inserted for product ${item.product_id}`);

                // Update product stock
                console.log(`Updating stock: Current query: UPDATE products SET stock = stock - ${item.quantity} WHERE id = ${item.product_id}`);
                const [updateResult] = await connection.execute(
                    'UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]
                );
                console.log(`Stock update result - Affected rows: ${updateResult.affectedRows}, Changed rows: ${updateResult.changedRows}`);

                if (updateResult.affectedRows === 0) {
                    console.warn(`WARNING: No rows affected for product ${item.product_id}. Product might not exist!`);
                }
            }

            // Insert shipping address if provided
            if (shipping_address) {
                await connection.execute(
                    `INSERT INTO shipping_addresses 
           (order_id, line1, line2, city, province, postal_code, country) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`, [orderId, shipping_address.line1, shipping_address.line2 || null,
                        shipping_address.city, shipping_address.province,
                        shipping_address.postal_code, shipping_address.country || 'Philippines'
                    ]
                );
            }

            await connection.commit();
            console.log(`✓ Transaction committed successfully!`);
            console.log(`✓ Order ${orderCode} created with ${items.length} items. Stock updated.`);
            console.log('=== ORDER CREATION SUCCESS ===');

            return res.status(201).json({
                id: orderId,
                order_code: orderCode,
                message: 'Order created successfully'
            });
        } catch (err) {
            await connection.rollback();
            console.error('Transaction error during order creation:', err);
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error('Order creation failed:', err.message || err);
        console.error('Full error:', err);
        // Return proper error instead of mock response
        return res.status(500).json({
            error: 'Failed to create order and update stock',
            details: err.message,
            message: 'Database operation failed. Please check connection and try again.'
        });
    }
});

// PUT update order status
router.put('/:id/status', async(req, res, next) => {
    try {
        const { status, payment_status } = req.body;

        if (!status && !payment_status) {
            return res.status(400).json({ error: 'Status or payment_status is required' });
        }

        // Get order details before update
        const [orders] = await pool.execute(
            'SELECT customer_id, total, status FROM orders WHERE id = ?', [req.params.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const order = orders[0];
        const oldStatus = order.status;

        const [result] = await pool.execute(
            `UPDATE orders 
       SET status = COALESCE(?, status), 
           payment_status = COALESCE(?, payment_status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [status || null, payment_status || null, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // AUTO AWARD POINTS: If status changed to completed or delivered
        if (status && (status === 'completed' || status === 'delivered') &&
            oldStatus !== 'completed' && oldStatus !== 'delivered' &&
            order.customer_id && order.total) {

            try {
                const points = Math.floor(order.total / 100); // 1 point per ₱100

                // Award points
                await pool.execute(
                    `INSERT INTO user_rewards (user_id, total_points, available_points, total_spent) 
                     VALUES (?, ?, ?, ?) 
                     ON DUPLICATE KEY UPDATE 
                     total_points = total_points + VALUES(total_points),
                     available_points = available_points + VALUES(available_points),
                     total_spent = total_spent + VALUES(total_spent)`, [order.customer_id, points, points, order.total]
                );

                // Add to points history
                await pool.execute(
                    'INSERT INTO points_history (user_id, points, type, description, order_id) VALUES (?, ?, ?, ?, ?)', [order.customer_id, points, 'earned', `Earned from order #${req.params.id}`, req.params.id]
                );

                // Update tier level based on total spent
                const [rewards] = await pool.execute(
                    'SELECT total_spent FROM user_rewards WHERE user_id = ?', [order.customer_id]
                );

                if (rewards.length > 0) {
                    const totalSpent = parseFloat(rewards[0].total_spent);
                    let tier = 'Bronze';
                    if (totalSpent >= 100000) tier = 'Platinum';
                    else if (totalSpent >= 50000) tier = 'Gold';
                    else if (totalSpent >= 10000) tier = 'Silver';

                    await pool.execute(
                        'UPDATE user_rewards SET tier_level = ? WHERE user_id = ?', [tier, order.customer_id]
                    );
                }

                console.log(`✅ Awarded ${points} points to customer ${order.customer_id} for order #${req.params.id}`);
            } catch (pointsError) {
                console.error('Error awarding points:', pointsError);
                // Don't fail the order update if points fail
            }
        }

        res.json({ updated: true, message: 'Order status updated successfully' });
    } catch (err) {
        console.error('Error updating order status:', err);
        res.status(500).json({ error: 'Failed to update order status' });
    }
});

// PUT update order (customer info, status, payment status, tracking)
router.put('/:id', async(req, res, next) => {
    try {
        const { customer_name, customer_email, customer_phone, status, payment_status, tracking_number, courier } = req.body;

        // Build dynamic update query based on provided fields
        const updates = [];
        const values = [];

        if (customer_name !== undefined) {
            updates.push('customer_name = ?');
            values.push(customer_name);
        }
        if (customer_email !== undefined) {
            updates.push('customer_email = ?');
            values.push(customer_email);
        }
        if (customer_phone !== undefined) {
            updates.push('customer_phone = ?');
            values.push(customer_phone);
        }
        if (status !== undefined) {
            updates.push('status = ?');
            values.push(status);
        }
        if (payment_status !== undefined) {
            updates.push('payment_status = ?');
            values.push(payment_status);
        }
        if (tracking_number !== undefined) {
            updates.push('tracking_number = ?');
            values.push(tracking_number);
        }
        if (courier !== undefined) {
            updates.push('courier = ?');
            values.push(courier);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        updates.push('updated_at = CURRENT_TIMESTAMP');
        values.push(req.params.id);

        const [result] = await pool.execute(
            `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json({ updated: true, message: 'Order updated successfully' });
    } catch (err) {
        console.error('Error updating order:', err);
        res.status(500).json({ error: 'Failed to update order' });
    }
});

// GET orders by customer
router.get('/customer/:customerId', async(req, res, next) => {
    try {
        const [orders] = await pool.execute(`
      SELECT * FROM orders 
      WHERE customer_id = ?
      ORDER BY created_at DESC
    `, [req.params.customerId]);

        res.json(orders);
    } catch (err) {
        console.error('Error fetching customer orders:', err);
        res.status(500).json({ error: 'Failed to fetch customer orders' });
    }
});


module.exports = router;