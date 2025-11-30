<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ordersApi } from '../../services/api';
import { useAuthStore } from '../../stores/auth';
import OrderTrackModal from '../../components/OrderTrackModal.vue';
import { Clock, Package, Truck, CheckCircle, XCircle, CheckCheck, ShoppingBag, Calendar, MapPin, CreditCard, ChevronDown, ChevronUp, Eye } from 'lucide-vue-next';

const router = useRouter();
const auth = useAuthStore();

const orders = ref<any[]>([]);
const loading = ref(false);
const initialLoad = ref(true);
const error = ref<string | null>(null);

const guestEmail = ref<string | null>(null);

const statusColors: Record<string,string> = {
  pending: 'bg-blue-100 text-blue-700',
  processing: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  completed: 'bg-emerald-100 text-emerald-800 font-semibold',
  cancelled: 'bg-red-100 text-red-700'
};

const statusIcons: Record<string, any> = {
  pending: Clock,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  completed: CheckCheck,
  cancelled: XCircle
};

async function loadOrders(silent = false) {
  if (!silent) loading.value = true;
  error.value = null;
  try {
    const all = await ordersApi.getAll();
    // determine filtering key: logged-in user or guest email
    let filtered = all;
    if (auth.user && auth.user.email) {
      filtered = all.filter(o => String(o.customer_email || '').toLowerCase() === String(auth.user?.email || '').toLowerCase() || String(o.customer_id) === String(auth.user?.id));
    } else {
      // try localStorage fallback saved at checkout
      try {
        const raw = localStorage.getItem('tt_last_order_data');
        if (raw) {
          const parsed = JSON.parse(raw);
          guestEmail.value = parsed.customer_email || parsed.customer || parsed.email || null;
        }
      } catch (e) {}
      if (guestEmail.value) {
        filtered = all.filter(o => String(o.customer_email || '').toLowerCase() === guestEmail.value?.toLowerCase());
      } else {
        // nothing to show for anonymous user
        filtered = [];
      }
    }

    // sort newest first
    filtered.sort((a:any,b:any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    orders.value = filtered;
  } catch (e: any) {
    if (!silent) error.value = e?.message || 'Failed to load orders';
  } finally { 
    loading.value = false;
    initialLoad.value = false;
  }
}

onMounted(() => { loadOrders(); window.addEventListener('storage', onStorage); startRefresh(); });
onUnmounted(() => { window.removeEventListener('storage', onStorage); stopRefresh(); });

function goToTrack(order:any) { router.push(`/order/${order.id}`); }
function shopAgain() { router.push('/products'); }

const hasOrders = computed(() => orders.value.length > 0);

// Modal tracking
const showTracker = ref(false);
const trackingOrderId = ref<number | string | undefined>(undefined);

// periodic refresh and storage-event driven refresh
let refreshInterval: number | null = null;
function onStorage(e: StorageEvent) {
  if (!e.key) return;
  if (e.key === 'tt_order_update') {
    try { loadOrders(true); } catch (err) {}
  }
}
function startRefresh() { stopRefresh(); refreshInterval = window.setInterval(() => { loadOrders(true); }, 15000); }
function stopRefresh() { if (refreshInterval) { clearInterval(refreshInterval); refreshInterval = null; } }

function getStatusIcon(status: string) {
  return statusIcons[status] || Clock;
}

function openTracker(order:any) {
  trackingOrderId.value = order.id;
  showTracker.value = true;
}

// Expandable order details
const expandedOrders = ref<Set<number>>(new Set());
function toggleOrderDetails(orderId: number) {
  if (expandedOrders.value.has(orderId)) {
    expandedOrders.value.delete(orderId);
  } else {
    expandedOrders.value.add(orderId);
  }
}

// Filter orders by status
const selectedFilter = ref<string>('all');
const filterOptions = [
  { value: 'all', label: 'All Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];

const filteredOrders = computed(() => {
  if (selectedFilter.value === 'all') return orders.value;
  return orders.value.filter(order => order.status === selectedFilter.value);
});

// Format date helper
function formatDate(date: string) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(date: string) {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 py-8">
    <div class="container mx-auto px-4 max-w-7xl">
      <!-- Header Section -->
      <div class="mb-8">
        <div class="flex items-center gap-3 mb-2">
          <div class="bg-blue-600 p-3 rounded-lg shadow-lg">
            <ShoppingBag class="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 class="text-3xl font-bold text-gray-900">My Orders</h1>
            <p class="text-sm text-gray-600 mt-1">Track and manage your order history</p>
          </div>
        </div>
        
        <!-- Stats Bar -->
        <div v-if="hasOrders" class="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white rounded-lg shadow-sm p-4 border-l-4 border-blue-500">
            <p class="text-xs text-gray-600 uppercase font-semibold">Total Orders</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ orders.length }}</p>
          </div>
          <div class="bg-white rounded-lg shadow-sm p-4 border-l-4 border-green-500">
            <p class="text-xs text-gray-600 uppercase font-semibold">Completed</p>
            <p class="text-2xl font-bold text-green-600 mt-1">{{ orders.filter(o => o.status === 'completed' || o.status === 'delivered').length }}</p>
          </div>
          <div class="bg-white rounded-lg shadow-sm p-4 border-l-4 border-yellow-500">
            <p class="text-xs text-gray-600 uppercase font-semibold">Processing</p>
            <p class="text-2xl font-bold text-yellow-600 mt-1">{{ orders.filter(o => o.status === 'processing' || o.status === 'shipped').length }}</p>
          </div>
          <div class="bg-white rounded-lg shadow-sm p-4 border-l-4 border-purple-500">
            <p class="text-xs text-gray-600 uppercase font-semibold">Total Spent</p>
            <p class="text-2xl font-bold text-purple-600 mt-1">₱{{ orders.reduce((sum, o) => sum + Number(o.total || 0), 0).toLocaleString(undefined, {minimumFractionDigits: 2}) }}</p>
          </div>
        </div>

        <!-- Filter Tabs -->
        <div v-if="hasOrders" class="mt-6 bg-white rounded-lg shadow-sm p-2 flex flex-wrap gap-2">
          <button 
            v-for="filter in filterOptions" 
            :key="filter.value"
            @click="selectedFilter = filter.value"
            :class="[
              'px-4 py-2 rounded-md text-sm font-medium transition-all',
              selectedFilter === filter.value 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            {{ filter.label }}
            <span v-if="filter.value !== 'all'" class="ml-2 px-2 py-0.5 rounded-full text-xs" :class="selectedFilter === filter.value ? 'bg-blue-500' : 'bg-gray-300'">
              {{ orders.filter(o => o.status === filter.value).length }}
            </span>
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading && initialLoad" class="text-center py-16">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
        <p class="text-gray-600 mt-6 text-lg font-medium">Loading your orders...</p>
        <p class="text-gray-500 text-sm mt-2">Please wait a moment</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="max-w-3xl mx-auto bg-white border-2 border-red-200 rounded-xl shadow-lg p-8 text-center">
        <div class="bg-red-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <XCircle class="w-8 h-8 text-red-600" />
        </div>
        <h2 class="text-xl font-bold text-gray-900 mb-2">Could not load orders</h2>
        <p class="text-gray-600 mb-6">{{ error }}</p>
        <button @click="() => loadOrders()" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md">
          Try Again
        </button>
      </div>

      <div v-else>
        <!-- Not Logged In State -->
        <div v-if="!auth.isAuthenticated && !guestEmail" class="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8 text-center">
          <div class="bg-blue-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag class="w-10 h-10 text-blue-600" />
          </div>
          <h2 class="text-2xl font-bold text-gray-900 mb-2">Sign in to view your orders</h2>
          <p class="text-gray-600 mb-6">Login to access your order history and track shipments</p>
          <div class="flex justify-center gap-3">
            <button @click="router.push('/login')" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md">
              Login
            </button>
            <button @click="shopAgain" class="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
              Continue Shopping
            </button>
          </div>
        </div>

        <!-- No Orders State -->
        <div v-else-if="!hasOrders" class="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-12 text-center">
          <div class="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
            <Package class="w-12 h-12 text-gray-400" />
          </div>
          <h2 class="text-2xl font-bold text-gray-900 mb-3">No orders yet</h2>
          <p class="text-gray-600 mb-8">Start shopping to see your orders here</p>
          <button @click="shopAgain" class="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-lg text-lg">
            Start Shopping
          </button>
        </div>

        <!-- Orders List -->
        <div v-else class="space-y-4">
          <div v-if="filteredOrders.length === 0" class="bg-white rounded-xl shadow-sm p-12 text-center">
            <Package class="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p class="text-gray-600 text-lg">No orders found for this filter</p>
          </div>

          <div v-for="order in filteredOrders" :key="order.id" class="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
            <!-- Order Header -->
            <div class="p-6">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="text-xs text-gray-500 uppercase font-semibold">Order</span>
                    <span class="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded">{{ order.order_code || order.id }}</span>
                  </div>
                  
                  <div class="flex items-center gap-2 text-gray-700 mb-2">
                    <Calendar class="w-4 h-4 text-gray-400" />
                    <span class="font-semibold">{{ formatDate(order.created_at) }}</span>
                    <span class="text-gray-400">•</span>
                    <span class="text-sm text-gray-600">{{ formatTime(order.created_at) }}</span>
                  </div>
                  
                  <div class="flex items-center gap-2 text-gray-600 text-sm">
                    <MapPin class="w-4 h-4 text-gray-400" />
                    <span>{{ order.customer_name || order.customer_email }}</span>
                  </div>
                </div>

                <div class="text-right ml-6">
                  <div :class="[statusColors[order.status && order.status.trim() !== '' ? order.status : 'pending'] || 'bg-gray-100 text-gray-700', 'px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 shadow-sm uppercase tracking-wide']">
                    <component :is="getStatusIcon(order.status && order.status.trim() !== '' ? order.status : 'pending')" class="w-4 h-4" />
                    {{ (order.status && order.status.trim() !== '' ? order.status : 'PENDING') }}
                  </div>
                </div>
              </div>

              <!-- Order Summary -->
              <div class="mt-6 grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                <div class="text-center">
                  <p class="text-xs text-gray-500 uppercase font-semibold mb-1">Items</p>
                  <p class="text-xl font-bold text-gray-900">{{ (order.items || []).length || 0 }}</p>
                </div>
                <div class="text-center border-x border-gray-200">
                  <p class="text-xs text-gray-500 uppercase font-semibold mb-1">Payment</p>
                  <div class="flex items-center justify-center gap-1">
                    <CreditCard class="w-4 h-4 text-gray-600" />
                    <p class="text-sm font-medium text-gray-900 capitalize">{{ order.payment_method || 'N/A' }}</p>
                  </div>
                </div>
                <div class="text-center">
                  <p class="text-xs text-gray-500 uppercase font-semibold mb-1">Total</p>
                  <p class="text-xl font-bold text-blue-600">₱{{ Number(order.total || order.total_amount || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</p>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="mt-6 flex flex-wrap gap-3">
                <button 
                  @click="openTracker(order)" 
                  class="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Truck class="w-4 h-4" />
                  Track Order
                </button>
                <button 
                  @click="toggleOrderDetails(order.id)" 
                  class="px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
                >
                  <Eye class="w-4 h-4" />
                  Details
                  <component :is="expandedOrders.has(order.id) ? ChevronUp : ChevronDown" class="w-4 h-4" />
                </button>
                <button 
                  @click="shopAgain" 
                  class="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
                >
                  <ShoppingBag class="w-4 h-4" />
                  Shop Again
                </button>
              </div>
            </div>

            <!-- Expandable Order Details -->
            <div v-if="expandedOrders.has(order.id)" class="border-t border-gray-200 bg-gray-50 p-6 animate-fadeIn">
              <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package class="w-5 h-5 text-blue-600" />
                Order Items
              </h3>
              
              <div v-if="order.items && order.items.length > 0" class="space-y-3">
                <div v-for="(item, idx) in order.items" :key="idx" class="bg-white rounded-lg p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
                  <div class="flex-1">
                    <p class="font-semibold text-gray-900">{{ item.product_name || item.name || 'Unknown Product' }}</p>
                    <div class="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span>Qty: <strong class="text-gray-900">{{ item.quantity || 0 }}</strong></span>
                      <span class="text-gray-400">•</span>
                      <span>₱{{ Number(item.price || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }} each</span>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-lg font-bold text-blue-600">₱{{ (Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString(undefined,{minimumFractionDigits:2}) }}</p>
                  </div>
                </div>
              </div>
              
              <div v-else class="text-center py-6 text-gray-500">
                <Package class="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p>No items found</p>
              </div>

              <!-- Order Details Grid -->
              <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-white rounded-lg p-4 shadow-sm">
                  <p class="text-xs text-gray-500 uppercase font-semibold mb-2">Shipping Address</p>
                  <div v-if="typeof order.shipping_address === 'object' && order.shipping_address !== null" class="text-sm text-gray-900">
                    <p>{{ order.shipping_address.line1 }}{{ order.shipping_address.line2 ? ', ' + order.shipping_address.line2 : '' }}</p>
                    <p>{{ order.shipping_address.city }}, {{ order.shipping_address.province }} {{ order.shipping_address.postal_code }}</p>
                    <p>{{ order.shipping_address.country }}</p>
                  </div>
                  <p v-else class="text-sm text-gray-900">{{ order.shipping_address || 'N/A' }}</p>
                </div>
                <div class="bg-white rounded-lg p-4 shadow-sm">
                  <p class="text-xs text-gray-500 uppercase font-semibold mb-2">Shipping Method</p>
                  <p class="text-sm text-gray-900 capitalize">{{ order.shipping_method || 'Standard' }}</p>
                </div>
                <div v-if="order.notes" class="bg-white rounded-lg p-4 shadow-sm md:col-span-2">
                  <p class="text-xs text-gray-500 uppercase font-semibold mb-2">Order Notes</p>
                  <p class="text-sm text-gray-900">{{ order.notes }}</p>
                </div>
              </div>

              <!-- Pricing Breakdown -->
              <div class="mt-6 bg-white rounded-lg p-4 shadow-sm">
                <p class="text-xs text-gray-500 uppercase font-semibold mb-3">Price Breakdown</p>
                <div class="space-y-2">
                  <div class="flex justify-between text-sm">
                    <span class="text-gray-600">Subtotal</span>
                    <span class="font-medium text-gray-900">₱{{ Number(order.subtotal || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                  </div>
                  <div v-if="order.tax && Number(order.tax) > 0" class="flex justify-between text-sm">
                    <span class="text-gray-600">Tax</span>
                    <span class="font-medium text-gray-900">₱{{ Number(order.tax || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                  </div>
                  <div v-if="order.shipping && Number(order.shipping) > 0" class="flex justify-between text-sm">
                    <span class="text-gray-600">Shipping</span>
                    <span class="font-medium text-gray-900">₱{{ Number(order.shipping || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                  </div>
                  <div v-if="order.discount && Number(order.discount) > 0" class="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span class="font-medium">-₱{{ Number(order.discount || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                  </div>
                  <div class="border-t border-gray-200 pt-2 flex justify-between">
                    <span class="font-bold text-gray-900">Total</span>
                    <span class="font-bold text-blue-600 text-lg">₱{{ Number(order.total || order.total_amount || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <OrderTrackModal :orderId="trackingOrderId" v-model="showTracker" />
</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}
</style>

