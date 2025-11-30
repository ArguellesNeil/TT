<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '../../stores/app';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-vue-next';

const appStore = useAppStore();
const router = useRouter();

const cartItems = computed(() => appStore.cart);
const subtotal = computed(() => 
  cartItems.value.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0)
);
const tax = computed(() => subtotal.value * 0.12); // 12% tax
const shipping = computed(() => cartItems.value.length > 0 ? 100 : 0);
const total = computed(() => subtotal.value + tax.value + shipping.value);

function increaseQuantity(productId: string) {
  const item = cartItems.value.find(i => i.product.id === productId);
  if (item && item.quantity < item.product.stock) {
    appStore.updateQuantity(productId, item.quantity + 1);
  }
}

function decreaseQuantity(productId: string) {
  const item = cartItems.value.find(i => i.product.id === productId);
  if (item && item.quantity > 1) {
    appStore.updateQuantity(productId, item.quantity - 1);
  }
}

function removeItem(productId: string) {
  if (confirm('Remove this item from cart?')) {
    appStore.removeFromCart(productId);
  }
}

function goToCheckout() {
  router.push('/checkout');
}

function continueShopping() {
  router.push('/');
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4">
      <h1 class="text-3xl font-bold mb-8">Shopping Cart</h1>

      <!-- Empty Cart State -->
      <div v-if="cartItems.length === 0" class="bg-white rounded-lg shadow-md p-12 text-center">
        <ShoppingBag class="w-24 h-24 mx-auto text-gray-300 mb-4" />
        <h2 class="text-2xl font-semibold mb-2">Your cart is empty</h2>
        <p class="text-gray-600 mb-6">Add some products to get started!</p>
        <button @click="continueShopping" class="btn gap-2">
          Continue Shopping
        </button>
      </div>

      <!-- Cart Items -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Items List -->
        <div class="lg:col-span-2 space-y-4">
          <div
            v-for="item in cartItems"
            :key="item.product.id"
            class="bg-white rounded-lg shadow-md p-6 flex gap-4"
          >
            <img
              :src="item.product.image"
              :alt="item.product.name"
              class="w-32 h-32 object-cover rounded-lg"
            />
            
            <div class="flex-1">
              <div class="flex justify-between items-start mb-2">
                <div>
                  <h3 class="text-lg font-semibold">{{ item.product.name }}</h3>
                  <p class="text-sm text-gray-500">{{ item.product.category }}</p>
                </div>
                <button
                  @click="removeItem(item.product.id)"
                  class="text-red-600 hover:text-red-700"
                  title="Remove item"
                >
                  <Trash2 :size="20" />
                </button>
              </div>

              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <button
                    @click="decreaseQuantity(item.product.id)"
                    :disabled="item.quantity <= 1"
                    class="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus :size="16" />
                  </button>
                  <span class="w-12 text-center font-medium">{{ item.quantity }}</span>
                  <button
                    @click="increaseQuantity(item.product.id)"
                    :disabled="item.quantity >= item.product.stock"
                    class="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus :size="16" />
                  </button>
                </div>

                <div class="text-right">
                  <p class="text-sm text-gray-500">₱{{ Number(item.product.price).toLocaleString() }} each</p>
                  <p class="text-xl font-bold text-blue-600">
                    ₱{{ (Number(item.product.price) * item.quantity).toLocaleString() }}
                  </p>
                </div>
              </div>

              <p v-if="item.quantity >= item.product.stock" class="text-xs text-orange-600 mt-2">
                Maximum stock reached ({{ item.product.stock }} available)
              </p>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h2 class="text-xl font-bold mb-4">Order Summary</h2>
            
            <div class="space-y-3 mb-4">
              <div class="flex justify-between text-gray-700">
                <span>Subtotal ({{ appStore.cartCount }} items)</span>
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
              
              <div class="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span class="text-blue-600">₱{{ total.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
            </div>

            <button
              @click="goToCheckout"
              class="w-full btn gap-2 mb-3"
            >
              Proceed to Checkout
            </button>

            <button
              @click="continueShopping"
              class="w-full btn-outline gap-2"
            >
              Continue Shopping
            </button>

            <div class="mt-6 pt-6 border-t">
              <p class="text-sm text-gray-600">
                <span class="font-semibold">Free shipping</span> on orders over ₱5,000
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
