const express = require('express');
const router = express.Router();
const pool = require('../db');

// PayMongo API configuration
const PAYMONGO_SECRET_KEY = process.env.PAYMONGO_SECRET_KEY;
const PAYMONGO_PUBLIC_KEY = process.env.PAYMONGO_PUBLIC_KEY;

if (!PAYMONGO_SECRET_KEY || !PAYMONGO_PUBLIC_KEY) {
    console.error('ERROR: PayMongo API keys are not configured. Please set PAYMONGO_SECRET_KEY and PAYMONGO_PUBLIC_KEY in your .env file');
}

// Create PayMongo source for GCash, GrabPay, etc.
router.post('/create-gcash-source', async(req, res) => {
    try {
        const { amount, description, redirect_success, redirect_failed, type } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Invalid amount' });
        }

        // PayMongo amount is in cents (multiply by 100)
        const amountInCents = Math.round(amount * 100);

        // Default to gcash if no type specified, but support other types
        const paymentType = type || 'gcash';

        const response = await fetch('https://api.paymongo.com/v1/sources', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${Buffer.from(PAYMONGO_SECRET_KEY + ':').toString('base64')}`
            },
            body: JSON.stringify({
                data: {
                    attributes: {
                        type: paymentType,
                        amount: amountInCents,
                        currency: 'PHP',
                        redirect: {
                            success: redirect_success || 'http://localhost:5173/payment-success',
                            failed: redirect_failed || 'http://localhost:5173/payment-failed'
                        },
                        billing: req.body.billing || {},
                        description: description || 'TechTrack Order Payment'
                    }
                }
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('PayMongo error:', data);
            return res.status(response.status).json({
                error: 'PayMongo API error',
                details: data.errors || data
            });
        }

        res.json({
            source_id: data.data.id,
            checkout_url: data.data.attributes.redirect.checkout_url,
            status: data.data.attributes.status
        });

    } catch (error) {
        console.error('Create payment source error:', error);
        res.status(500).json({ error: 'Failed to create payment source', details: error.message });
    }
});

// Check payment source status
router.get('/check-source/:sourceId', async(req, res) => {
    try {
        const { sourceId } = req.params;

        const response = await fetch(`https://api.paymongo.com/v1/sources/${sourceId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${Buffer.from(PAYMONGO_SECRET_KEY + ':').toString('base64')}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: 'Failed to check payment status',
                details: data
            });
        }

        const attributes = data.data.attributes;

        res.json({
            status: attributes.status,
            amount: attributes.amount / 100, // Convert from cents to PHP
            currency: attributes.currency,
            description: attributes.description,
            paid: attributes.status === 'chargeable' || attributes.status === 'paid'
        });

    } catch (error) {
        console.error('Check source error:', error);
        res.status(500).json({ error: 'Failed to check payment status', details: error.message });
    }
});

// Create payment intent (alternative method for cards)
router.post('/create-payment-intent', async(req, res) => {
    try {
        const { amount, description, payment_method_types } = req.body;

        const amountInCents = Math.round(amount * 100);

        const response = await fetch('https://api.paymongo.com/v1/payment_intents', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${Buffer.from(PAYMONGO_SECRET_KEY + ':').toString('base64')}`
            },
            body: JSON.stringify({
                data: {
                    attributes: {
                        amount: amountInCents,
                        payment_method_allowed: payment_method_types || ['card', 'gcash', 'paymaya'],
                        payment_method_options: {
                            card: { request_three_d_secure: 'any' }
                        },
                        currency: 'PHP',
                        description: description || 'TechTrack Order Payment',
                        statement_descriptor: 'TechTrack'
                    }
                }
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: 'PayMongo API error',
                details: data.errors || data
            });
        }

        res.json({
            payment_intent_id: data.data.id,
            client_key: data.data.attributes.client_key,
            status: data.data.attributes.status
        });

    } catch (error) {
        console.error('Create payment intent error:', error);
        res.status(500).json({ error: 'Failed to create payment intent', details: error.message });
    }
});

// Webhook handler for PayMongo events
router.post('/webhook', async(req, res) => {
    try {
        const event = req.body.data;

        console.log('PayMongo webhook received:', event.attributes.type);

        if (event.attributes.type === 'source.chargeable') {
            // Source is ready to be charged (payment successful)
            const sourceId = event.attributes.data.id;
            const amount = event.attributes.data.attributes.amount / 100;

            // Update order payment status in database
            // You'll need to store source_id with the order to match it here
            await pool.execute(
                `UPDATE orders 
         SET payment_status = 'paid', 
             status = 'processing',
             updated_at = CURRENT_TIMESTAMP
         WHERE payment_reference = ?`, [sourceId]
            );

            console.log(`Payment successful for source: ${sourceId}, amount: ₱${amount}`);
        }

        res.json({ received: true });

    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});

// Get PayMongo public key (for frontend)
router.get('/public-key', (req, res) => {
    res.json({ public_key: PAYMONGO_PUBLIC_KEY });
});

module.exports = router;