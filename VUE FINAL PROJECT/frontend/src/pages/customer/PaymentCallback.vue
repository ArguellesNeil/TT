<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import apiClient from '../../config/api';
import { CheckCircle, XCircle, Loader } from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

const isLoading = ref(true);
const paymentStatus = ref<'success' | 'failed' | 'checking'>('checking');
const errorMessage = ref('');
const orderId = ref<number | null>(null);

onMounted(async () => {
  const status = route.query.status as string;
  
  if (!status) {
    errorMessage.value = 'Invalid payment callback';
    paymentStatus.value = 'failed';
    isLoading.value = false;
    return;
  }

  // Get pending order from localStorage
  const pendingPaymentData = localStorage.getItem('tt_pending_payment_order');
  
  if (!pendingPaymentData) {
    errorMessage.value = 'Payment session expired';
    paymentStatus.value = 'failed';
    isLoading.value = false;
    return;
  }

  try {
    const { orderId: savedOrderId, sourceId } = JSON.parse(pendingPaymentData);
    orderId.value = savedOrderId;

    if (status === 'success') {
      // Verify payment with PayMongo
      const verifyResponse = await apiClient.get(`/api/payments/check-source/${sourceId}`);
      
      if (verifyResponse.data.paid || verifyResponse.data.status === 'chargeable') {
        // Update order status to paid
        await apiClient.put(`/api/orders/${savedOrderId}/status`, {
          payment_status: 'paid',
          status: 'processing'
        });

        paymentStatus.value = 'success';
        
        // Clean up localStorage
        localStorage.removeItem('tt_pending_payment_order');
        localStorage.setItem('tt_last_order', String(savedOrderId));

        // Redirect to order success page after 2 seconds
        setTimeout(() => {
          router.push({ path: `/order-success/${savedOrderId}` });
        }, 2000);
      } else {
        paymentStatus.value = 'failed';
        errorMessage.value = 'Payment verification failed. Please contact support.';
      }
    } else {
      paymentStatus.value = 'failed';
      errorMessage.value = 'Payment was cancelled or failed';
      
      // Optionally, cancel the order
      await apiClient.put(`/api/orders/${savedOrderId}/status`, {
        payment_status: 'failed',
        status: 'cancelled'
      });
    }
  } catch (error: any) {
    console.error('Payment verification error:', error);
    paymentStatus.value = 'failed';
    errorMessage.value = error.response?.data?.error || 'Failed to verify payment';
  } finally {
    isLoading.value = false;
  }
});

function retryPayment() {
  localStorage.removeItem('tt_pending_payment_order');
  router.push('/checkout');
}

function goToHome() {
  router.push('/');
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
    <div class="max-w-md w-full">
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <!-- Loading State -->
        <div v-if="isLoading" class="text-center">
          <Loader class="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 class="text-2xl font-bold mb-2">Verifying Payment...</h2>
          <p class="text-gray-600">Please wait while we confirm your payment</p>
        </div>

        <!-- Success State -->
        <div v-else-if="paymentStatus === 'success'" class="text-center">
          <div class="bg-green-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle class="w-12 h-12 text-green-600 animate-bounce" />
          </div>
          <h2 class="text-2xl font-bold text-green-600 mb-2">Payment Successful!</h2>
          <p class="text-gray-600 mb-6">
            Your GCash payment has been confirmed. Redirecting to order details...
          </p>
          <div class="flex items-center justify-center gap-2 text-sm text-gray-500">
            <Loader class="w-4 h-4 animate-spin" />
            <span>Redirecting...</span>
          </div>
        </div>

        <!-- Failed State -->
        <div v-else-if="paymentStatus === 'failed'" class="text-center">
          <div class="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <XCircle class="w-12 h-12 text-red-600" />
          </div>
          <h2 class="text-2xl font-bold text-red-600 mb-2">Payment Failed</h2>
          <p class="text-gray-600 mb-6">
            {{ errorMessage || 'Your payment could not be processed.' }}
          </p>
          <div class="space-y-3">
            <button
              @click="retryPayment"
              class="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
            <button
              @click="goToHome"
              class="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>

      <!-- Help Text -->
      <p class="text-center text-sm text-gray-500 mt-6">
        Need help? Contact our support team at support@techtrack.com
      </p>
    </div>
  </div>
</template>
