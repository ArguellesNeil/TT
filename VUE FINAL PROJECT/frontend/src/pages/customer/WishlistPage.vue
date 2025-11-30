<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { useAppStore } from '../../stores/app';
import { useWishlistStore } from '../../stores/wishlist';
import apiClient from '../../config/api';
import { Heart, ShoppingCart, X, ArrowLeft } from 'lucide-vue-next';

const router = useRouter();
const auth = useAuthStore();
const appStore = useAppStore();
const wishlistStore = useWishlistStore();

const wishlistItems = ref<any[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function loadWishlist() {
  if (!auth.user?.id) {
    wishlistItems.value = [];
    return;
  }

  loading.value = true;
  error.value = null;
  try {
    const response = await apiClient.get(`/api/wishlist?user_id=${auth.user.id}`);
    wishlistItems.value = response.data || [];
  } catch (e: any) {
    error.value = e?.message || 'Failed to load wishlist';
  } finally {
    loading.value = false;
  }
}

async function removeFromWishlist(item: any) {
  try {
    await wishlistStore.removeFromWishlist(item.product_id);
    wishlistItems.value = wishlistItems.value.filter(i => i.id !== item.id);
    (window as any).showToast?.('Removed from wishlist', 'success');
  } catch (e: any) {
    (window as any).showToast?.('Failed to remove item', 'error');
  }
}

function addToCart(item: any) {
  const product = {
    id: item.product_id,
    name: item.name,
    price: item.price,
    image: item.image,
    category: item.category,
    brand: item.brand,
    stock: item.stock,
    description: item.description,
    supplier: item.supplier || '',
    specs: item.specs || {}
  };
  appStore.addToCart(product);
  (window as any).showToast?.(`${item.name} added to cart`, 'success');
}

function goToProduct(productId: number) {
  router.push(`/product/${productId}`);
}

function goBack() {
  router.push('/products');
}

const totalItems = computed(() => wishlistItems.value.length);

onMounted(() => {
  loadWishlist();
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-blue-600 text-white py-6">
      <div class="container mx-auto px-4">
        <div class="flex items-center gap-4">
          <button @click="goBack" class="p-2 hover:bg-blue-700 rounded-lg transition-colors">
            <ArrowLeft class="w-5 h-5" />
          </button>
          <div>
            <div class="flex items-center gap-3">
              <Heart class="w-8 h-8" fill="currentColor" />
              <h1 class="text-3xl font-bold">My Wishlist</h1>
              <span v-if="totalItems > 0" class="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                {{ totalItems }}
              </span>
            </div>
            <p class="text-sm text-blue-100 mt-1">Products you love and want to buy later</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="container mx-auto px-4 py-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading wishlist...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Empty State -->
      <div v-else-if="wishlistItems.length === 0" class="text-center py-16">
        <Heart class="w-24 h-24 text-gray-300 mx-auto mb-4" />
        <h2 class="text-2xl font-semibold text-gray-700 mb-2">Your wishlist is empty</h2>
        <p class="text-gray-500 mb-6">Start adding products you love!</p>
        <button @click="goBack" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Browse Products
        </button>
      </div>

      <!-- Wishlist Items -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div 
          v-for="item in wishlistItems" 
          :key="item.id" 
          class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow relative"
        >
          <!-- Remove Button -->
          <button 
            @click="removeFromWishlist(item)"
            class="absolute top-2 right-2 z-10 p-2 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors"
            title="Remove from wishlist"
          >
            <X class="w-5 h-5 text-red-600" />
          </button>

          <!-- Product Image -->
          <div 
            class="h-48 bg-gray-100 overflow-hidden cursor-pointer"
            @click="goToProduct(item.product_id)"
          >
            <img 
              :src="item.image || 'https://via.placeholder.com/400'" 
              :alt="item.name" 
              class="w-full h-full object-cover hover:scale-105 transition-transform duration-300" 
            />
          </div>

          <!-- Product Info -->
          <div class="p-4">
            <h3 
              class="font-semibold text-sm line-clamp-2 cursor-pointer hover:text-blue-600 mb-2"
              @click="goToProduct(item.product_id)"
            >
              {{ item.name }}
            </h3>
            
            <!-- Price -->
            <div class="text-xl font-bold text-blue-600 mb-2">
              ₱{{ Number(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}
            </div>

            <!-- Stock Status -->
            <div class="mb-3">
              <span 
                v-if="item.stock > 0" 
                class="text-xs text-green-600 font-medium"
              >
                In Stock
              </span>
              <span v-else class="text-xs text-red-600 font-medium">
                Out of Stock
              </span>
            </div>

            <!-- Add to Cart Button -->
            <button 
              @click="addToCart(item)"
              :disabled="item.stock <= 0"
              class="w-full px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <ShoppingCart class="w-4 h-4" />
              {{ item.stock > 0 ? 'Add to Cart' : 'Out of Stock' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
