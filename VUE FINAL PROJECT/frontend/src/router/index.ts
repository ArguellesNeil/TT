import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import AdminLayout from '../layouts/AdminLayout.vue';
import CustomerLayout from '../layouts/CustomerLayout.vue';
import Dashboard from '../pages/admin/Dashboard.vue';
import InventoryPage from '../pages/admin/InventoryPage.vue';
import ProductFormPage from '../pages/admin/ProductFormPage.vue';
import ProductsPage from '../pages/admin/ProductsPage.vue';
import POSPage from '../pages/admin/POSPage.vue';
import OrdersPage from '../pages/admin/OrdersPage.vue';
import CustomersPage from '../pages/admin/CustomersPage.vue';
import CustomerFormPage from '../pages/admin/CustomerFormPage.vue';
import CustomerViewPage from '../pages/admin/CustomerViewPage.vue';
import ReportsPage from '../pages/admin/ReportsPage.vue';
import AlertsPage from '../pages/admin/AlertsPage.vue';
import SettingsPage from '../pages/admin/SettingsPage.vue';
import ReviewsPage from '../pages/admin/ReviewsPage.vue';
import HomePage from '../pages/customer/HomePage.vue';
import ShopPage from '../pages/customer/ShopPage.vue';
import ProductDetail from '../pages/customer/ProductDetail.vue';
import CartPage from '../pages/customer/CartPage.vue';
import CheckoutPage from '../pages/customer/CheckoutPage.vue';
import OrderTracking from '../pages/customer/OrderTracking.vue';
import OrderSuccess from '../pages/customer/OrderSuccess.vue';
import PCBuilderPage from '../pages/customer/PCBuilderPage.vue';
import CustomPCBuilderPage from '../pages/customer/CustomPCBuilderPage.vue';
import LoginPage from '../pages/auth/LoginPage.vue';
import MyOrders from '../pages/customer/MyOrders.vue';
import WishlistPage from '../pages/customer/WishlistPage.vue';
import ProfilePage from '../pages/ProfilePage.vue';
import SmartphonesPage from '../pages/customer/SmartphonesPage.vue';
import ComponentsPage from '../pages/customer/ComponentsPage.vue';
import PaymentCallback from '../pages/customer/PaymentCallback.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: LoginPage,
    meta: { public: true },
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ['admin','cashier'] },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', component: Dashboard, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'products', component: ProductsPage, meta: { requiresAuth: true, roles: ['admin','cashier'] } },
      { path: 'inventory', component: InventoryPage, meta: { requiresAuth: true, roles: ['admin','cashier'] } },
      { path: 'inventory/new', component: ProductFormPage, meta: { requiresAuth: true, roles: ['admin','cashier'] } },
      { path: 'inventory/edit/:id', component: ProductFormPage, meta: { requiresAuth: true, roles: ['admin','cashier'] } },
      { path: 'pos', component: POSPage, meta: { requiresAuth: true, roles: ['admin','cashier'] } },
      { path: 'orders', component: OrdersPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'customers', component: CustomersPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'customers/new', component: CustomerFormPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'customers/edit/:id', component: CustomerFormPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'customers/:id', component: CustomerViewPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'reviews', component: ReviewsPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'reports', component: ReportsPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'alerts', component: AlertsPage, meta: { requiresAuth: true, roles: ['admin'] } },
      { path: 'settings', component: SettingsPage, meta: { requiresAuth: true, roles: ['admin'] } },
    ],
  },
  {
    path: '/',
    component: CustomerLayout,
    children: [
      { path: '', component: HomePage },
      { path: 'products', component: ShopPage },
      { path: 'laptop', component: ShopPage },
      { path: 'accessories', component: ShopPage },
      { path: 'desktop', component: ShopPage },
      { path: 'smartphones', component: SmartphonesPage },
      { path: 'components', component: ComponentsPage },
      { path: 'brands', component: () => import('../pages/customer/BrandsPage.vue') },
      { path: 'rewards', component: () => import('../pages/customer/RewardsPage.vue') },
      { path: 'product/:id', component: ProductDetail },
      { path: 'pc-builder', component: PCBuilderPage },
      { path: 'pc-builder/custom', component: CustomPCBuilderPage },
      { path: 'cart', component: CartPage },
      { path: 'checkout', component: CheckoutPage, meta: { public: true } },
      { path: 'payment-callback', component: PaymentCallback, meta: { public: true } },
      { path: 'order/:orderId', component: OrderTracking, meta: { requiresAuth: true, roles: ['admin','cashier','customer'] } },
      // Public order success page used right after checkout (does not require auth)
      { path: 'order-success/:orderId', component: OrderSuccess, meta: { public: true } },
      { path: 'my-orders', component: MyOrders },
      { path: 'wishlist', component: WishlistPage },
      { path: 'profile', component: ProfilePage, meta: { requiresAuth: true, roles: ['customer'] } },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

function landingPath(role: string) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'cashier') return '/admin/pos';
  if (role === 'customer') return '/';
  return '/login';
}


router.beforeEach(async (to, _from, next) => {
  const auth = useAuthStore();
  // Try to resolve current user once per session
  if (!auth.attemptedFetch) {
    await auth.fetchMe();
  }

  // Redirect authenticated users away from /login
  if (to.path === '/login' && auth.isAuthenticated) {
    return next(landingPath(auth.role));
  }

  const requiresAuth = to.matched.some(r => r.meta?.requiresAuth);
  if (requiresAuth && !auth.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } });
  }

  // Role-based access (case-insensitive comparison)
  const allowedRoles = to.meta?.roles as string[] | undefined;
  if (allowedRoles && auth.isAuthenticated) {
    const userRole = auth.role?.toLowerCase();
    const allowedRolesLower = allowedRoles.map(r => r.toLowerCase());
    if (!allowedRolesLower.includes(userRole)) {
      return next(landingPath(auth.role));
    }
  }

  // Allow public routes
  if (to.meta?.public === true) {
    return next();
  }

  next();
});

export default router;
