import { defineStore } from 'pinia';
import type { Product } from '../types/product';
import apiClient from '../config/api';

export const useProductsStore = defineStore('products', {
  state: () => ({
    products: [] as Product[],
    loading: false,
    error: null as string | null,
  }),
  getters: {
    lowStock: (state) => state.products.filter(p => p.stock <= 5),
    byCategory: (state) => (category: string) => state.products.filter(p => p.category === category),
    categories: (state) => Array.from(new Set(state.products.map(p => p.category))),
    categoryCounts: (state) => {
      const counts: Record<string, number> = {};
      state.products.forEach(p => { counts[p.category || ''] = (counts[p.category || ''] || 0) + 1; });
      return counts;
    },
  },
  actions: {
    async fetchAll() {
      this.loading = true;
      this.error = null;
      try {
          const response = await apiClient.get('/api/products');
          this.products = response.data || [];
      } catch (e: any) {
        this.error = e?.message || 'Failed to load products';
        console.error('Error fetching products:', e);
      } finally {
        this.loading = false;
      }
    },
  },
});
