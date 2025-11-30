<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ordersApi } from '../../services/api';
import apiClient from '../../config/api';

const orders = ref<any[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const query = ref('');
const statusFilter = ref('all');
const selectedOrder = ref<any | null>(null);
const updating = ref(false);

async function fetchOrders() {
  loading.value = true; error.value = null;
  try {
    orders.value = await ordersApi.getAll();
  } catch (e: any) { error.value = e?.message || 'Failed to load orders'; } finally { loading.value = false; }
}

function formatDate(d: string) {
  try { return new Date(d).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return d; }
}

const filtered = () => {
  const q = (query.value || '').trim().toLowerCase();
  return orders.value.filter(o => {
    if (statusFilter.value !== 'all' && String(o.status).toLowerCase() !== statusFilter.value) return false;
    if (!q) return true;
    return String(o.order_code || o.id).toLowerCase().includes(q) || (o.customer_name || '').toLowerCase().includes(q) || (o.customer_email || '').toLowerCase().includes(q);
  });
};

async function viewOrder(o: any) {
  try {
    loading.value = true;
    selectedOrder.value = await ordersApi.getById(o.id || o.order_code);
  } catch (e: any) {
    alert('Failed to load order: ' + (e?.message || e));
  } finally { loading.value = false; }
}

function backToList() { selectedOrder.value = null; }

async function updateStatus() {
  if (!selectedOrder.value) return;
  try {
    updating.value = true;
    console.log('Updating order status:', selectedOrder.value.id, selectedOrder.value.status);
    // Backend exposes a dedicated status update route
    await apiClient.put(`/api/orders/${selectedOrder.value.id}/status`, { status: selectedOrder.value.status });
    console.log('Status updated successfully');
    // Refresh the orders list from backend
    await fetchOrders();
    // update local selected order
    const updated = orders.value.find(o => o.id === selectedOrder.value.id);
    if (updated) selectedOrder.value = { ...selectedOrder.value, status: updated.status };
    alert('Order status updated successfully!');
    // notify other tabs/clients to refresh this order
    try { localStorage.setItem('tt_order_update', JSON.stringify({ id: selectedOrder.value.id, ts: Date.now() })); } catch (e) {}
  } catch (e: any) {
    console.error('Failed to update status:', e);
    alert('Failed to update status: ' + (e?.response?.data?.error || e?.message || ''));
  } finally { updating.value = false; }
}

async function saveOrderInfo() {
  if (!selectedOrder.value) return;
  try {
    updating.value = true;
    console.log('Saving order info:', selectedOrder.value.id);
    // Update customer info (backend route added)
    await apiClient.put(`/api/orders/${selectedOrder.value.id}`, {
      customer_name: selectedOrder.value.customer_name,
      customer_email: selectedOrder.value.customer_email,
      customer_phone: selectedOrder.value.customer_phone
    });
    console.log('Order info saved successfully');
    // Refresh the orders list from backend
    await fetchOrders();
    // update local selected order
    const updated = orders.value.find(o => o.id === selectedOrder.value.id);
    if (updated) {
      selectedOrder.value = { ...selectedOrder.value, 
        customer_name: updated.customer_name,
        customer_email: updated.customer_email,
        customer_phone: updated.customer_phone
      };
    }
    alert('Order information saved successfully!');
    // notify other tabs/clients to refresh this order
    try { localStorage.setItem('tt_order_update', JSON.stringify({ id: selectedOrder.value.id, ts: Date.now() })); } catch (e) {}
  } catch (e: any) {
    console.error('Failed to save order info:', e);
    alert('Failed to save order information: ' + (e?.response?.data?.error || e?.message || ''));
  } finally { updating.value = false; }
}

async function saveTrackingInfo() {
  if (!selectedOrder.value) return;
  try {
    updating.value = true;
    console.log('Saving tracking info:', selectedOrder.value.id);
    await apiClient.put(`/api/orders/${selectedOrder.value.id}`, {
      tracking_number: selectedOrder.value.tracking_number,
      courier: selectedOrder.value.courier
    });
    console.log('Tracking info saved successfully');
    await fetchOrders();
    const updated = orders.value.find(o => o.id === selectedOrder.value.id);
    if (updated) {
      selectedOrder.value = { ...selectedOrder.value, 
        tracking_number: updated.tracking_number,
        courier: updated.courier
      };
    }
    alert('Tracking information saved successfully!');
    try { localStorage.setItem('tt_order_update', JSON.stringify({ id: selectedOrder.value.id, ts: Date.now() })); } catch (e) {}
  } catch (e: any) {
    console.error('Failed to save tracking info:', e);
    alert('Failed to save tracking information: ' + (e?.response?.data?.error || e?.message || ''));
  } finally { updating.value = false; }
}

onMounted(() => { fetchOrders(); });
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="text-2xl font-bold">Orders</h1>
      <p class="text-gray-600">Manage orders and update statuses</p>
    </div>

    <div v-if="!selectedOrder">
      <div class="flex items-center gap-3 mb-4">
        <input v-model="query" placeholder="Search orders by ID, customer name..." class="flex-1 px-4 py-2 border rounded" />
        <select v-model="statusFilter" class="px-3 py-2 border rounded">
          <option value="all">Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div v-if="loading" class="text-sm text-gray-600">Loading orders...</div>
      <div v-if="error" class="text-sm text-red-600">{{ error }}</div>

      <div v-if="orders.length" class="bg-white rounded-lg shadow-sm overflow-auto">
        <table class="w-full table-auto border-collapse">
          <thead>
            <tr class="text-left text-sm text-gray-600 bg-gray-50">
              <th class="p-4">Order ID</th>
              <th class="p-4">Customer</th>
              <th class="p-4">Date & Time</th>
              <th class="p-4">Total</th>
              <th class="p-4">Status</th>
              <th class="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in filtered()" :key="o.id" class="border-t">
              <td class="p-4 text-sm text-blue-600">#{{ o.order_code || o.id }}</td>
              <td class="p-4 text-sm">
                <div class="font-medium">{{ o.customer_name || 'Unknown' }}</div>
                <div class="text-xs text-gray-500">{{ o.customer_email || '' }}</div>
              </td>
              <td class="p-4 text-sm">{{ formatDate(o.created_at || o.date) }}</td>
              <td class="p-4 text-sm">₱{{ Number(o.total || o.subtotal || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) }}</td>
              <td class="p-4 text-sm">
                <span class="px-3 py-1 rounded-full text-xs font-medium" :class="{
                  'bg-yellow-100 text-yellow-800': String(o.status).toLowerCase()==='pending' || !o.status || o.status.trim()==='',
                  'bg-blue-100 text-blue-800': String(o.status).toLowerCase()==='processing',
                  'bg-purple-100 text-purple-800': String(o.status).toLowerCase()==='shipped',
                  'bg-green-100 text-green-800': String(o.status).toLowerCase()==='delivered',
                  'bg-emerald-100 text-emerald-800 font-semibold': String(o.status).toLowerCase()==='completed',
                  'bg-red-100 text-red-800': String(o.status).toLowerCase()==='cancelled'
                }">{{ o.status && o.status.trim() !== '' ? o.status : 'Pending' }}</span>
              </td>
              <td class="p-4 text-sm">
                <button class="px-3 py-1 bg-blue-600 text-white rounded" @click="viewOrder(o)">View</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Order Detail -->
    <div v-else>
      <!-- Back Button -->
      <button 
        @click="backToList" 
        class="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 transition-colors"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span class="font-medium">Back to Orders</span>
      </button>

      <!-- Order Details Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        
        <!-- Order Information Card -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
            <h3 class="text-lg font-semibold text-white">Order Information</h3>
            <p class="text-blue-100 text-sm">Customer & contact details</p>
          </div>
          
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Customer Name
              </label>
              <input 
                v-model="selectedOrder.customer_name" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter customer name"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input 
                v-model="selectedOrder.customer_email" 
                type="email"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="customer@example.com"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input 
                v-model="selectedOrder.customer_phone" 
                type="tel"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="09123456789"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Order Status
              </label>
              <span 
                class="inline-block px-4 py-2 rounded-full text-sm font-medium"
                :class="{
                  'bg-yellow-100 text-yellow-800': String(selectedOrder.status).toLowerCase()==='pending',
                  'bg-blue-100 text-blue-800': String(selectedOrder.status).toLowerCase()==='processing',
                  'bg-purple-100 text-purple-800': String(selectedOrder.status).toLowerCase()==='shipped',
                  'bg-green-100 text-green-800': String(selectedOrder.status).toLowerCase()==='delivered',
                  'bg-emerald-100 text-emerald-800': String(selectedOrder.status).toLowerCase()==='completed',
                  'bg-red-100 text-red-800': String(selectedOrder.status).toLowerCase()==='cancelled'
                }"
              >
                {{ selectedOrder.status || 'Pending' }}
              </span>
            </div>
          </div>

          <div class="px-6 py-4 bg-gray-50 border-t border-gray-100">
            <button 
              @click="saveOrderInfo"
              :disabled="updating"
              class="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              <span v-if="updating">Saving...</span>
              <span v-else>Save Info</span>
            </button>
          </div>
        </div>

        <!-- Update Status Card -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <h3 class="text-lg font-semibold text-white">Update Status</h3>
            <p class="text-indigo-100 text-sm">Change order status</p>
          </div>
          
          <div class="p-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Order Status
            </label>
            <select 
              v-model="selectedOrder.status" 
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all mb-6 bg-white"
            >
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <button 
              @click="updateStatus"
              :disabled="updating"
              class="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              <span v-if="updating">Updating...</span>
              <span v-else>Update Status</span>
            </button>

            <!-- Status Guide -->
            <div class="mt-6 p-4 bg-gray-50 rounded-lg">
              <p class="text-xs font-medium text-gray-700 mb-2">Status Guide:</p>
              <div class="space-y-1 text-xs text-gray-600">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-yellow-500"></span>
                  <span><strong>Pending:</strong> Order received</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                  <span><strong>Processing:</strong> Being prepared</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-purple-500"></span>
                  <span><strong>Shipped:</strong> Out for delivery</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-green-500"></span>
                  <span><strong>Delivered:</strong> Received by customer</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tracking Information Card -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="bg-gradient-to-r from-orange-600 to-red-600 px-6 py-4">
            <h3 class="text-lg font-semibold text-white">Tracking Information</h3>
            <p class="text-orange-100 text-sm">Shipping & courier details</p>
          </div>
          
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Tracking Number
              </label>
              <input 
                v-model="selectedOrder.tracking_number" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all font-mono"
                placeholder="Enter tracking number"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Courier
              </label>
              <select 
                v-model="selectedOrder.courier" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all bg-white"
              >
                <option value="">Select Courier</option>
                <option value="LBC">LBC Express</option>
                <option value="J&T Express">J&T Express</option>
                <option value="JRS Express">JRS Express</option>
                <option value="Ninja Van">Ninja Van</option>
                <option value="Flash Express">Flash Express</option>
                <option value="Lalamove">Lalamove</option>
                <option value="Grab Express">Grab Express</option>
                <option value="DHL">DHL</option>
                <option value="FedEx">FedEx</option>
              </select>
            </div>
          </div>

          <div class="px-6 py-4 bg-gray-50 border-t border-gray-100">
            <button 
              @click="saveTrackingInfo"
              :disabled="updating"
              class="w-full px-4 py-3 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              <span v-if="updating">Saving...</span>
              <span v-else>Save Tracking</span>
            </button>
          </div>
        </div>

        <!-- Order Items Card -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
            <h3 class="text-lg font-semibold text-white">Order Items</h3>
            <p class="text-emerald-100 text-sm">Products in this order</p>
          </div>
          
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Product</th>
                  <th class="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Quantity</th>
                  <th class="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
                  <th class="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Subtotal</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr 
                  v-for="(it, idx) in (selectedOrder.items || selectedOrder.order_items || [])" 
                  :key="idx"
                  class="hover:bg-gray-50 transition-colors"
                >
                  <td class="px-4 py-3 text-sm text-gray-800">
                    {{ it.product_name || it.name || it.product?.name }}
                  </td>
                  <td class="px-4 py-3 text-sm text-center text-gray-700 font-medium">
                    {{ it.quantity || it.qty || 1 }}
                  </td>
                  <td class="px-4 py-3 text-sm text-right text-gray-700">
                    ₱{{ Number(it.price || it.unit_price || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) }}
                  </td>
                  <td class="px-4 py-3 text-sm text-right font-medium text-gray-800">
                    ₱{{ Number(it.subtotal || (it.price||0)* (it.quantity||1)).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Total Section -->
          <div class="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-t border-gray-200">
            <div class="flex justify-between items-center">
              <span class="text-lg font-bold text-gray-800">Total:</span>
              <span class="text-2xl font-bold text-blue-600">
                ₱{{ Number(selectedOrder.total || selectedOrder.subtotal || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) }}
              </span>
            </div>
            <p class="text-xs text-gray-600 mt-1">
              {{ (selectedOrder.items || selectedOrder.order_items || []).length }} item(s) selected
            </p>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>
