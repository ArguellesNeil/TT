<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useProductsStore } from '../../stores/products';
import { ShoppingCart } from 'lucide-vue-next';
import { useAppStore } from '../../stores/app';

const router = useRouter();

const prebuiltSystems = ref([
  // keep a small curated set for marketing, but the main grid will use DB products
  {
    id: 'promo-1',
    name: 'SAGE Gaming Desktop',
    specs: 'Ryzen 5 5600G | A520 | 8GB DDR4 | 256GB SSD',
    price: 15995,
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400',
    category: 'Budget Gaming'
  },
]);

const productsStore = useProductsStore();
const route = useRoute();
const appStore = useAppStore();

function parseTagsField(tagsField: any): string[] {
  if (!tagsField) return [];
  if (Array.isArray(tagsField)) return tagsField.map(t => String(t).trim().toLowerCase()).filter(Boolean);
  // assume comma or semicolon separated string
  return String(tagsField).split(/[,;]+/).map(t => t.trim().toLowerCase()).filter(Boolean);
}

const isDesktopRoute = computed(() => (route.path || '').toLowerCase().includes('desktop'));

const desktopProducts = computed(() => {
  const items = productsStore.products || [];
  if (isDesktopRoute.value) {
    // Show only products tagged with 'desktop products'
    return items.filter(p => parseTagsField((p as any).tags).includes('desktop products'));
  }
  return items.filter(p => (p.category || '').toLowerCase() === 'desktop');
});

onMounted(async () => {
  if (!productsStore.products.length) {
    await productsStore.fetchAll();
  }
});

const customBuilds = ref([
  {
    id: 1,
    name: 'Fractus',
    specs: 'AMD Ryzen 5 5500 | Asus B550 | Zotac RTX-3060 | Team 16GB Memory | 1TB | FSP 650W',
    image: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=300',
    buildToken: '7hz3xcjs92e4b'
  },
  {
    id: 2,
    name: 'Stratus',
    specs: 'Intel i5 12th gen | MSI H610 | Kingston 8GB Memory | 500GB | 700W',
    image: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=300',
    buildToken: '8ztr6nepg751m'
  },
  {
    id: 3,
    name: 'Nimbus',
    specs: 'AMD Ryzen 3 Pro 4350G | Asrock A320 | Team 8GB Memory | Kingston NV2 M.2 250GB | Intelligent 700W',
    image: 'https://images.unsplash.com/photo-1587202372616-b43abea06c2a?w=300',
    buildToken: 'c0aru38svpwq2'
  },
  {
    id: 4,
    name: 'Cumulus',
    specs: 'AMD Ryzen 5 Pro 4650G | Asrock A320 | Team 8GB Memory | Team 240GB | Silverstone 500W',
    image: 'https://images.unsplash.com/photo-1600861194942-f883c5a0e0b2?w=300',
    buildToken: '93typo0z2ksxw'
  },
  {
    id: 5,
    name: 'Cirrostratus',
    specs: 'AMD Ryzen 5 5600G | Gigabyte B550 | Gigabyte RX-6600 | Team 16GB Memory | Kingston NV1 M.2 1TB | Corsair 650W',
    image: 'https://images.unsplash.com/photo-1591799265444-d66432b91588?w=300',
    buildToken: 'kx6opbvrjsde2'
  },
  {
    id: 6,
    name: 'Cirrus',
    specs: 'AMD Ryzen 7 5700X | MSI B550 | Zotac RTX-4060 | Team 16GB Memory | Kingston M.2 1TB | Corsair 750W',
    image: 'https://images.unsplash.com/photo-1587202372583-49330a15584d?w=300',
    buildToken: 'b9dc1k0asy3tu'
  }
]);

const benefits = [
  {
    icon: '🔧',
    title: 'COMPATIBILITY CHECKS',
    description: 'See which parts work together in an instant to make sure the best performance.'
  },
  {
    icon: '💰',
    title: 'COST COMPUTING',
    description: 'Keep track of your build\'s total cost and stay within your budget.'
  },
  {
    icon: '⚡',
    title: 'CLICK & CHOOSE',
    description: 'Pick each part from our product selection for a quick and hassle-free experience.'
  }
];

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0
  }).format(price);
};

const viewPrebuilt = (id: number | string) => {
  router.push(`/product/${id}`);
};

function addToCartPrebuilt(product: any) {
  appStore.addToCart(product);
  (window as any).showToast?.(`${product.name} added to cart`, 'success');
}

const startCustomBuild = () => {
  router.push('/pc-builder/custom');
};
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Hero Section -->
    <div class="relative bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white overflow-hidden">
      <div class="absolute inset-0 bg-black opacity-10"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoLTJ6bTAtNGgydi0yaC0ydjJ6bS0yIDJoLTJ2Mmgydi0yem0wLTJWMjhoMnYtMmgtMnYyem0tMiAwdi0yaC0ydjJoMnptLTIgMHYyaC0ydi0yaDF6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
      
      <div class="container mx-auto px-4 py-16 md:py-24 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <div class="mb-6">
            <img src="https://cdn-icons-png.flaticon.com/512/2906/2906206.png" alt="PC Builder" class="w-24 h-24 mx-auto mb-6 drop-shadow-lg">
          </div>
          <h1 class="text-5xl md:text-6xl font-bold mb-6 drop-shadow-lg">
            WE'LL BUILD YOUR DREAM PC
          </h1>
          <p class="text-xl md:text-2xl mb-8 text-blue-100">
            Custom Build • Prebuilt Systems • Expert Assembly
          </p>
          <button 
            @click="startCustomBuild"
            class="bg-white text-blue-600 px-10 py-4 rounded-lg text-xl font-bold hover:bg-blue-50 transition-all transform hover:scale-105 shadow-2xl"
          >
            BUILD NOW
          </button>
        </div>
      </div>

      <!-- Wave decoration -->
      <div class="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" class="w-full">
          <path fill="#f9fafb" fill-opacity="1" d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"></path>
        </svg>
      </div>
    </div>

    <!-- Benefits Section -->
    <div class="py-16 bg-white">
      <div class="container mx-auto px-4">
        <h2 class="text-4xl font-bold text-center mb-4 text-gray-800">WHY CHOOSE EASYBUILD?</h2>
        <div class="w-24 h-1 bg-blue-600 mx-auto mb-12"></div>
        
        <div class="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div 
            v-for="(benefit, index) in benefits" 
            :key="index"
            class="bg-gradient-to-br from-blue-50 to-white p-8 rounded-xl shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1 border border-blue-100"
          >
            <div class="text-5xl mb-4 text-center">{{ benefit.icon }}</div>
            <h3 class="text-xl font-bold text-center mb-3 text-gray-800">{{ benefit.title }}</h3>
            <p class="text-gray-600 text-center leading-relaxed">{{ benefit.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Prebuilt Systems -->
    <div class="py-16 bg-gray-50">
      <div class="container mx-auto px-4">
        <div class="flex justify-between items-center mb-12">
          <div>
            <p class="text-gray-600">Ready-to-ship gaming desktops for every budget</p>
          </div>
          <button class="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2">
            SEE MORE
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div v-if="productsStore.loading" class="col-span-full text-center py-12">
            <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p class="text-gray-600 mt-4">Loading desktop products...</p>
          </div>

          <div v-else-if="productsStore.error" class="col-span-full bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {{ productsStore.error }}
          </div>

          <div 
            v-for="product in desktopProducts" 
            :key="product.id"
            class="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all transform hover:-translate-y-2 overflow-hidden cursor-pointer group"
          >
            <div class="relative overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 h-64" @click="viewPrebuilt(product.id)">
              <img 
                :src="product.image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400'" 
                :alt="product.name"
                class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div v-if="product.category" class="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                {{ product.category }}
              </div>
            </div>
            <div class="p-6">
              <h3 class="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                {{ product.name }}
              </h3>
              <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ product.description || product.specs || '' }}</p>
              <div class="flex justify-between items-center">
                <span class="text-2xl font-bold text-blue-600">₱{{ Number(product.price).toLocaleString() }}</span>
                <div class="flex items-center gap-2">
                  <button @click="viewPrebuilt(product.id)" class="bg-transparent border border-blue-600 text-blue-600 px-4 py-2 rounded-lg text-sm">View</button>
                  <button @click.stop="addToCartPrebuilt(product)" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm">Add</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Custom Builds -->
    <div class="py-16 bg-white">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-4xl font-bold text-gray-800 mb-2">Top Custom Builds</h2>
          <p class="text-gray-600">Popular configurations from our community</p>
        </div>
        
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          <div 
            v-for="build in customBuilds" 
            :key="build.id"
            class="bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-md hover:shadow-xl transition-all transform hover:-translate-y-2 overflow-hidden border border-gray-200"
          >
            <div class="relative h-48 bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center overflow-hidden">
              <img 
                :src="build.image" 
                :alt="build.name"
                class="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
            </div>
            <div class="p-6">
              <h3 class="text-2xl font-bold text-gray-800 mb-3">{{ build.name }}</h3>
              <p class="text-gray-600 text-sm mb-6 leading-relaxed line-clamp-3">{{ build.specs }}</p>
              <button 
                @click="startCustomBuild"
                class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-105"
              >
                BUILD NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CTA Section -->
    <div class="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
      <div class="container mx-auto px-4 text-center">
        <h2 class="text-4xl font-bold mb-4">Ready to Build Your Dream PC?</h2>
        <p class="text-xl mb-8 text-blue-100">Start customizing your perfect gaming rig today</p>
        <div class="flex justify-center gap-4">
          <button 
            @click="startCustomBuild"
            class="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-bold hover:bg-blue-50 transition-all transform hover:scale-105 shadow-xl"
          >
            Custom Build
          </button>
          <button 
            @click="router.push('/products')"
            class="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-bold hover:bg-white hover:text-blue-600 transition-all"
          >
            Browse Parts
          </button>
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

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
