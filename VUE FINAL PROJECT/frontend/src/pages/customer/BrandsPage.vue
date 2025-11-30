<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useProductsStore } from '../../stores/products';
import { Store, TrendingUp, Award, Sparkles } from 'lucide-vue-next';

const productsStore = useProductsStore();
const brands = ref<string[]>([]);
const searchQuery = ref('');
const router = useRouter();

onMounted(async () => {
  if (!productsStore.products.length) await productsStore.fetchAll();
  const set = new Set<string>();
  (productsStore.products || []).forEach(p => { 
    const brand = (p as any).brand;
    if (brand) set.add(brand); 
  });
  brands.value = Array.from(set).sort();
});

const filteredBrands = computed(() => {
  if (!searchQuery.value) return brands.value;
  const query = searchQuery.value.toLowerCase();
  return brands.value.filter(b => b.toLowerCase().includes(query));
});

const getBrandProductCount = (brand: string) => {
  return productsStore.products.filter(p => (p as any).brand === brand).length;
};

const goToBrand = (brand: string) => {
  router.push(`/products?q=${encodeURIComponent(brand)}`);
};

// Get brand colors based on brand name hash
const getBrandColor = (brand: string) => {
  const colors = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-green-500 to-green-600',
    'from-yellow-500 to-yellow-600',
    'from-red-500 to-red-600',
    'from-indigo-500 to-indigo-600',
    'from-teal-500 to-teal-600',
    'from-orange-500 to-orange-600',
    'from-cyan-500 to-cyan-600',
  ];
  const hash = brand.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

const getInitials = (brand: string) => {
  return brand.slice(0, 2).toUpperCase();
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-50 to-white">
    <!-- Hero Banner -->
    <div class="relative overflow-hidden bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 text-white mb-8">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      
      <div class="container mx-auto px-4 py-16 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-6 animate-bounce-slow">
            <Store :size="40" class="text-white" />
          </div>
          <h1 class="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">
            Explore Brands
          </h1>
          <p class="text-xl text-orange-100 mb-6">
            Discover products from the world's leading technology brands
          </p>
          <div class="flex items-center justify-center gap-6 text-sm">
            <div class="flex items-center gap-2">
              <Award :size="20" class="text-yellow-300" />
              <span>{{ brands.length }} Premium Brands</span>
            </div>
            <div class="flex items-center gap-2">
              <Sparkles :size="20" class="text-yellow-300" />
              <span>Verified Quality</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Wave decoration -->
      <div class="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 100" class="w-full">
          <path fill="#f9fafb" d="M0,50 Q360,100 720,50 T1440,50 L1440,100 L0,100 Z"></path>
        </svg>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="container mx-auto px-4 mb-8">
      <div class="max-w-2xl mx-auto">
        <div class="relative">
          <input 
            v-model="searchQuery" 
            type="text"
            placeholder="🔍 Search for your favorite brand..." 
            class="w-full px-6 py-4 pl-14 bg-white border-2 border-gray-200 rounded-2xl text-base font-medium focus:border-orange-500 focus:ring-4 focus:ring-orange-100 transition-all shadow-lg"
          />
          <svg class="w-6 h-6 absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Stats Bar -->
    <div class="container mx-auto px-4 mb-8">
      <div class="flex items-center justify-center gap-8 py-4">
        <div class="text-center">
          <p class="text-3xl font-bold text-orange-600">{{ filteredBrands.length }}</p>
          <p class="text-sm text-gray-600 font-medium">Brands Available</p>
        </div>
        <div class="w-px h-12 bg-gray-300"></div>
        <div class="text-center">
          <p class="text-3xl font-bold text-blue-600">{{ productsStore.products.length }}</p>
          <p class="text-sm text-gray-600 font-medium">Total Products</p>
        </div>
        <div class="w-px h-12 bg-gray-300"></div>
        <div class="text-center">
          <p class="text-3xl font-bold text-green-600">100%</p>
          <p class="text-sm text-gray-600 font-medium">Authentic</p>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="!brands.length" class="container mx-auto px-4 py-20">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-orange-500 border-t-transparent"></div>
        <p class="text-gray-600 mt-6 text-lg font-medium">Loading brands...</p>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredBrands.length === 0" class="container mx-auto px-4 py-20">
      <div class="text-center">
        <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <Store :size="48" class="text-gray-400" />
        </div>
        <h3 class="text-2xl font-bold text-gray-800 mb-2">No Brands Found</h3>
        <p class="text-gray-600">Try adjusting your search query</p>
      </div>
    </div>

    <!-- Brands Grid -->
    <div v-else class="container mx-auto px-4 pb-16">
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        <div 
          v-for="(brand, index) in filteredBrands" 
          :key="brand"
          @click="goToBrand(brand)"
          class="group relative bg-white rounded-2xl p-6 text-center shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer border-2 border-transparent hover:border-orange-200 overflow-hidden"
          :style="{ animationDelay: `${index * 50}ms` }"
        >
          <!-- Background Gradient Effect -->
          <div 
            class="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300"
            :class="getBrandColor(brand)"
          ></div>

          <!-- Brand Initial Circle -->
          <div 
            class="relative w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg"
            :class="getBrandColor(brand)"
          >
            <span class="text-2xl font-black text-white">{{ getInitials(brand) }}</span>
          </div>

          <!-- Brand Name -->
          <h3 class="font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors truncate">
            {{ brand }}
          </h3>

          <!-- Product Count Badge -->
          <div class="flex items-center justify-center gap-2">
            <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 group-hover:bg-orange-50 rounded-full transition-colors">
              <TrendingUp :size="14" class="text-gray-500 group-hover:text-orange-500 transition-colors" />
              <span class="text-xs font-semibold text-gray-600 group-hover:text-orange-600 transition-colors">
                {{ getBrandProductCount(brand) }} items
              </span>
            </div>
          </div>

          <!-- Hover Arrow -->
          <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
            <div class="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Featured Section -->
    <div class="container mx-auto px-4 pb-16">
      <div class="bg-gradient-to-r from-orange-50 to-pink-50 rounded-3xl p-8 md:p-12 text-center border-2 border-orange-100">
        <Award :size="56" class="mx-auto mb-4 text-orange-500" />
        <h2 class="text-3xl font-bold text-gray-800 mb-3">Can't Find Your Brand?</h2>
        <p class="text-gray-600 mb-6 max-w-2xl mx-auto">
          We're constantly adding new brands to our collection. Check back soon or contact us to request specific brands.
        </p>
        <button class="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          Browse All Products
        </button>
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

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.grid > div {
  animation: fadeInUp 0.6s ease-out forwards;
  opacity: 0;
}
</style>
