require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const usersRouter = require('./routes/users');
const productsRouter = require('./routes/products');
const authRouter = require('./routes/auth');
const ordersRouter = require('./routes/orders');
const dashboardRouter = require('./routes/dashboard');
const wishlistRouter = require('./routes/wishlist');
const categoriesRouter = require('./routes/categories');
const paymentsRouter = require('./routes/payments');
const reviewsRouter = require('./routes/reviews');
const locationRouter = require('./routes/location');
const profileRouter = require('./routes/profile');
const settingsRouter = require('./routes/settings');
const rewardsRouter = require('./routes/rewards');

const app = express();
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));
app.use(express.json());

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Serve static files (product images)
app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.send({ message: 'API running...' }));
app.use('/api/users', usersRouter);
app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/shop', locationRouter);
app.use('/api/profile', profileRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/rewards', rewardsRouter);

// Basic error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error', detail: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));