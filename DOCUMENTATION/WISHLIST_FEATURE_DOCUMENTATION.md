# Wishlist Feature Implementation

## Overview
Complete wishlist system implementation for TechTrack Vue.js customer-side application with heart icons, database persistence, and real-time UI updates.

## Features Implemented

### 1. Database Schema
**Table:** `wishlists`
- `id` (int, PRIMARY KEY, AUTO_INCREMENT)
- `user_id` (int, indexed)
- `product_id` (int, indexed)
- `created_at` (timestamp, DEFAULT CURRENT_TIMESTAMP)
- **Unique constraint:** (`user_id`, `product_id`) - prevents duplicate entries

**Location:** `backend/wishlists_table.sql`

### 2. Backend API Routes
**Base URL:** `/api/wishlist`

**Endpoints:**
1. **GET `/`** - Fetch all wishlist items
   - Query param: `user_id` (required)
   - Returns: Array of wishlist items with full product details (LEFT JOIN with products and product_images)
   - Response format: `[{ id, user_id, product_id, created_at, name, price, category, stock, image, brand, description }]`

2. **POST `/`** - Add product to wishlist
   - Body: `{ user_id, product_id }`
   - Validates: Product exists in database
   - Prevents: Duplicate entries (handled by UNIQUE constraint)
   - Returns: `{ id, user_id, product_id, created_at }`

3. **DELETE `/product/:productId`** - Remove product from wishlist
   - Query param: `user_id` (required)
   - URL param: `productId`
   - Returns: Success message

4. **GET `/check/:productId`** - Check if product is in wishlist
   - Query param: `user_id` (required)
   - URL param: `productId`
   - Returns: `{ inWishlist: boolean, id: number|null }`

**Location:** `backend/routes/wishlist.js`

### 3. Frontend State Management (Pinia Store)
**Store:** `wishlistStore` (`stores/wishlist.ts`)

**State:**
- `wishlistIds: Set<number>` - Set of product IDs for O(1) lookup
- `wishlistCount: number` - Total number of items
- `loading: boolean` - Loading state indicator

**Getters:**
- `isInWishlist(productId)` - Check if product is in wishlist
- `count` - Get total wishlist count

**Actions:**
- `loadWishlistIds()` - Fetch all wishlist items and populate Set
- `addToWishlist(productId)` - Add product to wishlist (POST API)
- `removeFromWishlist(productId)` - Remove product from wishlist (DELETE API)
- `toggleWishlist(productId)` - Add or remove based on current state

**Authentication:** Requires `useAuthStore().user.id`

### 4. Wishlist Page UI
**Route:** `/wishlist`
**Component:** `pages/customer/WishlistPage.vue`

**Features:**
- Blue header (#3B82F6) with heart icon and badge count
- "My Wishlist" title
- Responsive grid layout (1-4 columns based on screen size)
- Product cards with:
  - Product image
  - Product name (2-line clamp)
  - Price (formatted with ₱ symbol)
  - Stock status (In Stock / Out of Stock)
  - Remove button (X icon, top-right)
  - "Add to Cart" button (blue, with ShoppingCart icon)
- Empty state: Heart icon + "Your wishlist is empty" message
- Loading state: Spinner animation

**UI Matches:** User-provided screenshot with blue header, badge, grid cards

### 5. Product Cards - Heart Button Integration

#### ShopPage.vue
**Location:** `pages/customer/ShopPage.vue`

**Heart Button:**
- Position: Absolute top-right (top-2, right-2, z-10)
- Style: White/80% background, rounded-full, shadow-md
- Icon: Heart from lucide-vue-next (size 20)
- Color: Red when in wishlist, gray when not
- Fill: Solid when in wishlist, outline when not
- Click handler: `toggleWishlist(product)`
- Toast notifications: Success/error messages

**Initialization:**
- `onMounted`: Calls `wishlistStore.loadWishlistIds()` to sync state

### 6. Header Navigation Integration
**Component:** `components/EasyPCHeader.vue`

**Heart Icon:**
- Location: Top-right navigation bar (between Delivery and Cart icons)
- Icon: Heart from lucide-vue-next (size 20)
- Link: `router-link to="/wishlist"`
- Badge: Red circle with count (shows when `wishlistStore.count > 0`)
- Styling: White text, blue hover background (#1d4ed8)

**Initialization:**
- `onMounted`: Loads wishlist if user is authenticated
- Updates badge count automatically via Pinia reactivity

## File Structure

```
backend/
├── routes/
│   └── wishlist.js          # API endpoints
├── server.js                 # Added wishlist router registration
└── wishlists_table.sql      # Database schema

frontend/src/
├── stores/
│   └── wishlist.ts          # Pinia state management
├── pages/customer/
│   ├── WishlistPage.vue     # Wishlist page UI
│   └── ShopPage.vue         # Updated with heart buttons
├── components/
│   └── EasyPCHeader.vue     # Updated with wishlist icon
└── router/
    └── index.ts             # Added /wishlist route
```

## User Flow

1. **Browse Products** → User visits ShopPage, sees products with heart icons
2. **Add to Wishlist** → User clicks heart icon on any product
   - Heart turns red (filled)
   - Toast: "Product added to wishlist"
   - Badge count in header updates
3. **View Wishlist** → User clicks heart icon in header
   - Navigates to `/wishlist`
   - Sees all saved products in grid layout
4. **Remove from Wishlist** → User clicks X button on wishlist item
   - Item disappears from grid
   - Toast: "Product removed from wishlist"
   - Badge count updates
5. **Add to Cart** → User clicks "Add to Cart" on wishlist item
   - Product added to cart
   - Toast: "Product added to cart"
   - Item remains in wishlist

## Technical Details

### Authentication Requirements
- User must be logged in to use wishlist
- All API calls require `user_id` from `authStore.user.id`
- No guest/anonymous wishlist support

### Performance Optimizations
- Set data structure for O(1) product lookup
- Single API call to load all wishlist IDs on mount
- Optimistic UI updates (immediate visual feedback)
- Database indexes on `user_id` and `product_id`
- Unique constraint prevents duplicate entries

### Error Handling
- API errors caught and displayed via toast notifications
- Loading states prevent multiple simultaneous requests
- Empty states guide users when wishlist is empty
- Product validation before adding to wishlist

### Database Integrity
- Unique constraint: One entry per user-product pair
- Indexed columns for fast queries
- Timestamp tracking for created_at

## Testing Checklist

- [x] Database table created successfully
- [x] Backend API routes responding correctly
- [x] Wishlist store initialized and reactive
- [x] WishlistPage UI matches provided screenshot
- [x] Heart buttons added to product cards
- [x] Header heart icon added with badge
- [ ] Login and browse products
- [ ] Click heart on multiple products
- [ ] Verify badge count updates
- [ ] Navigate to wishlist page
- [ ] Remove items from wishlist
- [ ] Add items to cart from wishlist
- [ ] Verify heart state persists across page refreshes
- [ ] Test with multiple users (separate wishlists)

## API Usage Examples

### Add to Wishlist
```javascript
POST /api/wishlist
Body: { user_id: 1, product_id: 5 }
Response: { id: 10, user_id: 1, product_id: 5, created_at: "2024-01-15T10:30:00Z" }
```

### Get Wishlist
```javascript
GET /api/wishlist?user_id=1
Response: [
  {
    id: 10,
    user_id: 1,
    product_id: 5,
    created_at: "2024-01-15T10:30:00Z",
    name: "Gaming Laptop RTX 4060",
    price: 65000,
    category: "laptop",
    stock: 5,
    image: "https://...",
    brand: "ASUS",
    description: "..."
  }
]
```

### Remove from Wishlist
```javascript
DELETE /api/wishlist/product/5?user_id=1
Response: { message: "Removed from wishlist" }
```

## Known Limitations
- Requires user authentication (no guest support)
- No wishlist sharing functionality
- No bulk operations (add all to cart, clear wishlist)
- No wishlist product notifications (price drops, back in stock)

## Future Enhancements
- Add animations to heart button (scale, transition)
- Implement bulk operations
- Add wishlist sharing via link
- Email notifications for wishlist items on sale
- Move to wishlist from cart
- Wishlist history tracking

## Deployment Notes
1. Run `wishlists_table.sql` on production database
2. Ensure `backend/routes/wishlist.js` is deployed
3. Verify `server.js` includes wishlist router registration
4. Build frontend with updated components
5. Test authentication flow in production
6. Monitor database indexes performance

## Dependencies
- **Backend:** Express.js, MySQL
- **Frontend:** Vue 3, Pinia, Vue Router, lucide-vue-next
- **Database:** MySQL/MariaDB with InnoDB engine

## Server Configuration
- **Backend:** http://localhost:3000
- **Frontend:** http://localhost:5174
- **Database:** techtrack_db (MySQL)

---

**Implementation Date:** January 2024
**Status:** ✅ Complete - Ready for testing
**Author:** GitHub Copilot
