const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/dashboard - aggregated stats for admin dashboard
router.get('/', async(req, res, next) => {
    try {
        // Total sales
        const [salesRows] = await pool.execute(`SELECT IFNULL(SUM(total),0) as total_sales FROM orders`);
        const total_sales = parseFloat(salesRows[0].total_sales) || 0;

        // Total products and low stock count
        const [prodRows] = await pool.execute(`SELECT COUNT(*) as total_products, SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) as low_stock_count FROM products`);
        const total_products = prodRows[0].total_products || 0;
        const low_stock_count = prodRows[0].low_stock_count || 0;

        // Orders today
        const [ordersTodayRows] = await pool.execute(`SELECT COUNT(*) as orders_today FROM orders WHERE DATE(created_at) = CURDATE()`);
        const orders_today = ordersTodayRows[0].orders_today || 0;

        // Weekly sales and orders (last 7 days)
        const [weeklyRows] = await pool.execute(`
      SELECT DATE(created_at) as day, IFNULL(SUM(total),0) as sales, COUNT(*) as orders
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at)
    `);
        const weekly_sales = {};
        const weekly_orders = {};
        // Ensure we include all 7 days
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            weekly_sales[key] = 0;
            weekly_orders[key] = 0;
        }
        weeklyRows.forEach(r => {
            const key = (r.day instanceof Date) ? r.day.toISOString().slice(0, 10) : (r.day + '').slice(0, 10);
            weekly_sales[key] = parseFloat(r.sales) || 0;
            weekly_orders[key] = r.orders || 0;
        });

        // Category sales
        const [catRows] = await pool.execute(`
      SELECT p.category, IFNULL(SUM(o.total),0) as sales
      FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      JOIN products p ON p.id = oi.product_id
      GROUP BY p.category
    `);
        const category_sales = {};
        catRows.forEach(r => { category_sales[r.category || 'Uncategorized'] = parseFloat(r.sales) || 0; });

        // Recent orders
        const [recentOrdersRows] = await pool.execute(`SELECT id, order_code, customer_name, total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 6`);

        // Low stock alerts (return product name and stock)
        const [lowStockRows] = await pool.execute(`SELECT id, name, stock FROM products WHERE stock <= 5 ORDER BY stock ASC LIMIT 10`);

        res.json({
            total_sales,
            low_stock_count,
            total_products,
            orders_today,
            weekly_sales,
            weekly_orders,
            category_sales,
            recent_orders: recentOrdersRows,
            low_stock_alerts: lowStockRows.map(p => ({ title: `Low stock: ${p.name}`, message: `${p.stock}` }))
        });
    } catch (err) {
        // If DB not configured or error, return safe defaults
        console.error('Dashboard error:', err.message || err);
        res.json({
            total_sales: 0,
            low_stock_count: 0,
            total_products: 0,
            orders_today: 0,
            weekly_sales: {},
            weekly_orders: {},
            category_sales: {},
            recent_orders: [],
            low_stock_alerts: []
        });
    }
});

module.exports = router;