<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { ChevronLeft, ChevronRight, Cpu, HardDrive, Laptop, Monitor, MemoryStick, Power, Box, Star, ShoppingCart, Eye, Tag, Zap, Package, TrendingUp, Smartphone } from 'lucide-vue-next';
import HorizontalProductCard from '../../components/HorizontalProductCard.vue';
import StarRating from '../../components/StarRating.vue';
import Footer from '../../components/Footer.vue';
import { useProductsStore } from '../../stores/products';
import { useAuthStore } from '../../stores/auth';
import { useAppStore } from '../../stores/app';
import { useRouter } from 'vue-router';

const productsStore = useProductsStore();
const authStore = useAuthStore();
const router = useRouter();

import type { Product } from '../../types/product';

const isAdmin = computed(() => authStore.user?.role === 'admin');
const isCashier = computed(() => authStore.user?.role === 'cashier');

const currentBanner = ref(0);

const banners = [
  {
    id: 1,
    title: 'ASUS Powered by Innovation',
    subtitle: 'Premium Gaming & Workstation Components',
    description: 'Experience cutting-edge technology with ASUS motherboards, graphics cards, and peripherals',
    cta: 'Shop ASUS Products',
    bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=1200&q=80'
  },
  {
    id: 2,
    title: 'Build Your Dream PC',
    subtitle: 'Complete PC Builder with Compatibility Checker',
    description: 'Custom build your perfect gaming or workstation PC with our easy-to-use PC builder tool',
    cta: 'Start Building',
    bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    image: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200&q=80'
  },
  {
    id: 3,
    title: 'Latest GPU Arrivals',
    subtitle: 'RTX 50 Series & AMD Radeon 9000 Series',
    description: 'Get the newest graphics cards with ray tracing and AI-powered performance',
    cta: 'View Graphics Cards',
    bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    image: 'https://images.unsplash.com/photo-1591405351990-4726e331f141?w=1200&q=80'
  },
  {
    id: 4,
    title: 'Gaming Laptops on Sale',
    subtitle: 'Up to 30% Off on Selected Models',
    description: 'Premium gaming laptops from MSI, ASUS, and Acer at unbeatable prices',
    cta: 'Shop Laptops',
    bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=1200&q=80'
  }
];

const categories = [
  { id: 1, name: 'Desktop', icon: Monitor, count: 0, color: 'from-blue-500 to-blue-600', route: '/desktop' },
  { id: 2, name: 'Laptop', icon: Laptop, count: 0, color: 'from-indigo-500 to-indigo-600', route: '/laptop' },
  { id: 3, name: 'Accessories', icon: Box, count: 0, color: 'from-green-500 to-green-600', route: '/accessories' },
  { id: 4, name: 'Components', icon: Cpu, count: 0, color: 'from-purple-500 to-purple-600', route: '/products?category=Components' },
  { id: 5, name: 'Smartphones', icon: Smartphone, count: 0, color: 'from-orange-500 to-orange-600', route: '/smartphones' }
];

const desktopProducts = ref<Product[]>([]);
const laptopProducts = ref<Product[]>([]);
const topSellers = ref<Product[]>([]);
const sulitDeals = ref<Product[]>([]);
const newArrivals = ref<Product[]>([]);

const features = [
  {
    icon: Zap,
    title: 'Fast Delivery',
    description: 'Same day delivery for Metro Manila',
    color: 'text-blue-600'
  },
  {
    icon: Package,
    title: 'Quality Products',
    description: 'Genuine parts with warranty',
    color: 'text-green-600'
  },
  {
    icon: Tag,
    title: 'Best Prices',
    description: 'Competitive pricing guaranteed',
    color: 'text-orange-600'
  },
  {
    icon: TrendingUp,
    title: 'Expert Support',
    description: '24/7 customer service',
    color: 'text-purple-600'
  }
];

const testimonials = [
  {
    id: 1,
    name: 'Lorie Pulido',
    rating: 5,
    text: 'Fast delivery and easy to contact customer service',
    date: '2 days ago',
    verified: true
  },
  {
    id: 2,
    name: 'J.G.G.',
    rating: 5,
    text: 'Quality! Quality product',
    date: '5 days ago',
    verified: true
  },
  {
    id: 3,
    name: 'Aldo Nico Diangson',
    rating: 5,
    text: 'Great experience with TechTrack. Very professional service!',
    date: '1 week ago',
    verified: true
  },
  {
    id: 4,
    name: 'Jay Pilarta',
    rating: 5,
    text: 'Great Keebs! Easy to customize and that TFT screen is just gorgeous.',
    date: '1 week ago',
    verified: true
  },
  {
    id: 5,
    name: 'Arnel Peret',
    rating: 5,
    text: 'Solid! Malakas yung tunog tapos sobrang linaw ng mic.',
    date: '2 weeks ago',
    verified: true
  },
  {
    id: 6,
    name: 'Kyla Calista Sy',
    rating: 5,
    text: 'Secured. Super iningatan yung product, worth it ang sale talaga',
    date: '2 weeks ago',
    verified: true
  }
];

const nextBanner = () => {
  currentBanner.value = (currentBanner.value + 1) % banners.length;
};

const prevBanner = () => {
  currentBanner.value = (currentBanner.value - 1 + banners.length) % banners.length;
};

const goToProduct = (productId: number | string) => {
  router.push(`/product/${productId}`);
};

const appStore = useAppStore();
const addToCart = (product: Product) => {
  appStore.addToCart(product);
  (window as any).showToast?.(`${product.name} added to cart`, 'success');
};

// Helper function to format price
const formatPrice = (price: any) => {
  return Number(price).toLocaleString();
};

onMounted(async () => {
  if (!productsStore.products.length) {
    await productsStore.fetchAll();
  }
  
  // Filter products by category
  const allProducts = productsStore.products;
  desktopProducts.value = allProducts.filter(p => p.category === 'Desktop').slice(0, 6);
  laptopProducts.value = allProducts.filter(p => p.category === 'Laptop').slice(0, 6);
  
  // Simulate different product sections
  topSellers.value = allProducts.slice(0, 8);
  sulitDeals.value = allProducts.slice(8, 16);
  newArrivals.value = allProducts.slice(16, 20);
  
  // Auto-rotate banner every 5 seconds
  setInterval(() => {
    nextBanner();
  }, 5000);
});
</script>

<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Hero Carousel - EasyPC Style -->
    <div class="relative overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900 to-blue-800">
      <div class="absolute inset-0 bg-black/20"></div>
      <div class="container mx-auto px-4 py-12 md:py-20 relative z-10">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div class="text-white space-y-6">
            <div class="inline-block px-4 py-1 bg-blue-500/20 border border-blue-400/30 rounded-full text-sm font-medium mb-2">
              ⚡ Featured Deal
            </div>
            <h1 class="text-white text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
              {{ banners[currentBanner].title }}
            </h1>
            <p class="text-xl md:text-2xl text-blue-200 font-semibold">
              {{ banners[currentBanner].subtitle }}
            </p>
            <p class="text-base md:text-lg text-gray-300">
              {{ banners[currentBanner].description }}
            </p>
            <button class="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              {{ banners[currentBanner].cta }}
            </button>
          </div>
          <div class="hidden md:block">
            <img
              :src="banners[currentBanner].image"
              :alt="banners[currentBanner].title"
              class="w-full h-96 object-cover rounded-2xl shadow-2xl border-4 border-white/10"
            />
          </div>
        </div>
      </div>

      <!-- Navigation Arrows -->
      <button
        @click="prevBanner"
        class="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-md transition-all border border-white/20"
      >
        <ChevronLeft class="w-6 h-6" />
      </button>
      <button
        @click="nextBanner"
        class="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-md transition-all border border-white/20"
      >
        <ChevronRight class="w-6 h-6" />
      </button>

      <!-- Dots Indicator -->
      <div class="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
        <button
          v-for="(_, index) in banners"
          :key="index"
          @click="currentBanner = index"
          :class="[
            'h-2 rounded-full transition-all',
            index === currentBanner ? 'bg-white w-10' : 'bg-white/40 w-2 hover:bg-white/60'
          ]"
        />
      </div>
    </div>

    <!-- Admin/Cashier Quick Access -->
    <div v-if="isAdmin || isCashier" class="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
      <div class="container mx-auto px-4 py-4">
        <div class="flex justify-between items-center">
          <div>
            <p class="font-semibold">{{ isAdmin ? 'Admin Portal' : 'Cashier Portal' }}</p>
            <p class="text-sm text-white/80">Manage your dashboard</p>
          </div>
          <router-link 
            :to="isAdmin ? '/admin/dashboard' : '/admin/pos'" 
            class="px-6 py-2.5 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-all shadow-lg"
          >
            {{ isAdmin ? 'Go to Dashboard' : 'Open POS' }}
          </router-link>
        </div>
      </div>
    </div>

    <!-- Features Bar -->
    <div class="bg-white border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div v-for="feature in features" :key="feature.title" class="flex items-center gap-3">
            <div :class="['p-2 rounded-lg bg-gray-50', feature.color]">
              <component :is="feature.icon" :size="24" />
            </div>
            <div>
              <p class="font-semibold text-sm">{{ feature.title }}</p>
              <p class="text-xs text-gray-500">{{ feature.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Categories Section -->
    <div class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-3xl font-bold text-gray-900">Shop by Category</h2>
          <p class="text-gray-600 mt-1">Find exactly what you need</p>
        </div>
        <router-link to="/products" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
          View All
          <ChevronRight class="w-4 h-4" />
        </router-link>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
        <div 
          v-for="category in categories" 
          :key="category.id" 
          class="cursor-pointer bg-white border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:shadow-xl transition-all group transform hover:-translate-y-1"
        >
          <router-link :to="category.route" class="p-5 text-center block">
            <div :class="['w-16 h-16 mx-auto mb-3 bg-gradient-to-br rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform', category.color]">
              <component :is="category.icon" class="w-8 h-8 text-white" />
            </div>
            <p class="text-sm font-semibold mb-1 text-gray-900">{{ category.name }}</p>
          </router-link>
        </div>
      </div>
    </div>

    <!-- All Products (database) -->
    <div class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-3xl font-bold text-gray-900">All Products</h2>
          <p class="text-gray-600 mt-1">Browse our entire catalog</p>
        </div>
        <router-link to="/products" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
          View Catalog
          <ChevronRight class="w-4 h-4" />
        </router-link>
      </div>

      <div v-if="productsStore.loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading products...</p>
      </div>

      <div v-else-if="productsStore.error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ productsStore.error }}
      </div>

      <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div
          v-for="product in productsStore.products"
          :key="product.id"
          @click="goToProduct(product.id)"
          class="bg-white border border-gray-200 rounded-lg group hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
        >
          <div class="relative">
            <img
              :src="product.image || 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400&q=80'"
              :alt="product.name"
              class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div class="p-4">
            <h4 class="font-medium mb-2 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.name }}</h4>
            <div class="mb-3">
              <span class="text-lg font-bold text-blue-600">₱{{ formatPrice(product.price) }}</span>
            </div>
            <button 
              @click.stop="addToCart(product)"
              class="w-full px-3 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingCart :size="14" />
              BUY NOW
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Desktops Section -->
    <div class="bg-white py-12">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-3xl font-bold text-gray-900">DESKTOPS</h2>
            <p class="text-gray-600 mt-1">Pre-built gaming and productivity systems</p>
          </div>
          <router-link to="/products?category=Desktop" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
            SEE MORE
            <ChevronRight class="w-5 h-5" />
          </router-link>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div
            v-for="product in desktopProducts"
            :key="product.id"
            @click="goToProduct(product.id)"
            class="bg-white border border-gray-200 rounded-lg group hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
          >
            <div class="relative">
              <img
                :src="product.image || 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400&q=80'"
                :alt="product.name"
                class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">
                NEW
              </div>
            </div>
            <div class="p-4">
              <h4 class="font-medium mb-2 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.name }}</h4>
              <div class="flex items-center gap-1 mb-2">
                <Star v-for="i in 5" :key="i" :size="12" class="fill-yellow-400 text-yellow-400" />
                <span class="text-xs text-gray-500 ml-1">No reviews</span>
              </div>
              <div class="mb-3">
                <span class="text-lg font-bold text-blue-600">₱{{ formatPrice(product.price) }}</span>
              </div>
              <button 
                @click.stop="addToCart(product)"
                class="w-full px-3 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart :size="14" />
                BUY NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Laptops Section -->
    <div class="bg-gray-50 py-12">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-3xl font-bold text-gray-900">LAPTOPS</h2>
            <p class="text-gray-600 mt-1">Portable power for work and play</p>
          </div>
          <router-link to="/products?category=Laptop" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
            SEE MORE
            <ChevronRight class="w-5 h-5" />
          </router-link>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div
            v-for="product in laptopProducts"
            :key="product.id"
            @click="goToProduct(product.id)"
            class="bg-white border border-gray-200 rounded-lg group hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
          >
            <div class="relative">
              <img
                :src="product.image || 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&q=80'"
                :alt="product.name"
                class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded font-bold">
                SAVE ₱2,400
              </div>
            </div>
            <div class="p-4">
              <h4 class="font-medium mb-2 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.name }}</h4>
              <div class="flex items-center gap-1 mb-2">
                <Star v-for="i in 5" :key="i" :size="12" class="fill-yellow-400 text-yellow-400" />
                <span class="text-xs text-gray-500 ml-1">No reviews</span>
              </div>
              <div class="mb-3">
                <span class="text-lg font-bold text-blue-600">₱{{ formatPrice(product.price) }}</span>
              </div>
              <button 
                @click.stop="addToCart(product)"
                class="w-full px-3 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart :size="14" />
                BUY NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sulit Deals Section -->
    <div class="bg-white py-12">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between mb-8">
          <div>
            <div class="flex items-center gap-3">
              <img src="https://cdn.shopify.com/s/files/1/0101/4864/2879/files/Website_Sulit-Deals.png?v=1690438111" alt="Sulit Deals" class="h-8">
              <h2 class="text-3xl font-bold text-gray-900">Sulit Deals</h2>
            </div>
            <p class="text-gray-600 mt-1">Amazing discounts on top products</p>
          </div>
          <router-link to="/products" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
            SEE MORE
            <ChevronRight class="w-5 h-5" />
          </router-link>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <div
            v-for="product in sulitDeals"
            :key="product.id"
            @click="goToProduct(product.id)"
            class="bg-white border border-gray-200 rounded-lg group hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
          >
            <div class="relative">
              <img
                :src="product.image || 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400&q=80'"
                :alt="product.name"
                class="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded font-bold flex items-center gap-1">
                <Tag :size="10" />
                DEAL
              </div>
            </div>
            <div class="p-3">
              <div class="mb-2 text-xs text-green-600 font-semibold flex items-center gap-1">
                <span class="inline-block w-2 h-2 bg-green-600 rounded-full"></span>
                EASYFIX
              </div>
              <h4 class="font-medium mb-2 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.name }}</h4>
              <div class="flex items-center gap-1 mb-2">
                <Star v-for="i in 5" :key="i" :size="10" class="fill-yellow-400 text-yellow-400" />
              </div>
              <div class="mb-2">
                <span class="text-base font-bold text-blue-600">₱{{ formatPrice(product.price) }}</span>
                <span class="text-xs text-gray-400 line-through ml-1">₱{{ formatPrice(product.price * 1.2) }}</span>
              </div>
              <button 
                @click.stop="addToCart(product)"
                class="w-full px-2 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                BUY NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- New Arrivals Section -->
    <div class="bg-gradient-to-br from-blue-50 to-purple-50 py-12">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-3xl font-bold text-gray-900">NEW ARRIVALS</h2>
            <p class="text-gray-600 mt-1">Latest products just in stock</p>
          </div>
          <router-link to="/products" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
            SEE MORE
            <ChevronRight class="w-5 h-5" />
          </router-link>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div
            v-for="product in newArrivals"
            :key="product.id"
            @click="goToProduct(product.id)"
            class="bg-white border border-gray-200 rounded-lg group hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
          >
            <div class="relative">
              <img
                :src="product.image || 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400&q=80'"
                :alt="product.name"
                class="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute top-2 left-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs px-3 py-1 rounded-full font-bold">
                NEW
              </div>
            </div>
            <div class="p-4">
              <h4 class="font-semibold mb-2 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.name }}</h4>
              <div class="flex items-center gap-1 mb-2">
                <Star v-for="i in 5" :key="i" :size="12" class="fill-yellow-400 text-yellow-400" />
                <span class="text-xs text-gray-500 ml-1">No reviews</span>
              </div>
              <div class="mb-3">
                <span class="text-xl font-bold text-blue-600">₱{{ formatPrice(product.price) }}</span>
              </div>
              <button 
                @click.stop="addToCart(product)"
                class="w-full px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart :size="14" />
                BUY NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Sellers -->
    <div class="bg-white py-12">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-3xl font-bold text-gray-900">TOP SELLERS</h2>
            <p class="text-gray-600 mt-1">Most popular products</p>
          </div>
          <router-link to="/products" class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
            SEE MORE
            <ChevronRight class="w-5 h-5" />
          </router-link>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <div
            v-for="product in topSellers"
            :key="product.id"
            @click="goToProduct(product.id)"
            class="bg-white border border-gray-200 rounded-lg group hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
          >
            <div class="relative">
              <img
                :src="product.image || 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400&q=80'"
                :alt="product.name"
                class="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">
                HOT
              </div>
            </div>
            <div class="p-3">
              <h4 class="font-medium mb-2 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.name }}</h4>
              <div class="flex items-center gap-1 mb-2">
                <Star v-for="i in 5" :key="i" :size="10" class="fill-yellow-400 text-yellow-400" />
              </div>
              <div class="mb-2">
                <span class="text-base font-bold text-blue-600">₱{{ formatPrice(product.price) }}</span>
              </div>
              <button 
                @click.stop="addToCart(product)"
                class="w-full px-2 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                BUY NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Testimonials -->
    <div class="bg-gradient-to-br from-gray-50 to-blue-50 py-16">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-4xl font-bold mb-3 text-gray-900">WHAT CUSTOMERS SAY ABOUT US</h2>
          <p class="text-lg text-gray-600">Trusted by thousands of satisfied customers nationwide</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="testimonial in testimonials"
            :key="testimonial.id"
            class="bg-white border border-gray-200 rounded-xl hover:shadow-2xl transition-all p-6 transform hover:-translate-y-1"
          >
            <div class="flex items-center gap-2 mb-3">
              <div class="flex items-center gap-1">
                <Star v-for="i in testimonial.rating" :key="i" :size="18" class="fill-yellow-400 text-yellow-400" />
              </div>
              <span class="text-sm font-semibold text-yellow-600">{{ testimonial.rating }}.0</span>
            </div>
            
            <p class="text-base text-gray-700 mb-4 leading-relaxed">{{ testimonial.text }}</p>
            
            <div class="flex items-center justify-between pt-4 border-t border-gray-100">
              <div>
                <p class="text-sm font-semibold text-gray-900">{{ testimonial.name }}</p>
                <p class="text-xs text-gray-500">{{ testimonial.date }}</p>
              </div>
              <div v-if="testimonial.verified" class="flex items-center gap-1 text-green-600 text-xs font-medium">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                Verified
              </div>
            </div>
          </div>
        </div>

        <!-- Trust Badges -->
        <div class="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="text-center">
            <div class="text-4xl font-bold text-blue-600 mb-2">10,000+</div>
            <p class="text-gray-600">Happy Customers</p>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold text-green-600 mb-2">5,000+</div>
            <p class="text-gray-600">Products Sold</p>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold text-orange-600 mb-2">4.9/5</div>
            <p class="text-gray-600">Average Rating</p>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold text-purple-600 mb-2">24/7</div>
            <p class="text-gray-600">Customer Support</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Company Info Section -->
    <div class="bg-white py-16 border-t border-gray-200">
      <div class="container mx-auto px-4">
        <div class="max-w-4xl mx-auto text-center">
          <h2 class="text-3xl font-bold mb-6 text-gray-900">TechTrack: The Future of Tech Shopping</h2>
          <p class="text-gray-600 leading-relaxed mb-8">
            In today's fast-paced world, convenience is a top priority for everyone, and the realm of online shopping has transformed the way we purchase goods and services. TechTrack, your go-to computer store online, is revolutionizing the way customers buy computer components such as motherboards, memory, solid-state drives, power supplies, PC cases, and processors. TechTrack also offers computer accessories such as keyboards, headsets, monitors, speakers and many more. With a strong focus on making the buying experience fast, safe, and reliable, TechTrack has become the ultimate destination for tech enthusiasts and casual users alike.
          </p>
          <div class="flex flex-wrap justify-center gap-4">
            <router-link to="/products" class="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg">
              Shop Now
            </router-link>
            <router-link to="/pc-builder" class="px-8 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Build Your PC
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <Footer />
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


