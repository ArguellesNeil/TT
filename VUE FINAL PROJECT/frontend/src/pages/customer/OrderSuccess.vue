<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import apiClient from '../../config/api';
import { CheckCircle } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const orderId = String(route.params.orderId || route.query?.orderId || '');

const loading = ref(true);
const error = ref<string | null>(null);
const order = ref<any>(null);
const printArea = ref<HTMLElement | null>(null);

function printReceipt() {
  if (!order.value) return;
  try {
    const popup = window.open('', '_blank');
    if (!popup) {
      (window as any).showToast?.('Unable to open print window', 'error');
      return;
    }

    const itemsRows = (order.value.items || []).map((it: any) => `
      <tr>
        <td style="padding:12px 8px; border-bottom:1px solid #e5e7eb">${(it.product_name || '')}</td>
        <td style="padding:12px 8px; text-align:center; border-bottom:1px solid #e5e7eb">${it.quantity}</td>
        <td style="padding:12px 8px; text-align:right; border-bottom:1px solid #e5e7eb; font-weight:600">₱${((it.subtotal || (it.price*it.quantity)) || 0).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
      </tr>
    `).join('');

    const shippingAddress = order.value.shipping_address || {};
    const addressLine1 = shippingAddress.line1 || '';
    const addressLine2 = shippingAddress.line2 || '';
    const city = shippingAddress.city || '';
    const province = shippingAddress.province || '';
    const postalCode = shippingAddress.postal_code || '';
    const country = shippingAddress.country || 'Philippines';
    const voucherInfo = order.value.voucher || null;
    const discountAmount = Number(order.value.discount || 0);
    const paymentMethodLabel = order.value.payment_method ? String(order.value.payment_method).toUpperCase() : 'Not specified';

    const discountRow = discountAmount > 0 ? `
              <tr>
                <td>Discount${voucherInfo ? ` (Voucher ${voucherInfo.voucher_code})` : ''}</td>
                <td style="text-align:right; font-weight:600; color:#dc2626">-₱${discountAmount.toLocaleString(undefined,{minimumFractionDigits:2})}</td>
              </tr>
    ` : '';

    const voucherNote = voucherInfo ? `
          <p><strong>Voucher Used:</strong> ${voucherInfo.voucher_code} &mdash; ${voucherInfo.reward_name}</p>
    ` : '';

    const html = `<!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Receipt ${order.value.order_code || order.value.id}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            color: #1f2937; 
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
            background: #fff;
            line-height: 1.6;
          }
          .receipt-header {
            text-align: center;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .receipt-header h1 { 
            font-size: 32px;
            color: #1e40af;
            margin-bottom: 8px;
            font-weight: 700;
          }
          .receipt-header .tagline {
            color: #6b7280;
            font-size: 14px;
            letter-spacing: 0.5px;
          }
          .order-info {
            background: #f9fafb;
            border-left: 4px solid #2563eb;
            padding: 16px 20px;
            margin-bottom: 30px;
            border-radius: 4px;
          }
          .order-info p {
            margin: 6px 0;
            font-size: 15px;
          }
          .order-info strong {
            color: #1f2937;
            font-weight: 600;
          }
          .section-title {
            font-size: 18px;
            font-weight: 700;
            color: #1f2937;
            margin: 30px 0 16px 0;
            padding-bottom: 8px;
            border-bottom: 2px solid #e5e7eb;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            background: #fff;
          }
          thead tr {
            background: #f3f4f6;
          }
          th {
            padding: 12px 8px;
            text-align: left;
            font-weight: 600;
            color: #374151;
            border-bottom: 2px solid #d1d5db;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          th.center { text-align: center; }
          th.right { text-align: right; }
          td {
            font-size: 15px;
            color: #4b5563;
          }
          .summary-section {
            margin-top: 30px;
            display: flex;
            justify-content: flex-end;
          }
          .summary-table {
            width: 350px;
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
          }
          .summary-table table {
            background: transparent;
          }
          .summary-table td {
            padding: 10px 12px;
            border: none;
            font-size: 15px;
          }
          .summary-table tr {
            border-bottom: 1px solid #e5e7eb;
          }
          .summary-table tr:last-child {
            border-bottom: none;
          }
          .summary-table .total-row {
            background: #dbeafe;
            font-weight: 700;
            font-size: 18px;
            color: #1e40af;
          }
          .summary-table .total-row td {
            padding: 14px 12px;
          }
          .address-section {
            margin-top: 35px;
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #8b5cf6;
          }
          .address-section h3 {
            font-size: 16px;
            font-weight: 700;
            color: #6d28d9;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .address-content {
            color: #374151;
            font-size: 15px;
            line-height: 1.7;
          }
          .address-content p {
            margin: 4px 0;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 13px;
          }
          @media print {
            body { padding: 20px; }
            .receipt-header { page-break-after: avoid; }
            .summary-section { page-break-inside: avoid; }
            .address-section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="receipt-header">
          <h1>Order Receipt</h1>
          <p class="tagline">Thank you for your purchase</p>
        </div>

        <div class="order-info">
          <p><strong>Order Number:</strong> ${order.value.order_code || order.value.id}</p>
          <p><strong>Date Placed:</strong> ${new Date(order.value.created_at || Date.now()).toLocaleString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
          })}</p>
          <p><strong>Payment Method:</strong> ${paymentMethodLabel}</p>
          ${voucherNote}
        </div>

        <h2 class="section-title">Items</h2>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th class="center" style="width:100px">Qty</th>
              <th class="right" style="width:150px">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <div class="summary-section">
          <div class="summary-table">
            <table>
              <tr>
                <td>Subtotal</td>
                <td style="text-align:right; font-weight:600">₱${(order.value.subtotal || 0).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
              </tr>
              <tr>
                <td>Tax</td>
                <td style="text-align:right; font-weight:600">₱${(order.value.tax || 0).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
              </tr>
              <tr>
                <td>Shipping</td>
                <td style="text-align:right; font-weight:600">₱${(order.value.shipping || 0).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
              </tr>
              ${discountRow}
              <tr class="total-row">
                <td>Total</td>
                <td style="text-align:right">₱${(order.value.total || 0).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
              </tr>
            </table>
          </div>
        </div>

        <div class="address-section">
          <h3>📍 Shipping Address</h3>
          <div class="address-content">
            <p><strong>${addressLine1}${addressLine2 ? ' ' + addressLine2 : ''}</strong></p>
            <p>${city}${province ? ', ' + province : ''} ${postalCode}</p>
            ${country ? `<p>${country}</p>` : ''}
          </div>
        </div>

        <div class="footer">
          <p>If you have any questions about this order, please contact our support team.</p>
          <p style="margin-top:8px; font-weight:600;">TechTrack Event - Quality Products Delivered</p>
        </div>
      </body>
      </html>`;

    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    // Give the popup a moment to render then print
    setTimeout(() => { try { popup.focus(); popup.print(); } catch (e) { console.error(e); } }, 300);
  } catch (e) {
    console.error('Print failed', e);
    (window as any).showToast?.('Failed to print receipt', 'error');
  }
}

async function loadOrder() {
  loading.value = true;
  error.value = null;

  // Try localStorage fallback first (data saved at checkout)
  try {
    const raw = localStorage.getItem('tt_last_order_data');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (String(parsed.id) === String(orderId)) {
        order.value = parsed;
        // Remove fallback so it won't persist
        localStorage.removeItem('tt_last_order_data');
        loading.value = false;
        return;
      }
    }
  } catch (e) {
    // ignore parse errors
  }

  // Otherwise fetch from API
  try {
    const resp = await apiClient.get(`/api/orders/${orderId}`);
    order.value = resp.data;
  } catch (err: any) {
    console.error('OrderSuccess: failed to fetch order', err && (err.message || err));
    error.value = err?.response?.data?.error || err?.message || 'Failed to load order';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadOrder();
});

function goToShop() { router.push('/products'); }
function goToOrderTracking() { router.push(`/order/${orderId}`); }

const subtotal = computed(() => order.value?.subtotal || order.value?.items?.reduce((s:any,i:any)=>s+(i.subtotal||0),0) || 0);
const tax = computed(() => order.value?.tax || 0);
const shipping = computed(() => order.value?.shipping || 0);
const total = computed(() => order.value?.total || subtotal.value + tax.value + shipping.value);
const discount = computed(() => Number(order.value?.discount || 0));
const voucher = computed(() => order.value?.voucher || null);
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-12">
    <div class="container mx-auto px-4">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-6 text-lg font-medium">Loading your order details...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="max-w-2xl mx-auto">
        <div class="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 rounded-2xl p-8 shadow-lg">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </div>
            <h2 class="text-2xl font-bold text-red-800">Could not load order</h2>
          </div>
          <p class="text-red-700 mb-6">{{ error }}</p>
          <div class="flex gap-3">
            <button @click="loadOrder" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all transform hover:scale-105">
              Retry
            </button>
            <button @click="goToShop" class="px-6 py-3 bg-white border-2 border-gray-300 hover:border-blue-500 text-gray-700 font-semibold rounded-xl transition-all">
              Return to shop
            </button>
          </div>
        </div>
      </div>

      <!-- Success State -->
      <div v-else-if="order" class="max-w-5xl mx-auto">
        <!-- Success Header -->
        <div class="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl shadow-2xl p-8 mb-6 text-white relative overflow-hidden">
          <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
          <div class="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
          <div class="relative z-10 flex items-center gap-6">
            <div class="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center animate-bounce-slow">
              <CheckCircle class="w-12 h-12 text-white" stroke-width="2.5" />
            </div>
            <div>
              <h1 class="text-4xl font-extrabold mb-2 drop-shadow-lg">Order Confirmed!</h1>
              <p class="text-xl text-green-50 mb-3">Thank you for your purchase</p>
              <div class="flex flex-wrap items-center gap-4">
                <div class="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
                  <span class="text-sm font-semibold">Order #{{ order.order_code || order.id }}</span>
                </div>
                <div class="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
                  <span class="text-sm font-semibold">{{ new Date(order.created_at || Date.now()).toLocaleDateString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Items Purchased -->
            <div class="bg-white rounded-3xl shadow-xl p-8 border-2 border-gray-100">
              <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900">Items Purchased</h2>
              </div>
              <div class="space-y-4">
                <div 
                  v-for="item in order.items" 
                  :key="item.id" 
                  class="flex gap-5 items-center p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl border-2 border-gray-100 hover:border-blue-300 transition-all"
                >
                  <div class="relative w-24 h-24 flex-shrink-0 bg-white rounded-xl overflow-hidden shadow-md">
                    <img 
                      :src="item.product_image || item.image || 'https://via.placeholder.com/100'" 
                      class="w-full h-full object-cover" 
                      :alt="item.product_name"
                      @error="(e) => (e.target as HTMLImageElement).src = 'https://via.placeholder.com/100?text=No+Image'"
                    />
                  </div>
                  <div class="flex-1 min-w-0">
                    <h3 class="font-bold text-gray-900 text-lg mb-1 truncate">{{ item.product_name }}</h3>
                    <div class="flex items-center gap-4 text-sm text-gray-600">
                      <span class="px-3 py-1 bg-white rounded-full border border-gray-300 font-medium">
                        Qty: {{ item.quantity }}
                      </span>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      ₱{{ (item.subtotal || (item.price*item.quantity)).toLocaleString(undefined,{minimumFractionDigits:2}) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Shipping Information -->
            <div class="bg-white rounded-3xl shadow-xl p-8 border-2 border-gray-100">
              <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900">Shipping Information</h2>
              </div>
              <div class="space-y-4">
                <div v-if="order.shipping_method" class="flex items-start gap-3">
                  <div class="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
                      <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z"/>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-500 mb-1">Shipping Method</p>
                    <p class="text-gray-900 font-medium">{{ order.shipping_method }}</p>
                  </div>
                </div>
                <div v-if="order.estimated_delivery" class="flex items-start gap-3">
                  <div class="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-500 mb-1">Estimated Delivery</p>
                    <p class="text-gray-900 font-medium">{{ order.estimated_delivery }}</p>
                  </div>
                </div>
                <div v-if="order.courier" class="flex items-start gap-3">
                  <div class="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                      <path fill-rule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-500 mb-1">Courier</p>
                    <p class="text-gray-900 font-medium">{{ order.courier }}</p>
                  </div>
                </div>
                <div class="pt-4 border-t-2 border-gray-100">
                  <div class="flex items-start gap-3">
                    <div class="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg class="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
                      </svg>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-500 mb-2">Delivery Address</p>
                      <div class="text-gray-900 space-y-1">
                        <p class="font-medium">{{ order.shipping_address?.line1 }} {{ order.shipping_address?.line2 }}</p>
                        <p>{{ order.shipping_address?.city }}, {{ order.shipping_address?.province }} {{ order.shipping_address?.postal_code }}</p>
                        <p>{{ order.shipping_address?.country }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar - Order Summary -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-3xl shadow-xl p-8 border-2 border-gray-100 sticky top-6">
              <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900">Summary</h2>
              </div>
              
              <div class="space-y-4 mb-6">
                <div class="flex justify-between items-center py-3 border-b border-gray-100">
                  <span class="text-gray-600 font-medium">Subtotal</span>
                  <span class="text-gray-900 font-semibold">₱{{ subtotal.toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                </div>
                <div class="flex justify-between items-center py-3 border-b border-gray-100">
                  <span class="text-gray-600 font-medium">Tax</span>
                  <span class="text-gray-900 font-semibold">₱{{ tax.toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                </div>
                <div class="flex justify-between items-center py-3 border-b border-gray-100">
                  <span class="text-gray-600 font-medium">Shipping</span>
                  <span class="text-gray-900 font-semibold">₱{{ shipping.toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                </div>
                <div v-if="discount > 0" class="flex justify-between items-center py-3 border-b border-gray-100">
                  <span class="text-emerald-600 font-medium flex items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 14l2 2 4-4" />
                    </svg>
                    Discounts
                  </span>
                  <span class="text-emerald-600 font-semibold">-₱{{ discount.toLocaleString(undefined,{minimumFractionDigits:2}) }}</span>
                </div>
                <div class="flex justify-between items-center py-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl px-4 mt-4">
                  <span class="text-lg font-bold text-gray-900">Total</span>
                  <span class="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    ₱{{ total.toLocaleString(undefined,{minimumFractionDigits:2}) }}
                  </span>
                </div>
              </div>

              <div v-if="voucher" class="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                <p class="text-sm font-semibold text-emerald-600 uppercase tracking-wide mb-1">Voucher Applied</p>
                <p class="text-lg font-bold text-gray-800">{{ voucher.reward_name }}</p>
                <p v-if="voucher.reward_value" class="text-sm text-gray-600 mt-1">
                  Value: {{ voucher.reward_type === 'discount' ? voucher.reward_value + '%' : '₱' + Number(voucher.reward_value).toLocaleString(undefined,{minimumFractionDigits:2}) }}
                </p>
                <p class="font-mono text-sm text-emerald-700 mt-2">Code: {{ voucher.voucher_code }}</p>
                <p class="text-xs text-gray-500 mt-1">
                  Saved ₱{{ discount.toLocaleString(undefined,{minimumFractionDigits:2}) }} • Redeemed with {{ Number(voucher.points_spent || 0).toLocaleString() }} points
                </p>
              </div>

              <div v-if="order.payment_method" class="mb-6 bg-gray-50 border border-gray-200 rounded-2xl p-4 flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center">
                  <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a5 5 0 00-10 0v2M5 9h14l1 11H4L5 9z" />
                  </svg>
                </div>
                <div>
                  <p class="text-xs text-gray-500 uppercase font-semibold">Payment Method</p>
                  <p class="text-gray-800 font-medium">{{ String(order.payment_method).toUpperCase() }}</p>
                </div>
              </div>

              <div class="space-y-3">
                <button 
                  @click="goToShop" 
                  class="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                  </svg>
                  Continue Shopping
                </button>
                <button 
                  @click="printReceipt" 
                  class="w-full px-6 py-4 bg-white border-2 border-gray-300 hover:border-blue-500 text-gray-700 font-bold rounded-xl transition-all hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
                  </svg>
                  Print Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes bounce-slow {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-bounce-slow {
  animation: bounce-slow 3s ease-in-out infinite;
}
</style>
