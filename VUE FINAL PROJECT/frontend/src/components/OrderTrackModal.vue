<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { ordersApi } from '../services/api';
import { CheckCircle, X, Clock, Package, Truck, XCircle, CheckCheck } from 'lucide-vue-next';

const props = defineProps<{ orderId?: string | number; modelValue?: boolean }>();
const emit = defineEmits(['update:modelValue']);

const visible = ref(!!props.modelValue);
const loading = ref(false);
const order = ref<any>(null);
const error = ref<string | null>(null);
const pollInterval = ref<number | null>(null as any);

watch(() => props.modelValue, v => { visible.value = !!v; if (visible.value && props.orderId) loadOrder(); });

async function loadOrder() {
  if (!props.orderId) return;
  loading.value = true; error.value = null; order.value = null;
  try {
    const resp = await ordersApi.getById(props.orderId as any);
    order.value = resp;
  } catch (e: any) {
    error.value = e?.message || 'Failed to load order';
  } finally { loading.value = false; }
}

function close() { emit('update:modelValue', false); }

function printOrder() { window.print(); }

function startPolling() {
  stopPolling();
  // poll every 5 seconds
  pollInterval.value = window.setInterval(() => {
    if (visible.value && props.orderId) loadOrder();
  }, 5000) as any;
}

function stopPolling() {
  if (pollInterval.value) { clearInterval(pollInterval.value); pollInterval.value = null; }
}

function onStorage(e: StorageEvent) {
  if (!e.key) return;
  if (e.key === 'tt_order_update') {
    try {
      const data = JSON.parse(String(e.newValue));
      if (data && String(data.id) === String(props.orderId)) {
        loadOrder();
      }
    } catch (err) {}
  }
}

onMounted(() => { if (visible.value && props.orderId) loadOrder(); });
onMounted(() => { window.addEventListener('storage', onStorage); });
onUnmounted(() => { stopPolling(); window.removeEventListener('storage', onStorage); });

// start/stop polling when visibility changes
watch(visible, (v) => {
  if (v) startPolling(); else stopPolling();
});

const statusIcons: Record<string, any> = {
  pending: Clock,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  completed: CheckCheck,
  cancelled: XCircle
};

function getStatusIcon(status: string) {
  return statusIcons[status] || Clock;
}
</script>

<template>
  <div v-if="visible" class="fixed inset-0 z-70 flex items-start justify-center p-6 bg-black/40">
    <div class="w-full max-w-3xl bg-white rounded-lg shadow-lg overflow-auto" style="max-height:90vh">
      <div class="flex items-center justify-between p-4 border-b">
        <div class="flex items-center gap-3">
          <CheckCircle class="w-8 h-8 text-green-600" />
          <div>
            <h3 class="text-lg font-semibold">Order Tracking</h3>
            <p class="text-sm text-gray-600">Order details and shipment status</p>
          </div>
        </div>
        <button @click="close" class="p-2 rounded hover:bg-gray-100"><X class="w-5 h-5"/></button>
      </div>

      <div v-if="loading" class="p-6 text-center">
        <div class="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-3">Loading order...</p>
      </div>

      <div v-else-if="error" class="p-6">
        <div class="bg-red-50 border border-red-200 text-red-700 p-4 rounded">{{ error }}</div>
      </div>

      <div v-else-if="order" class="p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-gray-50 p-4 rounded">
            <div class="text-sm text-gray-500">Order Number</div>
            <div class="font-mono font-semibold text-lg mt-1">{{ order.order_code || order.id }}</div>

            <div class="mt-4 text-sm text-gray-500">Status</div>
            <div class="mt-1">
              <span :class="['px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-2',
                !order.status || order.status.trim() === '' || order.status === 'pending' ? 'bg-blue-100 text-blue-700' :
                order.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                order.status === 'shipped' ? 'bg-purple-100 text-purple-700' :
                order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                order.status === 'completed' ? 'bg-emerald-100 text-emerald-800 font-semibold' : 'bg-red-100 text-red-700']">
                <component :is="getStatusIcon(order.status && order.status.trim() !== '' ? order.status : 'pending')" class="w-4 h-4" />
                {{ (order.status && order.status.trim() !== '' ? order.status : 'PENDING').toUpperCase() }}
              </span>
            </div>

            <div class="mt-4">
              <div class="text-sm text-gray-500">Tracking Number</div>
              <div class="font-medium mt-1">{{ order.tracking_number || '—' }}</div>
            </div>

            <div class="mt-4 text-sm text-gray-500">Courier</div>
            <div class="font-medium">{{ order.courier || '—' }}</div>
          </div>

          <div class="p-4 bg-white border rounded">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-sm text-gray-500">Customer</div>
                <div class="font-medium">{{ order.customer_name || order.customer_email }}</div>
              </div>
              <div class="text-right">
                <div class="text-sm text-gray-500">Total</div>
                <div class="font-bold text-blue-600">₱{{ Number(order.total || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</div>
              </div>
            </div>

            <div class="mt-4">
              <div class="text-sm text-gray-500">Placed on</div>
              <div class="mt-1">{{ new Date(order.created_at).toLocaleString() }}</div>
            </div>

            <div class="mt-4">
              <h4 class="text-sm font-semibold mb-2">Items</h4>
              <div class="space-y-3">
                <div v-for="it in order.items" :key="it.id" class="flex items-center gap-3">
                  <img :src="it.image || 'https://via.placeholder.com/80'" class="w-12 h-12 object-cover rounded" />
                  <div class="flex-1">
                    <div class="font-medium text-sm">{{ it.product_name }}</div>
                    <div class="text-xs text-gray-500">Qty: {{ it.quantity }}</div>
                  </div>
                  <div class="text-sm font-semibold text-gray-700">₱{{ Number(it.subtotal || (it.price*it.quantity) || 0).toLocaleString(undefined,{minimumFractionDigits:2}) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button @click="close" class="px-4 py-2 border rounded">Close</button>
          <button @click="printOrder" class="px-4 py-2 bg-blue-600 text-white rounded">Print</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.z-70 { z-index: 70; }
</style>
