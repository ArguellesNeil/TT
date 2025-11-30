<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import apiClient from '../../config/api';
import { Package, Truck, CheckCircle, Clock, MapPin, Calendar } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
// Resolve order id from params or query to be tolerant of different redirects
const orderId = String(route.params.orderId || route.query?.orderId || route.query?.id || '');
const justPlaced = computed(() => {
  const q = route.query?.justPlaced;
  if (q === '1' || q === 'true') return true;
  // fallback: check localStorage for the id we just placed
  try {
    const last = localStorage.getItem('tt_last_order');
    if (last && String(last) === String(orderId)) {
      // clear the fallback flag so it doesn't persist forever
      localStorage.removeItem('tt_last_order');
      return true;
    }
  } catch (e) {}
  return false;
});
const fetchError = ref<string | null>(null);

const order = ref<any>(null);
const loading = ref(true);

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700'
};

const statusIcons = {
  pending: Clock,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: Package
};

const paymentStatusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700'
};

async function fetchOrder() {
  loading.value = true;
  fetchError.value = null;
  console.log('Fetching order id=', orderId);
  const controller = new AbortController();
  // safety timeout: abort request after 10s
  const timer = setTimeout(() => {
    try { controller.abort(); } catch (e) {}
  }, 10000);

  try {
    if (!orderId) throw new Error('Missing order id');
    const response = await apiClient.get(`/api/orders/${orderId}`, { signal: (controller as any).signal });
    order.value = response.data;
  } catch (err: any) {
    console.error('Failed to fetch order:', err && (err.message || err));
    fetchError.value = err?.message || 'Failed to load order details';
    (window as any).showToast?.(fetchError.value, 'error');
  } finally {
    clearTimeout(timer);
    loading.value = false;
  }
}

onMounted(() => {
  fetchOrder();
});

function goToShop() {
  router.push('/products');
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading order details...</p>
      </div>

      <div v-else-if="fetchError" class="max-w-4xl mx-auto">
        <div class="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
          <p class="font-semibold mb-2">Could not load order</p>
          <p class="text-sm mb-4">{{ fetchError }}</p>
          <div class="flex justify-center gap-3">
            <button @click="fetchOrder" class="px-4 py-2 bg-blue-600 text-white rounded">Retry</button>
            <button @click="router.push('/products')" class="px-4 py-2 border rounded">Return to shop</button>
          </div>
        </div>
      </div>

      <div v-else-if="order" class="max-w-4xl mx-auto">
        <div v-if="justPlaced" class="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 mb-6">
          <div class="flex items-start gap-3">
            <CheckCircle class="w-8 h-8 text-green-600" />
            <div>
              <h3 class="text-lg font-semibold">Order placed successfully!</h3>
              <p class="text-sm text-gray-700">Thank you — your order has been received. We've emailed you the order details.</p>
              <div class="mt-3">
                <button @click="goToShop" class="px-4 py-2 bg-blue-600 text-white rounded-md">Return to Shop</button>
              </div>
            </div>
          </div>
        </div>
        <!-- Order Header -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h1 class="text-2xl font-bold mb-2">Order {{ order.order_code }}</h1>
              <p class="text-sm text-gray-600 flex items-center gap-2">
                <Calendar :size="16" />
                Placed on {{ new Date(order.created_at).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                }) }}
              </p>
            </div>
            <div class="text-right">
              <span :class="[(statusColors as any)[order.status], 'px-4 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2']">
                <component :is="(statusIcons as any)[order.status]" :size="16" />
                {{ order.status.toUpperCase() }}
              </span>
              <p class="text-sm mt-2">
                <span :class="[(paymentStatusColors as any)[order.payment_status], 'px-3 py-1 rounded-full text-xs font-medium']">
                  {{ order.payment_status.toUpperCase() }}
                </span>
              </p>
            </div>
          </div>

          <div class="border-t pt-4">
            <p class="text-sm text-gray-600 mb-1">Tracking Number</p>
            <p class="font-mono font-semibold text-lg">{{ order.tracking_number || 'Not yet assigned' }}</p>
            <p class="text-sm text-gray-600 mt-2">Courier: <span class="font-medium">{{ order.courier || 'Not yet assigned' }}</span></p>
          </div>
        </div>

        <!-- Order Progress -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 class="text-xl font-bold mb-6">Order Progress</h2>
          <div class="flex items-center justify-between">
            <div class="flex flex-col items-center flex-1">
              <div :class="['w-12 h-12 rounded-full flex items-center justify-center', 
                ['pending', 'processing', 'shipped', 'delivered'].includes(order.status) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400']">
                <Clock :size="24" />
              </div>
              <p class="text-xs font-medium mt-2">Pending</p>
            </div>
            <div class="h-1 flex-1 bg-gray-200">
              <div :class="['h-full', ['processing', 'shipped', 'delivered'].includes(order.status) ? 'bg-blue-600' : 'bg-gray-200']"></div>
            </div>
            <div class="flex flex-col items-center flex-1">
              <div :class="['w-12 h-12 rounded-full flex items-center justify-center', 
                ['processing', 'shipped', 'delivered'].includes(order.status) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400']">
                <Package :size="24" />
              </div>
              <p class="text-xs font-medium mt-2">Processing</p>
            </div>
            <div class="h-1 flex-1 bg-gray-200">
              <div :class="['h-full', ['shipped', 'delivered'].includes(order.status) ? 'bg-blue-600' : 'bg-gray-200']"></div>
            </div>
            <div class="flex flex-col items-center flex-1">
              <div :class="['w-12 h-12 rounded-full flex items-center justify-center', 
                ['shipped', 'delivered'].includes(order.status) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400']">
                <Truck :size="24" />
              </div>
              <p class="text-xs font-medium mt-2">Shipped</p>
            </div>
            <div class="h-1 flex-1 bg-gray-200">
              <div :class="['h-full', order.status === 'delivered' ? 'bg-green-600' : 'bg-gray-200']"></div>
            </div>
            <div class="flex flex-col items-center flex-1">
              <div :class="['w-12 h-12 rounded-full flex items-center justify-center', 
                order.status === 'delivered' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-400']">
                <CheckCircle :size="24" />
              </div>
              <p class="text-xs font-medium mt-2">Delivered</p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Order Items -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-bold mb-4">Order Items</h2>
            <div class="space-y-4">
              <div
                v-for="item in order.items"
                :key="item.id"
                class="flex gap-4 pb-4 border-b border-gray-200 last:border-0"
              >
                <img
                  :src="item.image || 'https://via.placeholder.com/80'"
                  :alt="item.product_name"
                  class="w-20 h-20 object-cover rounded"
                />
                <div class="flex-1">
                  <p class="font-medium">{{ item.product_name }}</p>
                  <p class="text-sm text-gray-600">Qty: {{ item.quantity }}</p>
                  <p class="text-sm font-semibold text-blue-600 mt-1">
                    ₱{{ item.subtotal.toLocaleString(undefined, {minimumFractionDigits: 2}) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Summary -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-bold mb-4">Order Summary</h2>
            <div class="space-y-3">
              <div class="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>₱{{ order.subtotal.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Tax</span>
                <span>₱{{ order.tax.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span>₱{{ order.shipping.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div v-if="order.discount > 0" class="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-₱{{ order.discount.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span class="text-blue-600">₱{{ order.total.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
            </div>

            <div class="mt-6 pt-6 border-t">
              <p class="text-sm font-medium mb-2">Payment Method</p>
              <p class="text-gray-700">{{ order.payment_method.toUpperCase() }}</p>
            </div>

            <div class="mt-4">
              <p class="text-sm font-medium mb-2 flex items-center gap-2">
                <MapPin :size="16" />
                Shipping Address
              </p>
              <p class="text-sm text-gray-700">{{ order.customer_name }}</p>
              <p class="text-sm text-gray-600">{{ order.customer_phone }}</p>
              <p class="text-sm text-gray-600 mt-2">{{ order.customer_email }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-12">
        <Package class="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h2 class="text-2xl font-semibold mb-2">Order not found</h2>
        <p class="text-gray-600">The order you're looking for doesn't exist.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
