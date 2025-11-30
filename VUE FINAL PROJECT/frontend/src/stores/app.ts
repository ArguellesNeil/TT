import { defineStore } from 'pinia';
import type { Product } from '../types/product';

interface CartItem { product: Product; quantity: number; }
type ViewMode = 'admin' | 'customer';

export const useAppStore = defineStore('app', {
  state: () => ({
    viewMode: 'customer' as ViewMode,
    cart: (JSON.parse(localStorage.getItem('tt_cart') || '[]') as CartItem[]),
  }),
  getters: {
    cartCount: (state) => state.cart.reduce((sum, i) => sum + i.quantity, 0),
  },
  actions: {
    switchMode() {
      this.viewMode = this.viewMode === 'admin' ? 'customer' : 'admin';
    },
    addToCart(product: Product) {
      const existing = this.cart.find(i => i.product.id === product.id);
      if (existing) {
        if (existing.quantity < product.stock) {
          existing.quantity += 1;
        }
      } else {
        this.cart.push({ product, quantity: 1 });
      }
      this.saveCart();
    },
    removeFromCart(productId: string) {
      this.cart = this.cart.filter(i => i.product.id !== productId);
      this.saveCart();
    },
    updateQuantity(productId: string, quantity: number) {
      if (quantity === 0) {
        this.removeFromCart(productId);
        return;
      }
      const item = this.cart.find(i => i.product.id === productId);
      if (item && quantity > 0 && quantity <= item.product.stock) {
        item.quantity = quantity;
        this.saveCart();
      }
    },
    clearCart() { this.cart = []; this.saveCart(); }
    ,
    saveCart() { try { localStorage.setItem('tt_cart', JSON.stringify(this.cart)); } catch (e) { /* ignore */ } }
  }
});
