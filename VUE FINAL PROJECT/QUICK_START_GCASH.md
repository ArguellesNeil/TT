# 🚀 Quick Start - PayMongo GCash Integration

## ✅ What's Done
- ✅ Backend payment routes created
- ✅ Database migration applied
- ✅ Frontend checkout updated
- ✅ Payment callback page created
- ✅ NPM package installed
- ✅ All existing features preserved

## 📝 Setup Steps (5 minutes)

### 1. Get PayMongo Test Keys (FREE)
1. Go to: https://dashboard.paymongo.com/signup
2. Sign up (no credit card needed)
3. Go to **Developers** → **API Keys**
4. Copy both keys

### 2. Add Keys to .env
Open: `backend/.env`

Add your keys:
```env
PAYMONGO_SECRET_KEY=sk_test_YOUR_KEY_HERE
PAYMONGO_PUBLIC_KEY=pk_test_YOUR_KEY_HERE
```

### 3. Restart Backend
```bash
cd backend
npm start
```

## 🧪 Test Payment Flow

1. **Add products to cart**
2. **Go to checkout**
3. **Select "GCash"** as payment method
4. **Fill in customer details**
5. **Click "Place Order"**
6. **On PayMongo page:**
   - Enter any phone: `09123456789`
   - OTP: `123456` (test mode)
7. **Complete payment**
8. **Automatically redirected back**
9. **Order marked as PAID** ✅

## 🔑 Test Credentials (PayMongo Test Mode)
- Phone: Any (e.g., `09123456789`)
- OTP: `123456` or any 6 digits
- No real money is charged

## 💡 How It Works

### Payment Flow
```
Customer → GCash Selected → 
  PayMongo Creates Source → 
    Order Created (pending) → 
      Redirect to GCash → 
        Customer Pays → 
          Return to Site → 
            Verify Payment → 
              Update Order (paid) ✅
```

### Database Changes
New columns in `orders` table:
- `payment_reference` - Stores PayMongo source ID
- `payment_response` - Stores full payment data

## 📁 Files Changed

### Backend
- ✅ `routes/payments.js` - NEW payment API
- ✅ `routes/orders.js` - Added payment fields
- ✅ `server.js` - Added payments route
- ✅ `.env` - Added PayMongo keys
- ✅ `migrations/add_payment_reference.sql` - Database update

### Frontend
- ✅ `pages/customer/CheckoutPage.vue` - GCash payment logic
- ✅ `pages/customer/PaymentCallback.vue` - NEW callback page
- ✅ `router/index.ts` - Added callback route

## 🎯 Payment Methods Now Available

1. **Cash on Delivery** ✅ (existing, unchanged)
2. **GCash** ✅ (NEW - via PayMongo)
3. **Card** (ready to implement)
4. **PayPal** (placeholder)

## 🔒 Security Features
- ✅ API keys in .env (not in code)
- ✅ Backend payment verification
- ✅ Order status only updated after verification
- ✅ Payment reference stored for tracking

## ⚙️ Configuration

### Test Mode (Current)
- Keys: `sk_test_...` and `pk_test_...`
- No real money charged
- Test payments only

### Production Mode (Later)
- Get verified by PayMongo
- Use keys: `sk_live_...` and `pk_live_...`
- Real money transactions

## 🚨 Troubleshooting

### "Payment source creation failed"
→ Check API keys in `.env`

### "Order stuck on pending"
→ Check PayMongo dashboard for payment status

### "Redirect not working"
→ Make sure frontend is running on port 5173

## 📊 Admin Panel
- View GCash orders in Orders page
- Filter by payment method
- Check payment_reference for PayMongo ID

## 🎉 Ready to Test!

1. Add test keys to `.env`
2. Restart backend
3. Go to checkout
4. Select GCash
5. Test payment! 

---

**Need Help?**
- PayMongo Docs: https://developers.paymongo.com
- Test Mode: FREE, no credit card needed
- Support: Check PayMongo dashboard logs
