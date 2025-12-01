<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { productsApi } from '../../services/api';
import { Cpu, Zap, HardDrive, MemoryStick, Fan, Box, Battery, Monitor, AlertCircle } from 'lucide-vue-next';
import { useAppStore } from '../../stores/app';
import type { Product } from '../../types/product';

const router = useRouter();
const appStore = useAppStore();

interface BuildComponent {
  type: string;
  label: string;
  icon: any;
  required: boolean;
  selected: Product | null;
  products: Product[];
  isOpen: boolean;
}

const buildComponents = ref<BuildComponent[]>([
  { type: 'cpu', label: 'Processor (CPU)', icon: Cpu, required: true, selected: null, products: [], isOpen: false },
  { type: 'motherboard', label: 'Motherboard', icon: Zap, required: true, selected: null, products: [], isOpen: false },
  { type: 'gpu', label: 'Graphics Card (GPU)', icon: Monitor, required: true, selected: null, products: [], isOpen: false },
  { type: 'ram', label: 'Memory (RAM)', icon: MemoryStick, required: true, selected: null, products: [], isOpen: false },
  { type: 'storage', label: 'Storage', icon: HardDrive, required: true, selected: null, products: [], isOpen: false },
  { type: 'psu', label: 'PSU', icon: Battery, required: true, selected: null, products: [], isOpen: false },
  { type: 'cooling', label: 'Cooling', icon: Fan, required: false, selected: null, products: [], isOpen: false },
  { type: 'case', label: 'Case', icon: Box, required: false, selected: null, products: [], isOpen: false },
]);

const loading = ref(true);
const error = ref<string | null>(null);

// Load products from database
onMounted(async () => {
  try {
    loading.value = true;
    const allProducts = await productsApi.getAll();
    
    // CRITICAL: Only show products with category "Components"
    const componentProducts = allProducts.filter((product: any) => {
      const category = (product.category || '').toLowerCase();
      return category === 'components';
    });
    
    console.log('🔧 Total component products found:', componentProducts.length);
    
    // Categorize component products by type
    buildComponents.value.forEach(component => {
      component.products = componentProducts.filter((product: any) => {
        const name = (product.name || '').toLowerCase();
        const description = (product.description || '').toLowerCase();
        
        // Match products to component types based on name/description
        if (component.type === 'cpu') {
          return name.includes('cpu') || name.includes('processor') ||
                 name.includes('ryzen') || name.includes('intel') || 
                 name.includes('i3') || name.includes('i5') || name.includes('i7') || name.includes('i9') ||
                 name.includes('core') || description.includes('processor');
        }
        if (component.type === 'motherboard') {
          return name.includes('motherboard') || name.includes('mobo') || 
                 name.includes('b550') || name.includes('z590') || name.includes('a320') ||
                 name.includes('x870') || name.includes('x670') || name.includes('b650') ||
                 name.includes('am5') || name.includes('am4') || name.includes('lga') ||
                 name.includes('asrock') && name.includes('am5') ||
                 description.includes('motherboard');
        }
        if (component.type === 'gpu') {
          return name.includes('gpu') || name.includes('graphics') ||
                 name.includes('rtx') || name.includes('gtx') || name.includes('rx') ||
                 name.includes('radeon') || name.includes('geforce') ||
                 description.includes('graphics card') || description.includes('graphics');
        }
        if (component.type === 'ram') {
          return name.includes('ram') || name.includes('memory') ||
                 name.includes('ddr4') || name.includes('ddr5') || name.includes('ddr3') ||
                 name.includes('oloy') || description.includes('memory');
        }
        if (component.type === 'storage') {
          return name.includes('storage') || name.includes('ssd') || name.includes('hdd') ||
                 name.includes('nvme') || name.includes('m.2') || 
                 name.includes('seagate') || name.includes('western digital') || name.includes('wd') ||
                 name.includes('samsung') || name.includes('kingston') ||
                 name.includes('hard drive') || name.includes('skyhawk') ||
                 description.includes('storage') || description.includes('hard drive');
        }
        if (component.type === 'psu') {
          return name.includes('psu') || name.includes('power supply') || name.includes('power') ||
                 name.includes('watt') || name.includes('w ') || name.includes('evga') ||
                 name.includes('corsair') || name.includes('seasonic') || name.includes('supernova') ||
                 name.includes('fsp') || name.includes('silverstone') ||
                 description.includes('power supply');
        }
        if (component.type === 'cooling') {
          return name.includes('cooling') || name.includes('cooler') || name.includes('fan') ||
                 name.includes('aio') || name.includes('liquid') ||
                 name.includes('vetroo') || name.includes('syncair') ||
                 description.includes('cooling') || description.includes('cooler');
        }
        if (component.type === 'case') {
          return name.includes('case') || name.includes('chassis') ||
                 description.includes('case') || description.includes('chassis');
        }
        return false;
      });
      
      console.log(`📦 ${component.label}: ${component.products.length} products found`);
    });
    
  } catch (e: any) {
    error.value = e?.message || 'Failed to load products';
  } finally {
    loading.value = false;
  }
});

const buildSummary = computed(() => {
  return buildComponents.value
    .filter(c => c.selected)
    .map(c => ({
      label: c.label,
      name: c.selected!.name,
      price: Number(c.selected!.price) || 0
    }));
});

const totalPrice = computed(() => {
  return buildComponents.value
    .filter(c => c.selected)
    .reduce((sum, c) => sum + (Number(c.selected?.price) || 0), 0);
});

const isComplete = computed(() => {
  return buildComponents.value
    .filter(c => c.required)
    .every(c => c.selected);
});

const selectedCount = computed(() => {
  return buildComponents.value.filter(c => c.selected).length;
});

const toggleSection = (index: number) => {
  buildComponents.value[index].isOpen = !buildComponents.value[index].isOpen;
};

const selectComponent = (componentIndex: number, product: Product) => {
  buildComponents.value[componentIndex].selected = product;
  buildComponents.value[componentIndex].isOpen = false;
};

const removeComponent = (componentIndex: number) => {
  buildComponents.value[componentIndex].selected = null;
};

const changeComponent = (componentIndex: number) => {
  buildComponents.value[componentIndex].isOpen = true;
};

const addBuildToCart = () => {
  const selectedComponents = buildComponents.value.filter(c => c.selected);
  
  if (selectedComponents.length === 0) {
    alert('Please select at least one component');
    return;
  }
  
  // Add each component to cart
  selectedComponents.forEach(component => {
    if (component.selected) {
      appStore.addToCart(component.selected);
    }
  });
  
  (window as any).showToast?.(`${selectedComponents.length} components added to cart`, 'success');
  router.push('/cart');
};

const formatPrice = (price: number) => {
  return `₱${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-8 shadow-lg">
      <div class="container mx-auto px-4">
        <div class="flex items-center gap-3 mb-2">
          <Box :size="32" />
          <h1 class="text-3xl font-bold">Build Your Dream PC</h1>
        </div>
        <p class="text-blue-100">Select components to build your custom PC. Start with the essential parts.</p>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
        <p class="text-gray-600 mt-4 text-lg">Loading components...</p>
      </div>

      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-2xl mx-auto">
        {{ error }}
      </div>

      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Components Selection -->
        <div class="lg:col-span-2 space-y-4">
          <div 
            v-for="(component, index) in buildComponents" 
            :key="component.type"
            class="bg-white rounded-xl shadow-md overflow-hidden border-2 transition-all"
            :class="component.selected ? 'border-green-500' : component.required ? 'border-red-200' : 'border-gray-200'"
          >
            <!-- Component Header -->
            <div class="p-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg flex items-center justify-center"
                     :class="component.selected ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'">
                  <component :is="component.icon" :size="20" />
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="font-bold text-gray-800">{{ component.label }}</h3>
                    <span v-if="component.required" class="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-medium rounded">Required</span>
                    <span v-if="component.selected" class="px-2 py-0.5 bg-green-100 text-green-600 text-xs font-medium rounded">Selected</span>
                  </div>
                </div>
              </div>
              
              <button 
                v-if="!component.selected"
                @click="toggleSection(index)"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Select {{ component.label }}
              </button>
            </div>

            <!-- Selected Component Display -->
            <div v-if="component.selected" class="p-4 bg-green-50 border-t border-green-100">
              <div class="flex items-center gap-4">
                <img 
                  :src="component.selected.image || 'https://via.placeholder.com/80'" 
                  :alt="component.selected.name"
                  class="w-20 h-20 object-cover rounded-lg border-2 border-green-200"
                />
                <div class="flex-1">
                  <h4 class="font-bold text-gray-800">{{ component.selected.name }}</h4>
                  <p class="text-sm text-gray-600 line-clamp-2">{{ component.selected.description }}</p>
                  <p class="text-lg font-bold text-blue-600 mt-1">{{ formatPrice(component.selected.price) }}</p>
                </div>
                <div class="flex gap-2">
                  <button 
                    @click="changeComponent(index)"
                    class="px-3 py-1.5 border border-gray-300 text-gray-700 rounded text-sm hover:bg-gray-50"
                  >
                    Change
                  </button>
                  <button 
                    @click="removeComponent(index)"
                    class="px-3 py-1.5 bg-red-100 text-red-600 rounded text-sm hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <!-- Product Selection Grid -->
            <div v-if="component.isOpen && !component.selected" class="p-4 border-t bg-gray-50">
              <div v-if="component.products.length === 0" class="text-center py-8 text-gray-500">
                <AlertCircle :size="48" class="mx-auto mb-2 opacity-50" />
                <p>No products available for this category</p>
                <p class="text-sm">Check back later or browse our products page</p>
              </div>
              
              <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                <div 
                  v-for="product in component.products" 
                  :key="product.id"
                  @click="selectComponent(index, product)"
                  class="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div class="flex gap-3">
                    <img 
                      :src="product.image || 'https://via.placeholder.com/60'" 
                      :alt="product.name"
                      class="w-16 h-16 object-cover rounded border group-hover:border-blue-500 transition-colors"
                    />
                    <div class="flex-1 min-w-0">
                      <h5 class="font-semibold text-sm text-gray-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {{ product.name }}
                      </h5>
                      <p class="text-xs text-gray-500 line-clamp-2 mt-1">{{ product.description }}</p>
                      <p class="text-blue-600 font-bold mt-2">{{ formatPrice(product.price) }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Build Summary Sidebar -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl shadow-lg p-6 sticky top-4">
            <h2 class="text-2xl font-bold text-gray-800 mb-4">Build Summary</h2>
            
            <div v-if="selectedCount === 0" class="text-center py-12 text-gray-400">
              <Box :size="64" class="mx-auto mb-3 opacity-30" />
              <p class="font-medium">No components selected</p>
              <p class="text-sm">Start selecting components to build your PC</p>
            </div>

            <div v-else class="space-y-3 mb-6">
              <div 
                v-for="item in buildSummary" 
                :key="item.label"
                class="border-b border-gray-100 pb-3"
              >
                <div class="flex justify-between items-start mb-1">
                  <span class="text-xs font-medium text-gray-500">{{ item.label }}</span>
                  <span class="text-sm font-bold text-gray-800">{{ formatPrice(item.price) }}</span>
                </div>
                <p class="text-sm text-gray-700 line-clamp-1">{{ item.name }}</p>
              </div>
            </div>

            <div class="border-t-2 border-gray-200 pt-4 mb-6">
              <div class="flex justify-between items-center mb-2">
                <span class="text-lg font-bold text-gray-800">Total:</span>
                <span class="text-2xl font-bold text-blue-600">{{ formatPrice(totalPrice) }}</span>
              </div>
              <p class="text-xs text-gray-500">{{ selectedCount }} component(s) selected</p>
            </div>

            <button 
              @click="addBuildToCart"
              :disabled="selectedCount === 0"
              class="w-full py-3.5 rounded-lg font-bold text-white text-lg transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              :class="selectedCount > 0 ? 'bg-blue-600 hover:bg-blue-700 hover:shadow-xl transform hover:scale-105' : 'bg-gray-400'"
            >
              Add to Cart
            </button>

            <div v-if="!isComplete" class="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle :size="20" class="text-yellow-600 flex-shrink-0 mt-0.5" />
              <div class="text-xs text-yellow-800">
                <p class="font-semibold mb-1">💡 Note: Please verify component compatibility before purchase</p>
                <p>Make sure all required components are selected for a complete build.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
