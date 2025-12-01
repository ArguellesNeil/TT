import { defineStore } from 'pinia';
import { authApi } from '../services/api';

interface User { id: number|null; name: string; email: string; role: string; }

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    loading: false,
    error: null as string | null,
    attemptedFetch: false, // prevent repeated /api/me calls
  }),
  getters: {
    isAuthenticated: (state) => !!state.user,
    role: (state) => state.user?.role || 'guest',
  },
  actions: {
    async fetchMe(force = false) {
      // If we're currently loading, don't start another request
      if (this.loading) return;
      
      // If we already have a user and not forcing refresh, don't refetch
      if (this.user && !force) return;
      
      this.loading = true;
      this.error = null;
      
      try {
        const u = await authApi.getCurrentUser();
        if (u && u.role) {
          u.role = String(u.role).toLowerCase();
          this.user = u;
          this.attemptedFetch = true;
        } else {
          // No user found on backend
          this.user = null;
          this.attemptedFetch = true;
          this.error = 'No session';
        }
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch user';
        this.user = null;
        this.attemptedFetch = true;
      } finally { 
        this.loading = false;
      }
    },
    async login(email: string, password: string, loginRole?: string) {
      this.loading = true; this.error = null;
      try {
        const user = await authApi.login({ email, password, loginRole });
        if (user && user.role) user.role = String(user.role).toLowerCase();
        this.user = user;
        this.attemptedFetch = true;
        return user;
      } catch (e: any) {
        this.error = e?.response?.data?.message || 'Login failed';
        this.user = null;
        throw e;
      } finally {
        this.loading = false;
      }
    },
    async logout() {
      try { await authApi.logout(); } catch {}
      this.user = null;
      this.attemptedFetch = false;
      this.error = null;
    }
  }
});
