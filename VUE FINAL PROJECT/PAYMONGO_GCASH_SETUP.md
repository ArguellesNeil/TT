# PayMongo GCash Integration Setup Guide

## Overview
PayMongo GCash integration has been successfully implemented in your TechTrack system. This allows customers to pay using GCash for their orders.

## What's Been Implemented

### Backend Changes
1. **New Payment Routes** (`backend/routes/payments.js`)
   - `/api/payments/create-gcash-source` - Creates GCash payment source
   - `/api/payments/check-source/:sourceId` - Verifies payment status
   - `/api/payments/webhook` - Handles PayMongo webhooks
   - `/api/payments/public-key` - Returns public key for frontend

2. **Database Updates**
   - Added `payment_reference` column to orders table (stores PayMongo source ID)
   - Added `payment_response` column to orders table (stores full payment data)
   - Migration file: `backend/migrations/add_payment_reference.sql`

3. **Orders Route Updates**
   - Modified to accept `payment_reference` and `payment_response` fields
   - Supports both Cash on Delivery and GCash payments

### Frontend Changes
1. **CheckoutPage.vue Updates**
   - Added `processGCashPayment()` function for GCash payment flow
   - Redirects to PayMongo GCash checkout page
   - Stores pending payment data in localStorage

2. **New Payment Callback Page** (`PaymentCallback.vue`)
   - Handles return from GCash payment
   - Verifies payment status with backend
   - Updates order status
   - Redirects to order success page

3. **Router Updates**
   - Added `/payment-callback` route (public access)

## Setup Instructions

### Step 1: Get PayMongo Account (FREE Test Account)

1. Go to https://dashboard.paymongo.com/signup
2. Sign up for a FREE account (no credit card required for testing)
3. Verify your email
4. Login to PayMongo Dashboard

### Step 2: Get API Keys

1. In PayMongo Dashboard, go to **Developers** → **API Keys**
2. Copy your **Test Public Key** (starts with `pk_test_`)
3. Copy your **Test Secret Key** (starts with `sk_test_`)

### Step 3: Configure Backend

1. Open `backend/.env` file
2. Replace the placeholder keys with your actual keys:
   ```
   PAYMONGO_SECRET_KEY=sk_test_YOUR_ACTUAL_SECRET_KEY_HERE
   PAYMONGO_PUBLIC_KEY=pk_test_YOUR_ACTUAL_PUBLIC_KEY_HERE
   ```

### Step 4: Apply Database Migration

Run this SQL in your MySQL database:
```sql
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(255) NULL AFTER payment_method,
ADD COLUMN IF NOT EXISTS payment_response TEXT NULL AFTER payment_reference;

CREATE INDEX IF NOT EXISTS idx_payment_reference ON orders(payment_reference);
```

Or use the migration file:
```bash
mysql -u root techtrack_db < "backend/migrations/add_payment_reference.sql"
```

### Step 5: Restart Backend Server

```bash
cd backend
npm start
```

### Step 6: Test GCash Payment (Test Mode)

1. Go to checkout page
2. Select **GCash** as payment method
3. Complete the form
4. Click "Place Order"
5. You'll be redirected to PayMongo's test GCash page
6. Use these **test credentials** (provided by PayMongo):
   - Any phone number (e.g., 09123456789)
   - OTP: Use `123456` or check PayMongo docs

7. Complete the test payment
8. You'll be redirected back to your site
9. Order status will be automatically updated to "paid"

## Test Payment Scenarios

PayMongo Test Mode allows you to test different scenarios:

### Successful Payment
- Use any test GCash number
- Complete the payment flow
- Order status: `paid`, Order: `processing`

### Failed Payment
- Cancel the payment on PayMongo page
- Click "Cancel" or close the window
- Order status: `failed`, Order: `cancelled`

## Payment Flow Diagram

```
Customer selects GCash → 
  Create PayMongo Source → 
    Create Order (pending) → 
      Redirect to GCash → 
        Customer pays → 
          Return to callback → 
            Verify payment → 
              Update order (paid) → 
                Show success page
```

## Important Notes

### Test Mode vs Production Mode
- **Current Setup: TEST MODE** (no real money)
- Test keys start with `sk_test_` and `pk_test_`
- For production, replace with live keys (`sk_live_`, `pk_live_`)

### Production Requirements
To go live with real payments:
1. Complete PayMongo business verification
2. Submit required documents
3. Get approved by PayMongo
4. Replace test keys with live keys in `.env`

### Security
- ✅ API keys are stored in `.env` (not in code)
- ✅ `.env` is in `.gitignore` (not committed to Git)
- ✅ Payment verification happens on backend
- ✅ Order status only updated after verification

### Features Preserved
- ✅ Cash on Delivery still works
- ✅ All existing checkout features intact
- ✅ Cart management unchanged
- ✅ Order tracking works for both payment methods
- ✅ Admin panel unaffected

## Troubleshooting

### "Payment source creation failed"
- Check if API keys are correct in `.env`
- Verify backend server is running
- Check browser console for errors

### "Payment verification failed"
- Ensure database migration was applied
- Check if `payment_reference` column exists
- Verify PayMongo webhook is accessible

### Orders stuck on "pending"
- Manual fix: Update order status in database
- Check payment status in PayMongo dashboard
- Verify callback page is accessible

## Testing Checklist

- [ ] PayMongo account created
- [ ] API keys added to `.env`
- [ ] Database migration applied
- [ ] Backend server restarted
- [ ] Can select GCash on checkout
- [ ] Redirects to PayMongo page
- [ ] Can complete test payment
- [ ] Returns to callback page
- [ ] Order status updates to paid
- [ ] Success page displays correctly

## Support

### PayMongo Documentation
- Docs: https://developers.paymongo.com/docs
- Test Cards: https://developers.paymongo.com/docs/testing
- Dashboard: https://dashboard.paymongo.com

### Need Help?
If you encounter issues:
1. Check PayMongo dashboard for payment logs
2. Check browser console for errors
3. Check backend logs for API errors
4. Verify database schema is correct

## Next Steps (Optional Enhancements)

1. **Add Card Payment** - PayMongo also supports credit/debit cards
2. **Add PayMaya** - Another e-wallet option
3. **Email Notifications** - Send payment confirmation emails
4. **SMS Notifications** - Send payment updates via SMS
5. **Webhook Setup** - Real-time payment status updates
6. **Admin Payment Reports** - Track GCash vs Cash orders

---

**Status**: ✅ Integration Complete & Ready for Testing
**Mode**: 🧪 Test Mode (Safe to test, no real money)
**Production**: 📋 Requires PayMongo business verification
