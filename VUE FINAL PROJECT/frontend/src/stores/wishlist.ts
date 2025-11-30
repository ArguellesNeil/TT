import { defineStore } from 'pinia';
import apiClient from '../config/api';
import { useAuthStore } from './auth';

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    wishlistIds: new Set<number>(),
    wishlistCount: 0,
    loading: false,
  }),
  
  getters: {
    isInWishlist: (state) => (productId: number) => state.wishlistIds.has(productId),
    count: (state) => state.wishlistCount,
  },
  
  actions: {
    async loadWishlistIds() {
      const auth = useAuthStore();
      if (!auth.user?.id) {
        this.wishlistIds = new Set();
        this.wishlistCount = 0;
        return;
      }

      try {
        const response = await apiClient.get(`/api/wishlist?user_id=${auth.user.id}`);
        const items = response.data || [];
        this.wishlistIds = new Set(items.map((item: any) => item.product_id));
        this.wishlistCount = items.length;
      } catch (error) {
        console.error('Failed to load wishlist IDs:', error);
      }
    },

    async addToWishlist(productId: number) {
      const auth = useAuthStore();
      if (!auth.user?.id) {
        (window as any).showToast?.('Please login to add to wishlist', 'error');
        return false;
      }

      try {
        await apiClient.post('/api/wishlist', {
          user_id: auth.user.id,
          product_id: productId,
        });
        this.wishlistIds.add(productId);
        this.wishlistCount++;
        return true;
      } catch (error: any) {
        console.error('Failed to add to wishlist:', error);
        throw error;
      }
    },

    async removeFromWishlist(productId: number) {
      const auth = useAuthStore();
      if (!auth.user?.id) return false;

      try {
        await apiClient.delete(`/api/wishlist/product/${productId}?user_id=${auth.user.id}`);
        this.wishlistIds.delete(productId);
        this.wishlistCount--;
        return true;
      } catch (error) {
        console.error('Failed to remove from wishlist:', error);
        throw error;
      }
    },

    async toggleWishlist(productId: number) {
      if (this.isInWishlist(productId)) {
        await this.removeFromWishlist(productId);
        return false;
      } else {
        await this.addToWishlist(productId);
        return true;
      }
    },
  },
});
