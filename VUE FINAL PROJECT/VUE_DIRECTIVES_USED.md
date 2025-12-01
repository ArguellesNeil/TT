# Vue Directives Used in TechTrack Project

This document lists all Vue.js directives used throughout the TechTrack e-commerce application.

## Core Vue Directives

### 1. **v-model** - Two-Way Data Binding
Used extensively for form inputs and user interactions.

**Usage Examples:**
- Login/Registration forms (email, password, name)
- Checkout forms (shipping address, contact info)
- Product forms (name, price, description, stock)
- Search inputs
- Filter selects
- Quantity inputs
- Voucher code inputs

**Files:** LoginPage.vue, CheckoutPage.vue, ProfilePage.vue, ProductFormPage.vue, CustomerFormPage.vue, POSPage.vue, SettingsPage.vue

---

### 2. **v-if / v-else / v-else-if** - Conditional Rendering
Controls element visibility based on conditions.

**Common Use Cases:**
- Authentication state checks (`v-if="auth.isAuthenticated"`)
- Loading states (`v-if="loading"`)
- Error messages (`v-if="errorMessage"`)
- Success messages (`v-if="successMessage"`)
- Role-based UI (`v-if="isAdmin"`, `v-if="isCashier"`)
- Empty states (`v-if="products.length === 0"`)
- Modal visibility (`v-if="showModal"`)
- Form mode switching (`v-if="!isRegister"` vs `v-else`)

**Files:** All major pages and components

---

### 3. **v-for** - List Rendering
Renders lists and collections of data.

**Common Iterations:**
- Product lists (`v-for="product in products"`)
- Cart items (`v-for="item in cartItems"`)
- Order lists (`v-for="order in orders"`)
- Category lists (`v-for="category in categories"`)
- Navigation items (`v-for="item in menuItems"`)
- Review lists (`v-for="review in reviews"`)
- Wishlist items (`v-for="item in wishlistItems"`)
- Reward tiers (`v-for="tier in tiers"`)
- Vouchers (`v-for="voucher in vouchers"`)
- Payment methods (`v-for="method in paymentMethods"`)

**Always used with `:key` attribute**

**Files:** HomePage.vue, ShopPage.vue, CartPage.vue, WishlistPage.vue, MyOrders.vue, ProductsPage.vue, OrdersPage.vue, RewardsPage.vue

---

### 4. **v-show** - Conditional Display (CSS-based)
Toggles element visibility using CSS display property.

**Usage:** Less frequently used than v-if in this project

---

### 5. **v-bind (:**) - Attribute Binding
Dynamically binds attributes to expressions.

**Common Bindings:**

**`:class`** - Dynamic CSS classes
```vue
:class="['active', { 'bg-blue-600': isActive }]"
:class="category.color"
```

**`:style`** - Inline styles
```vue
:style="{ background: banner.bg }"
```

**`:src`** - Image sources
```vue
:src="product.image || defaultImage"
```

**`:to`** - Vue Router links
```vue
:to="'/products/' + product.id"
:to="category.route"
```

**`:value`** - Input values
```vue
:value="option.id"
```

**`:disabled`** - Disabled state
```vue
:disabled="isLoading"
:disabled="stock === 0"
```

**`:key`** - Unique keys (required with v-for)
```vue
:key="product.id"
:key="index"
```

**`:type`** - Input types
```vue
:type="showPassword ? 'text' : 'password'"
```

**Files:** All components and pages

---

### 6. **v-on (@)** - Event Handling
Listens to DOM events and executes JavaScript.

**Event Types Used:**

**`@click`** - Click events (MOST COMMON)
```vue
@click="addToCart(product)"
@click="goToProduct(product.id)"
@click="removeItem(item.id)"
@click="showModal = true"
@click.stop="toggleWishlist(product)"
```

**`@submit`** - Form submissions
```vue
@submit.prevent="handleLogin"
@submit.prevent="saveProfile"
@submit.prevent="handleRegister"
```

**`@input`** - Input events
```vue
@input="handleSearch"
@input="updateQuantity"
```

**`@change`** - Change events
```vue
@change="onFileChange"
@change="onLogoChange"
```

**`@keyup`** - Keyboard up
```vue
@keyup.enter="verifyAndRegister"
@keyup.enter="handleSearch"
```

**`@keydown`** - Keyboard down
```vue
@keydown.enter.prevent="handleAddCategory"
```

**`@focus`** - Focus events

**`@blur`** - Blur events

**`@mouseenter`** - Mouse enter events

**`@mouseleave`** - Mouse leave events

**Files:** All interactive components

---

### 7. **v-slot** - Named Slots
Used for component slot content distribution.

**Files:** Custom components with slots

---

## Event Modifiers

### `.prevent`
Prevents default event behavior (e.g., form submission page reload)
```vue
@submit.prevent="handleLogin"
```

### `.stop`
Stops event propagation to parent elements
```vue
@click.stop="addToCart(product)"
@click.stop="toggleWishlist(product)"
```

### `.self`
Only triggers if the event target is the element itself
```vue
@click.self="closeModal"
```

---

## Key Modifiers

### `.enter`
Triggers on Enter key press
```vue
@keyup.enter="search"
@keydown.enter.prevent="submitForm"
```

---

## Directives NOT Used in This Project

The following standard Vue directives are **not found** in the codebase:

- **v-text** - Not used
- **v-html** - Not used (good for security - prevents XSS)
- **v-pre** - Not used
- **v-cloak** - Not used
- **v-once** - Not used

---

## Most Frequently Used Directives

Based on the codebase analysis:

1. **v-if / v-else** - Conditional rendering (used everywhere)
2. **v-for** - List rendering (all product/data lists)
3. **v-model** - Form inputs (all forms)
4. **@click** - User interactions (buttons, cards, links)
5. **:class** - Dynamic styling (conditional classes)
6. **:to** - Navigation (router-link)
7. **@submit.prevent** - Form handling
8. **:key** - List keys (required with v-for)

---

## Component Files Using Directives

### Customer Pages
- HomePage.vue
- ShopPage.vue
- ProductDetail.vue
- CartPage.vue
- CheckoutPage.vue
- MyOrders.vue
- WishlistPage.vue
- RewardsPage.vue
- SmartphonesPage.vue
- ComponentsPage.vue
- BrandsPage.vue
- PCBuilderPage.vue
- CustomPCBuilderPage.vue

### Admin Pages
- ProductsPage.vue
- OrdersPage.vue
- CustomersPage.vue
- InventoryPage.vue
- POSPage.vue
- ReportsPage.vue
- ReviewsPage.vue
- SettingsPage.vue

### Auth Pages
- LoginPage.vue

### Components
- EasyPCHeader.vue
- Footer.vue
- LocationModal.vue
- RatingForm.vue
- ReviewsList.vue
- HorizontalProductCard.vue
- StarRating.vue

### Layouts
- AdminLayout.vue

---

## Best Practices Observed

1. ✅ Always use `:key` with `v-for`
2. ✅ Use `@submit.prevent` to prevent form reloads
3. ✅ Use `@click.stop` to prevent event bubbling when needed
4. ✅ Avoid `v-html` for security (XSS prevention)
5. ✅ Use `v-if` for conditional rendering (performance)
6. ✅ Use shorthands (`:` for `v-bind`, `@` for `v-on`)

---

**Generated:** December 1, 2025  
**Project:** TechTrack E-Commerce Platform  
**Framework:** Vue 3 with Composition API
