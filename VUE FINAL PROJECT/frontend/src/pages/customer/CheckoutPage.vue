<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '../../stores/app';
import { useAuthStore } from '../../stores/auth';
import { useSettings } from '../../composables/useSettings';
import apiClient from '../../config/api';
import { CreditCard, Smartphone, Banknote, ShoppingBag, MapPin, User, Mail, Phone } from 'lucide-vue-next';

const router = useRouter();
const appStore = useAppStore();
const authStore = useAuthStore();
const { fetchSettings } = useSettings();

// System settings
const systemSettings = ref({
  taxRate: 12,
  shippingFee: 100,
  freeShippingThreshold: 5000
});

onMounted(async () => {
  console.log('CheckoutPage mounted');
  console.log('Cart items:', appStore.cart);
  console.log('Is authenticated:', authStore.isAuthenticated);
  console.log('User role:', authStore.role);
  
  // Load system settings
  try {
    const settings = await fetchSettings();
    systemSettings.value = {
      taxRate: settings.taxRate || 12,
      shippingFee: settings.shippingFee || 100,
      freeShippingThreshold: settings.freeShippingThreshold || 5000
    };
    console.log('✓ System settings loaded:', systemSettings.value);
  } catch (error) {
    console.error('Failed to load system settings, using defaults:', error);
  }
  
  // Redirect to cart if empty
  if (appStore.cart.length === 0) {
    console.log('Cart is empty, redirecting to cart page');
    (window as any).showToast('Your cart is empty', 'error');
    router.push('/cart');
    return;
  }
  
  // Auto-fill from user profile if logged in
  if (authStore.isAuthenticated && authStore.user?.id) {
    try {
      console.log('Loading user profile for auto-fill...');
      const response = await apiClient.get(`/api/profile/${authStore.user.id}`);
      const profile = response.data.profile;
      
      if (profile) {
        formData.value.name = profile.full_name || authStore.user.name || '';
        formData.value.email = response.data.email || '';
        formData.value.phone = profile.phone || '';
        
        // Map segregated address fields
        if (profile.street || profile.city || profile.province) {
          formData.value.address.line1 = profile.street || '';
          formData.value.address.line2 = profile.barangay || '';
          formData.value.address.city = profile.city || '';
          formData.value.address.province = profile.province || '';
          formData.value.address.postal_code = profile.postal_code || '';
          console.log('✅ Address auto-filled from profile');
          (window as any).showToast?.('Address loaded from your profile! 📍', 'success');
        } else if (profile.address) {
          // Fallback: if old single address field exists
          formData.value.address.line1 = profile.address;
          console.log('✅ Address auto-filled from profile (legacy format)');
          (window as any).showToast?.('Address loaded from your profile! 📍', 'success');
        }
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      // Not critical, just use default values
    }
  }
});

const cartItems = computed(() => appStore.cart);
const subtotal = computed(() => 
  cartItems.value.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0)
);
const tax = computed(() => subtotal.value * (systemSettings.value.taxRate / 100));

const shippingOptions = [
  { id: 'standard', label: 'Standard Shipping (5-7 days)', price: 100, days: [5, 7] },
  { id: 'express', label: 'Express Shipping (2-3 days)', price: 200, days: [2, 3] },
  { id: 'same_day', label: 'Same Day Delivery (if available)', price: 500, days: [0, 0] }
];

const selectedShippingMethod = ref<string>('standard');

// Free shipping threshold from settings
const freeShippingEligible = computed(() => subtotal.value >= systemSettings.value.freeShippingThreshold);

// Helper to get the price for a given option considering free shipping rules
function getShippingPriceForOption(optionId: string) {
  const opt = shippingOptions.find(o => o.id === optionId);
  if (!opt) return 0;
  
  // Get base price from settings for standard shipping
  let basePrice = opt.price;
  if (optionId === 'standard') {
    basePrice = systemSettings.value.shippingFee;
  }
  
  // Apply free shipping only to Standard method
  if (optionId === 'standard' && freeShippingEligible.value) return 0;
  return basePrice;
}

const shipping = computed(() => {
  return getShippingPriceForOption(selectedShippingMethod.value);
});

function computeEstimatedDeliveryDays() {
  const opt = shippingOptions.find(o => o.id === selectedShippingMethod.value);
  if (!opt) return null;
  return opt.days; // [min,max]
}

function estimatedDeliveryText() {
  const days = computeEstimatedDeliveryDays();
  if (!days) return '';
  if (days[0] === 0 && days[1] === 0) return 'Same day delivery (if available)';
  if (days[0] === days[1]) return `Estimated delivery in ${days[0]} days`;
  return `Estimated delivery in ${days[0]}–${days[1]} days`;
}

const total = computed(() => {
  const baseTotal = subtotal.value + tax.value + shipping.value;
  const totalDiscount = voucherDiscount.value + shippingDiscount.value;
  return Math.max(0, baseTotal - totalDiscount);
});

const isSubmitting = ref(false);
const selectedPaymentMethod = ref<'cash' | 'gcash' | 'card'>('cash');

// Voucher system
const voucherCode = ref('');
const appliedVoucher = ref<any>(null);
const voucherLoading = ref(false);
const voucherDiscount = computed(() => {
  if (!appliedVoucher.value) return 0;
  
  if (appliedVoucher.value.reward_type === 'discount') {
    // Percentage discount
    return subtotal.value * (appliedVoucher.value.reward_value / 100);
  } else if (appliedVoucher.value.reward_type === 'credit') {
    // Fixed amount discount
    return Math.min(appliedVoucher.value.reward_value, subtotal.value);
  }
  return 0;
});

const shippingDiscount = computed(() => {
  if (appliedVoucher.value?.reward_type === 'shipping') {
    return shipping.value;
  }
  return 0;
});

const formData = ref({
  name: authStore.user?.name || '',
  email: authStore.user?.email || '',
  phone: '',
  address: {
    line1: '',
    line2: '',
    city: '',
    province: '',
    postal_code: '',
    country: 'Philippines'
  }
});

const paymentMethods = [
  { id: 'cash', label: 'Cash on Delivery', icon: Banknote },
  { id: 'gcash', label: 'GCash', icon: Smartphone },
  { id: 'card', label: 'Credit/Debit Card', icon: CreditCard }
];

async function applyVoucher() {
  if (!voucherCode.value.trim()) {
    (window as any).showToast?.('Please enter a voucher code', 'error');
    return;
  }
  
  if (!authStore.isAuthenticated || !authStore.user?.id) {
    (window as any).showToast?.('Please log in to use vouchers', 'error');
    return;
  }
  
  try {
    voucherLoading.value = true;
    const response = await apiClient.post('/api/rewards/voucher/apply', {
      voucher_code: voucherCode.value.trim().toUpperCase(),
      user_id: authStore.user.id
    });
    
    if (response.data.valid) {
      appliedVoucher.value = response.data.voucher;
      (window as any).showToast?.('Voucher applied successfully! 🎉', 'success');
    }
  } catch (error: any) {
    console.error('Voucher error:', error);
    (window as any).showToast?.(error.response?.data?.error || 'Invalid voucher code', 'error');
  } finally {
    voucherLoading.value = false;
  }
}

function removeVoucher() {
  appliedVoucher.value = null;
  voucherCode.value = '';
  (window as any).showToast?.('Voucher removed', 'info');
}

async function placeOrder() {
  if (!formData.value.name || !formData.value.email || !formData.value.phone) {
    (window as any).showToast('Please fill in all required fields', 'error');
    return;
  }

  if (!formData.value.address.line1 || !formData.value.address.city || !formData.value.address.province) {
    (window as any).showToast('Please provide complete shipping address', 'error');
    return;
  }

  if (cartItems.value.length === 0) {
    (window as any).showToast('Your cart is empty', 'error');
    return;
  }

  isSubmitting.value = true;

  try {
    // If GCash is selected, create payment source first
    if (selectedPaymentMethod.value === 'gcash') {
      await processGCashPayment();
      return; // processGCashPayment handles the rest
    }

    // For Cash on Delivery and other methods, proceed normally
    const orderData = {
      customer_id: authStore.user?.id || null,
      customer_name: formData.value.name,
      customer_email: formData.value.email,
      customer_phone: formData.value.phone,
      items: cartItems.value.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: Number(item.product.price),
        subtotal: Number(item.product.price) * item.quantity
      })),
      subtotal: subtotal.value,
      tax: tax.value,
      shipping: shipping.value,
      shipping_method: selectedShippingMethod.value,
      estimated_delivery: estimatedDeliveryText(),
      discount: voucherDiscount.value + shippingDiscount.value,
      total: total.value,
      payment_method: selectedPaymentMethod.value,
      shipping_address: formData.value.address
    };

    const response = await apiClient.post('/api/orders', orderData);
    
    // Mark voucher as used
    if (appliedVoucher.value) {
      try {
        await apiClient.post('/api/rewards/voucher/use', {
          voucher_code: appliedVoucher.value.voucher_code,
          order_id: response.data.id || response.data.order?.id
        });
        console.log('✓ Voucher marked as used');
      } catch (err) {
        console.error('Failed to mark voucher as used:', err);
      }
    }
    
    // Award points for this purchase
    if (authStore.isAuthenticated && authStore.user?.id) {
      try {
        await apiClient.post('/api/rewards/award-points', {
          user_id: authStore.user.id,
          order_id: response.data.id || response.data.order?.id,
          order_total: total.value
        });
        console.log('✓ Points awarded');
      } catch (err) {
        console.error('Failed to award points:', err);
      }
    }
    
    (window as any).showToast('Order placed successfully!', 'success');
    appStore.clearCart();

    // Save last placed order id
    try { localStorage.setItem('tt_last_order', String(response.data.id)); } catch (e) {}
    try { localStorage.setItem('tt_last_order_data', JSON.stringify({ id: response.data.id, ...orderData })); } catch (e) {}
    
    // Redirect to order success page
    setTimeout(() => {
      router.push({ path: `/order-success/${response.data.id}` });
    }, 800);
    
  } catch (error) {
    console.error('Order error:', error);
    (window as any).showToast('Failed to place order. Please try again.', 'error');
  } finally {
    isSubmitting.value = false;
  }
}

async function processGCashPayment() {
  try {
    console.log('Starting GCash payment process...');
    
    // Create GCash payment source
    const paymentResponse = await apiClient.post('/api/payments/create-gcash-source', {
      amount: total.value,
      description: `TechTrack Order - ${formData.value.name}`,
      redirect_success: `${window.location.origin}/payment-callback?status=success`,
      redirect_failed: `${window.location.origin}/payment-callback?status=failed`,
      billing: {
        name: formData.value.name,
        email: formData.value.email,
        phone: formData.value.phone,
        address: {
          line1: formData.value.address.line1,
          line2: formData.value.address.line2,
          city: formData.value.address.city,
          state: formData.value.address.province,
          postal_code: formData.value.address.postal_code,
          country: 'PH'
        }
      }
    });

    console.log('Payment source created:', paymentResponse.data);

    const { source_id, checkout_url } = paymentResponse.data;

    if (!source_id || !checkout_url) {
      throw new Error('Invalid payment response from server');
    }

    // Create order with pending payment status
    const orderData = {
      customer_id: authStore.user?.id || null,
      customer_name: formData.value.name,
      customer_email: formData.value.email,
      customer_phone: formData.value.phone,
      items: cartItems.value.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: Number(item.product.price),
        subtotal: Number(item.product.price) * item.quantity
      })),
      subtotal: subtotal.value,
      tax: tax.value,
      shipping: shipping.value,
      shipping_method: selectedShippingMethod.value,
      estimated_delivery: estimatedDeliveryText(),
      total: total.value,
      payment_method: 'gcash',
      payment_reference: source_id,
      payment_response: paymentResponse.data,
      shipping_address: formData.value.address
    };

    console.log('Creating order...');
    const orderResponse = await apiClient.post('/api/orders', orderData);
    console.log('Order created:', orderResponse.data);

    // Save order info to localStorage for payment callback
    try {
      localStorage.setItem('tt_pending_payment_order', JSON.stringify({
        orderId: orderResponse.data.id,
        sourceId: source_id,
        orderData
      }));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }

    // Clear cart and redirect to GCash payment page
    appStore.clearCart();
    (window as any).showToast('Redirecting to GCash payment...', 'info');
    
    console.log('Redirecting to:', checkout_url);
    
    setTimeout(() => {
      window.location.href = checkout_url;
    }, 1000);

  } catch (error: any) {
    console.error('GCash payment error:', error);
    
    // Detailed error message
    let errorMessage = 'Failed to process GCash payment. ';
    
    if (error.response) {
      // Server responded with error
      console.error('Server error response:', error.response.data);
      
      if (error.response.data?.details) {
        errorMessage += error.response.data.details;
      } else if (error.response.data?.error) {
        errorMessage += error.response.data.error;
      } else {
        errorMessage += 'Server error occurred.';
      }
      
      // Check if it's API key issue
      if (error.response.status === 401 || 
          (error.response.data?.details && 
           typeof error.response.data.details === 'string' && 
           error.response.data.details.includes('Unauthorized'))) {
        errorMessage = 'PayMongo configuration error. Please contact support.';
        console.error('PayMongo API keys may be invalid or not set');
      }
    } else if (error.message) {
      errorMessage += error.message;
    } else {
      errorMessage += 'Please try again or use Cash on Delivery.';
    }
    
    (window as any).showToast(errorMessage, 'error');
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4">
      <h1 class="text-3xl font-bold mb-8">Checkout</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Checkout Form -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Customer Information -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <div class="flex items-center gap-2 mb-4">
              <User class="w-5 h-5 text-blue-600" />
              <h2 class="text-xl font-bold">Customer Information</h2>
            </div>

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium mb-2">Full Name *</label>
                <input
                  v-model="formData.name"
                  type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Email Address *</label>
                  <input
                    v-model="formData.email"
                    type="email"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Phone Number *</label>
                  <input
                    v-model="formData.phone"
                    type="tel"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="09XX XXX XXXX"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <div class="flex items-center gap-2 mb-4">
              <MapPin class="w-5 h-5 text-blue-600" />
              <h2 class="text-xl font-bold">Shipping Address</h2>
            </div>

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium mb-2">Street Address *</label>
                <input
                  v-model="formData.address.line1"
                  type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="House no., Street name"
                />
              </div>

              <div>
                <label class="block text-sm font-medium mb-2">Barangay / Building (Optional)</label>
                <input
                  v-model="formData.address.line2"
                  type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Apartment, suite, unit, building, floor, etc."
                />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">City *</label>
                  <input
                    v-model="formData.address.city"
                    type="text"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Province *</label>
                  <input
                    v-model="formData.address.province"
                    type="text"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Province"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Postal Code</label>
                  <input
                    v-model="formData.address.postal_code"
                    type="text"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="1234"
                  />
                </div>
              </div>
            </div>
          </div>

            <!-- Shipping Method -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex items-center gap-2 mb-4">
                <MapPin class="w-5 h-5 text-blue-600" />
                <h2 class="text-xl font-bold">Shipping Method</h2>
              </div>

              <div class="space-y-3">
                <div v-for="opt in shippingOptions" :key="opt.id">
                  <label class="flex items-center gap-3 p-3 border rounded hover:shadow-sm cursor-pointer">
                    <input type="radio" :value="opt.id" v-model="selectedShippingMethod" class="form-radio" />
                    <div>
                      <div class="font-medium">{{ opt.label }}</div>
                      <div class="text-sm text-gray-500">
                        <template v-if="opt.id === 'standard' && freeShippingEligible">
                          ₱0 • Free Standard Shipping • {{ opt.days[0] === 0 && opt.days[1] === 0 ? 'Same day' : `${opt.days[0]}–${opt.days[1]} days` }}
                        </template>
                        <template v-else>
                          ₱{{ getShippingPriceForOption(opt.id).toLocaleString() }} • {{ opt.days[0] === 0 && opt.days[1] === 0 ? 'Same day' : `${opt.days[0]}–${opt.days[1]} days` }}
                        </template>
                      </div>
                    </div>
                  </label>
                </div>

                <div class="text-sm text-gray-600">{{ estimatedDeliveryText() }}</div>
                <div v-if="freeShippingEligible && selectedShippingMethod === 'standard'" class="text-sm text-green-700">Free standard shipping applied for orders over ₱{{ systemSettings.freeShippingThreshold.toLocaleString() }}</div>
              </div>
            </div>

            <!-- Payment Method -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <div class="flex items-center gap-2 mb-4">
              <CreditCard class="w-5 h-5 text-blue-600" />
              <h2 class="text-xl font-bold">Payment Method</h2>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                v-for="method in paymentMethods"
                :key="method.id"
                @click="selectedPaymentMethod = method.id as any"
                :class="[
                  'flex items-center gap-3 p-4 border-2 rounded-lg transition-all',
                  selectedPaymentMethod === method.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                ]"
              >
                <component :is="method.icon" class="w-5 h-5" />
                <span class="font-medium">{{ method.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <div class="flex items-center gap-2 mb-4">
              <ShoppingBag class="w-5 h-5 text-blue-600" />
              <h2 class="text-xl font-bold">Order Summary</h2>
            </div>

            <div class="space-y-3 mb-6">
              <div
                v-for="item in cartItems"
                :key="item.product.id"
                class="flex gap-3 pb-3 border-b border-gray-200"
              >
                <img
                  :src="item.product.image"
                  :alt="item.product.name"
                  class="w-16 h-16 object-cover rounded"
                />
                <div class="flex-1">
                  <p class="text-sm font-medium">{{ item.product.name }}</p>
                  <p class="text-xs text-gray-500">Qty: {{ item.quantity }}</p>
                  <p class="text-sm font-semibold text-blue-600">
                    ₱{{ (Number(item.product.price) * item.quantity).toLocaleString() }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Voucher Code Section -->
            <div class="mb-6 pb-6 border-b border-gray-200">
              <h3 class="text-sm font-semibold text-gray-700 mb-3">Have a Voucher Code?</h3>
              
              <div v-if="!appliedVoucher" class="flex gap-2">
                <input 
                  v-model="voucherCode"
                  type="text"
                  placeholder="Enter voucher code"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
                  :disabled="voucherLoading"
                />
                <button
                  @click="applyVoucher"
                  :disabled="voucherLoading || !voucherCode.trim()"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {{ voucherLoading ? 'Applying...' : 'Apply' }}
                </button>
              </div>
              
              <div v-else class="bg-green-50 border border-green-200 rounded-lg p-3">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="text-green-600 font-semibold text-sm">✓ Voucher Applied</span>
                    </div>
                    <p class="text-xs text-gray-600 mb-1">{{ appliedVoucher.reward_name }}</p>
                    <p class="text-xs font-mono text-gray-500">{{ appliedVoucher.voucher_code }}</p>
                  </div>
                  <button
                    @click="removeVoucher"
                    class="text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <div class="space-y-2 mb-4">
              <div class="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>₱{{ subtotal.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Tax (12%)</span>
                <span>₱{{ tax.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span>₱{{ shipping.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div v-if="voucherDiscount > 0" class="flex justify-between text-green-600">
                <span>Voucher Discount</span>
                <span>-₱{{ voucherDiscount.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div v-if="shippingDiscount > 0" class="flex justify-between text-green-600">
                <span>Free Shipping Voucher</span>
                <span>-₱{{ shippingDiscount.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="border-t pt-2 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span class="text-blue-600">₱{{ total.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
            </div>

            <button
              @click="placeOrder"
              :disabled="isSubmitting || cartItems.length === 0"
              class="w-full btn"
            >
              {{ isSubmitting ? 'Processing...' : 'Place Order' }}
            </button>

            <p class="text-xs text-gray-500 text-center mt-4">
              By placing your order, you agree to our terms and conditions
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
