<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProductsStore } from '../../stores/products';
import { useWishlistStore } from '../../stores/wishlist';
import { useSettings } from '../../composables/useSettings';
import { ShoppingCart, Heart } from 'lucide-vue-next';
import { useAppStore } from '../../stores/app';
import type { Product } from '../../types/product';

const productsStore = useProductsStore();
const wishlistStore = useWishlistStore();
const { fetchSettings } = useSettings();
const route = useRoute();
const router = useRouter();

const search = ref<string>(String(route.query.q || ''));
const category = ref<string>(String(route.query.category || ''));
const systemSettings = ref({
  enableWishlist: true,
  enableReviews: true,
  showStockCount: true
});

// If the route is path-based like /laptop or /accessories, map it to category
function pathToCategory(path: string) {
  const p = (path || '').toLowerCase();
  if (p.includes('/laptop')) return 'Laptops';
  if (p.includes('/accessories')) return 'Accessories';
  if (p.includes('/desktop')) return 'Desktop';
  return '';
}

// Update category when route path or query changes
function updateCategoryFromRoute() {
  const queryCategory = String(route.query.category || '');
  const pathCategory = pathToCategory(route.path as string);
  
  if (queryCategory) {
    category.value = queryCategory;
  } else if (pathCategory) {
    category.value = pathCategory;
  } else {
    category.value = '';
  }
}

// Initialize category from path
updateCategoryFromRoute();

// Watch for route changes (path and query)
watch(() => [route.path, route.query], () => {
  search.value = String(route.query.q || '');
  updateCategoryFromRoute();
}, { deep: true });

onMounted(async () => {
  // Load system settings
  try {
    const settings = await fetchSettings();
    systemSettings.value = {
      enableWishlist: settings.enableWishlist,
      enableReviews: settings.enableReviews,
      showStockCount: settings.showStockCount
    };
  } catch (error) {
    console.error('Failed to load system settings:', error);
  }
  
  await productsStore.fetchAll();
  await wishlistStore.loadWishlistIds();
});

const filtered = computed(() => {
  let items: Product[] = productsStore.products || [];
  
  // Filter by category - match against database category field
  if (category.value && category.value !== 'all' && category.value !== '') {
    const cat = category.value.toLowerCase();
    items = items.filter(p => {
      const productCategory = (p.category || '').toLowerCase();
      // Match exact category or plural variations
      return productCategory === cat || 
             productCategory === cat + 's' ||
             productCategory + 's' === cat ||
             (cat === 'laptop' && productCategory === 'laptops') ||
             (cat === 'laptops' && productCategory === 'laptop') ||
             (cat === 'desktop' && productCategory === 'desktop') ||
             (cat === 'accessories' && productCategory === 'accessories');
    });
  }
  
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

const isDesktopPage = computed(() => {
  const p = (category.value || '').toLowerCase();
  return p === 'desktop' || (route.path || '').toLowerCase().includes('/desktop');
});

const totalDesktops = computed(() => {
  const all: Product[] = productsStore.products || [];
  return all.filter(p => {
    const productCategory = (p.category || '').toLowerCase();
    return productCategory === 'desktop';
  }).length;
});

const isLaptopPage = computed(() => {
  const p = (category.value || '').toLowerCase();
  return p === 'laptop' || p === 'laptops' || (route.path || '').toLowerCase().includes('/laptop');
});

const totalLaptops = computed(() => {
  const all: Product[] = productsStore.products || [];
  return all.filter(p => {
    const productCategory = (p.category || '').toLowerCase();
    return productCategory === 'laptop' || productCategory === 'laptops';
  }).length;
});

const isAccessoriesPage = computed(() => {
  const p = (category.value || '').toLowerCase();
  return p === 'accessories' || (route.path || '').toLowerCase().includes('/accessories');
});

const totalAccessories = computed(() => {
  const all: Product[] = productsStore.products || [];
  return all.filter(p => {
    const productCategory = (p.category || '').toLowerCase();
    return productCategory === 'accessories';
  }).length;
});

// Check if it's general products page (no specific category)
const isGeneralProductsPage = computed(() => {
  return !isDesktopPage.value && !isLaptopPage.value && !isAccessoriesPage.value;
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
  if (!systemSettings.value.enableWishlist) {
    (window as any).showToast?.('Wishlist feature is currently disabled', 'error');
    return;
  }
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
    <!-- General Products Hero Banner -->
    <div v-if="isGeneralProductsPage" class="relative overflow-hidden bg-gradient-to-br from-slate-800 via-blue-900 to-indigo-900 text-white mb-8">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      <div class="container mx-auto px-4 py-20 relative z-10">
        <div class="max-w-5xl mx-auto text-center">
          <div class="inline-flex items-center justify-center w-24 h-24 bg-white/10 backdrop-blur-sm rounded-3xl mb-8 animate-bounce-slow shadow-2xl">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-14 h-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>
          <h1 class="text-6xl md:text-7xl font-extrabold mb-6 tracking-tight drop-shadow-2xl bg-gradient-to-r from-white via-blue-100 to-indigo-200 bg-clip-text text-transparent">
            All Products
          </h1>
          <p class="text-2xl text-slate-200 mb-8 max-w-3xl mx-auto leading-relaxed">
            Discover our complete collection of cutting-edge technology and premium accessories
          </p>
          <div class="flex flex-wrap items-center justify-center gap-8 text-sm">
            <div class="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-full">
              <div class="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50"></div>
              <span class="font-semibold">{{ productsStore.products?.length || 0 }} Total Products</span>
            </div>
            <div class="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-full">
              <div class="w-3 h-3 bg-amber-400 rounded-full animate-pulse shadow-lg shadow-amber-400/50"></div>
              <span class="font-semibold">Premium Quality</span>
            </div>
            <div class="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-full">
              <div class="w-3 h-3 bg-blue-400 rounded-full animate-pulse shadow-lg shadow-blue-400/50"></div>
              <span class="font-semibold">Fast Delivery</span>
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

    <!-- Desktop Hero Banner -->
    <div v-if="isDesktopPage" class="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white mb-8">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      <div class="container mx-auto px-4 py-16 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-6 animate-bounce-slow">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 7h18v9H3z" opacity=".9"/>
              <path d="M7 18h10v2H7z"/>
            </svg>
          </div>
          <h1 class="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">Desktop Computers</h1>
          <p class="text-xl text-blue-100 mb-6">Powerful desktop PCs for gaming, productivity, and creative work</p>
          <div class="flex items-center justify-center gap-6 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>{{ totalDesktops }} Models Available</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
              <span>Ready to Ship</span>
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

    <!-- Laptop Hero Banner -->
    <div v-if="isLaptopPage" class="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-pink-700 text-white mb-8">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      <div class="container mx-auto px-4 py-16 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-6 animate-bounce-slow">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 18H4V5h16v13zM2 20h20v2H2z"/>
            </svg>
          </div>
          <h1 class="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">Laptops</h1>
          <p class="text-xl text-purple-100 mb-6">Portable computing power for work, gaming, and life on the go</p>
          <div class="flex items-center justify-center gap-6 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>{{ totalLaptops }} Models Available</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
              <span>Free Shipping</span>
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

    <!-- Accessories Hero Banner -->
    <div v-if="isAccessoriesPage" class="relative overflow-hidden bg-gradient-to-br from-green-600 via-teal-600 to-cyan-700 text-white mb-8">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      <div class="container mx-auto px-4 py-16 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-6 animate-bounce-slow">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H4V4h16v16z" opacity=".9"/>
              <circle cx="8" cy="8" r="2"/>
              <circle cx="16" cy="8" r="2"/>
              <circle cx="12" cy="16" r="2"/>
            </svg>
          </div>
          <h1 class="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">Accessories</h1>
          <p class="text-xl text-teal-100 mb-6">Enhance your setup with keyboards, mice, headsets, and more</p>
          <div class="flex items-center justify-center gap-6 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>{{ totalAccessories }} Products Available</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
              <span>Quality Guaranteed</span>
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

    <!-- Enhanced Search and Filter Bar -->
    <div class="container mx-auto px-4 mb-10">
      <div class="bg-white rounded-3xl shadow-2xl p-8 border-2 border-gray-100 hover:border-blue-200 transition-all duration-300">
        <div class="flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex-1 w-full">
            <label class="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              Search Products
            </label>
            <div class="relative">
              <input 
                v-model="search" 
                placeholder="Search by product name, brand, or description..." 
                class="w-full px-6 py-4 pl-14 border-2 border-gray-300 rounded-2xl text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md" 
              />
              <svg class="w-6 h-6 absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <div v-if="search" @click="search = ''" class="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
            </div>
          </div>
          <div class="flex flex-col w-full md:w-auto">
            <label class="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
              </svg>
              Filter by Category
            </label>
            <select 
              v-model="category" 
              class="px-6 py-4 border-2 border-gray-300 rounded-2xl text-sm font-medium focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all bg-white cursor-pointer shadow-sm hover:shadow-md min-w-[200px]"
            >
              <option value="all">📦 All Categories</option>
              <option v-for="c in productsStore.categories" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="productsStore.loading" class="container mx-auto px-4 py-20">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-6 text-lg font-medium">Loading amazing products...</p>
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
      <div class="flex items-center justify-between mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border-l-4 border-blue-600 shadow-sm">
        <div>
          <p class="text-sm font-medium text-gray-600 mb-1">
            Search Results
          </p>
          <p class="text-3xl font-bold text-blue-600">
            {{ filtered.length }} <span class="text-lg font-semibold text-gray-700">Products</span>
          </p>
        </div>
        <div class="hidden md:flex items-center gap-3">
          <div class="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
            <span class="text-xs font-medium text-gray-700">Quality Guaranteed</span>
          </div>
          <div class="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <svg class="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
              <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z"/>
            </svg>
            <span class="text-xs font-medium text-gray-700">Fast Shipping</span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="filtered.length === 0" class="text-center py-24 bg-gradient-to-br from-gray-50 to-blue-50 rounded-3xl border-2 border-dashed border-gray-300">
        <div class="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center shadow-xl">
          <svg class="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
          </svg>
        </div>
        <h3 class="text-3xl font-bold text-gray-800 mb-3">No Products Found</h3>
        <p class="text-gray-600 text-lg mb-6">Try adjusting your search or filter criteria</p>
        <button 
          @click="search = ''; category = 'all'" 
          class="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        >
          Clear Filters
        </button>
      </div>

      <!-- Product Cards -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <div 
          v-for="product in filtered" 
          :key="product.id" 
          class="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-3 border-2 border-gray-100 hover:border-blue-300 relative"
        >
          <!-- Stock Badge -->
          <div v-if="systemSettings.showStockCount" class="absolute top-3 left-3 z-10 px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-full shadow-lg">
            In Stock
          </div>
          
          <!-- Wishlist Heart Button -->
          <button 
            v-if="systemSettings.enableWishlist"
            @click.stop="toggleWishlist(product)" 
            class="absolute top-3 right-3 z-20 p-3 rounded-full bg-white/95 backdrop-blur-sm hover:bg-white shadow-xl transition-all transform hover:scale-110 active:scale-95"
            :class="wishlistStore.isInWishlist(Number(product.id)) ? 'text-red-500' : 'text-gray-400 hover:text-red-400'"
          >
            <Heart 
              :size="22" 
              :fill="wishlistStore.isInWishlist(Number(product.id)) ? 'currentColor' : 'none'"
              class="transition-all"
            />
          </button>
          
          <!-- Product Image -->
          <div class="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden cursor-pointer" @click="goToProduct(product.id)">
            <img 
              :src="product.image || 'https://via.placeholder.com/400'" 
              :alt="product.name" 
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <!-- Quick View Badge -->
            <div class="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-3 group-hover:translate-y-0">
              <div class="bg-white/95 backdrop-blur-md rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 text-center shadow-2xl border border-white/50">
                👁️ Click to View Details
              </div>
            </div>
          </div>
          
          <!-- Product Info -->
          <div class="p-6">
            <div class="mb-4">
              <span class="inline-block px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 text-xs font-bold rounded-full mb-3 border border-blue-200">
                {{ product.category }}
              </span>
              <h3 class="font-bold text-gray-900 text-lg line-clamp-2 group-hover:text-blue-600 transition-colors cursor-pointer leading-snug" @click="goToProduct(product.id)">
                {{ product.name }}
              </h3>
            </div>
            
            <!-- Price and Add to Cart -->
            <div class="flex items-center justify-between pt-4 border-t-2 border-gray-100">
              <div>
                <p class="text-xs text-gray-500 mb-1 font-medium">Price</p>
                <span class="text-2xl font-extrabold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  ₱{{ Number(product.price).toLocaleString() }}
                </span>
              </div>
              <button 
                @click.stop="addToCart(product)" 
                class="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-2xl transition-all transform hover:scale-105 active:scale-95"
              >
                <ShoppingCart :size="18"/>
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
