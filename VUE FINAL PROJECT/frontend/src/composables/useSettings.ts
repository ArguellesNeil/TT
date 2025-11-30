import { ref } from 'vue';
import apiClient from '../config/api';

interface Settings {
  storeName: string;
  storeTagline: string;
  email: string;
  phone: string;
  currency: string;
  address: string;
  location_public: string;
  logo: string;
  favicon: string;
  taxRate: number;
  shippingFee: number;
  freeShippingThreshold: number;
  lowStockThreshold: number;
  emailNotifications: boolean;
  orderNotifications: boolean;
  lowStockAlerts: boolean;
  customerReviewAlerts: boolean;
  productsPerPage: number;
  enableWishlist: boolean;
  enableReviews: boolean;
  showStockCount: boolean;
  requireEmailVerification: boolean;
  enableTwoFactor: boolean;
  sessionTimeout: number;
  facebook: string;
  twitter: string;
  instagram: string;
  linkedin: string;
}

const settingsCache = ref<Settings | null>(null);
const isLoading = ref(false);
const lastFetch = ref<number>(0);
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useSettings() {
  const fetchSettings = async (forceRefresh = false): Promise<Settings> => {
    // Return cached settings if available and not expired
    const now = Date.now();
    if (!forceRefresh && settingsCache.value && (now - lastFetch.value) < CACHE_DURATION) {
      return settingsCache.value;
    }

    // Fetch from API
    try {
      isLoading.value = true;
      const response = await apiClient.get('/api/settings');
      
      if (response.data.success && response.data.settings) {
        settingsCache.value = response.data.settings as Settings;
        lastFetch.value = now;
        return settingsCache.value;
      }
      
      throw new Error('Failed to fetch settings');
    } catch (error) {
      console.error('Error fetching settings:', error);
      
      // Return default settings on error
      const defaults: Settings = {
        storeName: 'TechTrack Store',
        storeTagline: 'Your Technology Partner',
        email: 'info@techtrack.com',
        phone: '+63 123 456 7890',
        currency: 'PHP',
        address: '',
        location_public: '',
        logo: '',
        favicon: '',
        taxRate: 12,
        shippingFee: 100,
        freeShippingThreshold: 5000,
        lowStockThreshold: 10,
        emailNotifications: true,
        orderNotifications: true,
        lowStockAlerts: true,
        customerReviewAlerts: true,
        productsPerPage: 12,
        enableWishlist: true,
        enableReviews: true,
        showStockCount: true,
        requireEmailVerification: false,
        enableTwoFactor: false,
        sessionTimeout: 60,
        facebook: '',
        twitter: '',
        instagram: '',
        linkedin: ''
      };
      
      if (!settingsCache.value) {
        settingsCache.value = defaults;
      }
      
      return settingsCache.value;
    } finally {
      isLoading.value = false;
    }
  };

  const getSetting = async (key: keyof Settings, defaultValue?: any): Promise<any> => {
    const settings = await fetchSettings();
    return settings[key] !== undefined ? settings[key] : defaultValue;
  };

  const clearCache = () => {
    settingsCache.value = null;
    lastFetch.value = 0;
  };

  return {
    settings: settingsCache,
    isLoading,
    fetchSettings,
    getSetting,
    clearCache
  };
}
