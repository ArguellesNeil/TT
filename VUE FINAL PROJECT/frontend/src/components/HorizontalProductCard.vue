<script setup lang="ts">
import type { Product } from '../types/product';
import { Star, ShoppingCart } from 'lucide-vue-next';
import { useAppStore } from '../stores/app';

interface Props { 
  product: Product; 
  showDiscount?: boolean; 
}

const props = withDefaults(defineProps<Props>(), { showDiscount: false });
const appStore = useAppStore();

function addToCart() {
  appStore.addToCart(props.product);
  (window as any).showToast(`${props.product.name} added to cart!`, 'success');
}
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-all">
    <div class="p-4">
      <div class="flex gap-4">
        <img 
          :src="product.image" 
          :alt="product.name" 
          class="w-24 h-24 object-cover rounded-lg"
        />
        <div class="flex-1">
          <h4 class="font-semibold mb-1 text-sm">{{ product.name }}</h4>
          <div class="flex items-center gap-1 mb-2">
            <Star v-for="i in 5" :key="i" :size="12" class="fill-yellow-400 text-yellow-400" />
          </div>
          <div class="flex items-center justify-between">
            <div>
              <span class="text-lg font-semibold text-blue-600">₱{{ product.price.toLocaleString() }}</span>
              <span v-if="showDiscount" class="ml-2 text-xs bg-red-500 text-white px-2 py-1 rounded">SAVE ₱5,000</span>
              <p class="text-xs text-gray-500">{{ product.stock }} in stock</p>
            </div>
            <button 
              @click="addToCart"
              class="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              :disabled="product.stock === 0"
            >
              <ShoppingCart :size="16" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
