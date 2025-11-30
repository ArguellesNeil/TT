<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProductsStore } from '../../stores/products';
import { useWishlistStore } from '../../stores/wishlist';
import { ShoppingCart, Heart } from 'lucide-vue-next';
import { useAppStore } from '../../stores/app';
import type { Product } from '../../types/product';

const productsStore = useProductsStore();
const wishlistStore = useWishlistStore();
const route = useRoute();
const router = useRouter();

const search = ref<string>(String(route.query.q || ''));
const category = ref<string>('Components');

// Watch for route changes
watch(() => route.query, () => {
  search.value = String(route.query.q || '');
}, { deep: true });

onMounted(async () => {
  await productsStore.fetchAll();
  await wishlistStore.loadWishlistIds();
});

const filtered = computed(() => {
  let items: Product[] = productsStore.products || [];
  
  // Filter by Components category
  items = items.filter(p => {
    const productCategory = (p.category || '').toLowerCase();
    const productName = (p.name || '').toLowerCase();
    const productDescription = (p.description || '').toLowerCase();
    
    return productCategory === 'components' || 
           productCategory === 'component' ||
           productName.includes('cpu') ||
           productName.includes('gpu') ||
           productName.includes('motherboard') ||
           productName.includes('ram') ||
           productName.includes('memory') ||
           productName.includes('ssd') ||
           productName.includes('hdd') ||
           productName.includes('storage') ||
           productName.includes('psu') ||
           productName.includes('power supply') ||
           productName.includes('cooling') ||
           productName.includes('case') ||
           productDescription.includes('component');
  });
  
  // Filter by search query
  if (search.value) {
    const q = search.value.toLowerCase();
    items = items.filter(p => 
      (p.name || '').toLowerCase().includes(q) || 
      (p.description || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q)
    );
  }
  
  return items;
});

const totalComponents = computed(() => {
  const all: Product[] = productsStore.products || [];
  return all.filter(p => {
    const productCategory = (p.category || '').toLowerCase();
    const productName = (p.name || '').toLowerCase();
    const productDescription = (p.description || '').toLowerCase();
    
    return productCategory === 'components' || 
           productCategory === 'component' ||
           productName.includes('cpu') ||
           productName.includes('gpu') ||
           productName.includes('motherboard') ||
           productName.includes('ram') ||
           productName.includes('memory') ||
           productName.includes('ssd') ||
           productName.includes('hdd') ||
           productName.includes('storage') ||
           productName.includes('psu') ||
           productName.includes('power supply') ||
           productName.includes('cooling') ||
           productName.includes('case') ||
           productDescription.includes('component');
  }).length;
});

function goToProduct(id: number | string) {
  router.push(`/product/${id}`);
}

const appStore = useAppStore();
function addToCart(product: Product) {
  appStore.addToCart(product);
  (window as any).showToast?.(`${product.name} added to cart`, 'success');
}

async function toggleWishlist(product: Product) {
  try {
    await wishlistStore.toggleWishlist(Number(product.id));
    const isInWishlist = wishlistStore.isInWishlist(Number(product.id));
    const message = isInWishlist 
      ? `${product.name} added to wishlist` 
      : `${product.name} removed from wishlist`;
    (window as any).showToast?.(message, 'success');
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    (window as any).showToast?.('Failed to update wishlist', 'error');
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-50 to-white">
    <!-- Components Hero Banner -->
    <div class="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-white mb-8">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      <div class="container mx-auto px-4 py-16 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-6 animate-bounce-slow">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM8 11H6V9h2v2zm0 2H6v2h2v-2zm4-2h-2V9h2v2zm0 2h-2v2h2v-2zm4-2h-2V9h2v2zm0 2h-2v2h2v-2zm2-2h2v2h-2v-2z" opacity=".9"/>
            </svg>
          </div>
          <h1 class="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">PC Components</h1>
          <p class="text-xl text-indigo-100 mb-6">Build your dream PC with high-performance CPUs, GPUs, and more</p>
          <div class="flex items-center justify-center gap-6 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>{{ totalComponents }} Components Available</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
              <span>Top Brands</span>
            </div>
          </div>
        </div>
      </div>
      <div class="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 100" class="w-full">
          <path fill="#f9fafb" d="M0,50 Q360,100 720,50 T1440,50 L1440,100 L0,100 Z"></path>
        </svg>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="container mx-auto px-4 mb-8">
      <div class="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <div class="flex-1 w-full">
            <div class="relative">
              <input 
                v-model="search" 
                placeholder="🔍 Search components by name, brand, or description..." 
                class="w-full px-5 py-3 pl-12 border-2 border-gray-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all" 
              />
              <svg class="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="productsStore.loading" class="container mx-auto px-4 py-20">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-indigo-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-6 text-lg font-medium">Loading components...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="productsStore.error" class="container mx-auto px-4">
      <div class="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 text-red-700 px-6 py-4 rounded-2xl shadow-lg">
        <div class="flex items-center gap-3">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span class="font-medium">{{ productsStore.error }}</span>
        </div>
      </div>
    </div>

    <!-- Products Grid -->
    <div v-else class="container mx-auto px-4 pb-16">
      <div class="flex items-center justify-between mb-6">
        <p class="text-sm font-medium text-gray-600">
          <span class="text-indigo-600 font-bold text-lg">{{ filtered.length }}</span> components found
        </p>
      </div>

      <!-- Empty State -->
      <div v-if="filtered.length === 0" class="text-center py-20">
        <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
          </svg>
        </div>
        <h3 class="text-2xl font-bold text-gray-800 mb-2">No Components Found</h3>
        <p class="text-gray-600">Try adjusting your search criteria</p>
      </div>

      <!-- Product Cards -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div 
          v-for="product in filtered" 
          :key="product.id" 
          class="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-indigo-200 relative"
        >
          <!-- Wishlist Heart Button -->
          <button 
            @click.stop="toggleWishlist(product)" 
            class="absolute top-3 right-3 z-20 p-2.5 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg transition-all transform hover:scale-110 active:scale-95"
            :class="wishlistStore.isInWishlist(Number(product.id)) ? 'text-red-500' : 'text-gray-400 hover:text-red-400'"
          >
            <Heart 
              :size="20" 
              :fill="wishlistStore.isInWishlist(Number(product.id)) ? 'currentColor' : 'none'"
              class="transition-all"
            />
          </button>
          
          <!-- Product Image -->
          <div class="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden cursor-pointer" @click="goToProduct(product.id)">
            <img 
              :src="product.image || 'https://via.placeholder.com/400'" 
              :alt="product.name" 
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <!-- Quick View Badge -->
            <div class="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
              <div class="bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 text-center shadow-lg">
                Click to view details
              </div>
            </div>
          </div>
          
          <!-- Product Info -->
          <div class="p-5">
            <div class="mb-3">
              <span class="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs font-medium rounded-full mb-2">
                {{ product.category }}
              </span>
              <h3 class="font-bold text-gray-800 line-clamp-2 group-hover:text-indigo-600 transition-colors cursor-pointer" @click="goToProduct(product.id)">
                {{ product.name }}
              </h3>
            </div>
            
            <!-- Price and Add to Cart -->
            <div class="flex items-center justify-between pt-3 border-t border-gray-100">
              <div>
                <span class="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  ₱{{ Number(product.price).toLocaleString() }}
                </span>
              </div>
              <button 
                @click.stop="addToCart(product)" 
                class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
              >
                <ShoppingCart :size="16"/>
                <span>Add</span>
              </button>
            </div>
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
