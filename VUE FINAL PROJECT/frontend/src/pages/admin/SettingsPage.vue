<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '../../config/api';
import { 
  Store, Mail, Phone, MapPin, Globe, DollarSign, Image, Settings as SettingsIcon,
  Bell, Shield, Palette, Clock, Save, RotateCcw, Check, Upload, Building2,
  Lock, Users, FileText, Zap, Package
} from 'lucide-vue-next';

const activeTab = ref('general');
const showSuccessMessage = ref(false);
const isLoading = ref(true);
const isSaving = ref(false);

const settings = ref({
  // General Settings
  logo: '',
  favicon: '',
  storeName: 'TechTrack Store',
  storeTagline: 'Your Technology Partner',
  email: 'info@techtrack.com',
  phone: '+63 123 456 7890',
  currency: 'PHP',
  address: '',
  location_public: '',
  
  // Business Settings
  taxRate: 12,
  shippingFee: 100,
  freeShippingThreshold: 5000,
  lowStockThreshold: 10,
  
  // Notification Settings
  emailNotifications: true,
  orderNotifications: true,
  lowStockAlerts: true,
  customerReviewAlerts: true,
  
  // Display Settings
  productsPerPage: 12,
  enableWishlist: true,
  enableReviews: true,
  showStockCount: true,
  
  // Security Settings
  requireEmailVerification: false,
  enableTwoFactor: false,
  sessionTimeout: 60,
  
  // Social Media
  facebook: '',
  twitter: '',
  instagram: '',
  linkedin: ''
});

async function load() {
  try {
    isLoading.value = true;
    const response = await apiClient.get('/api/settings');
    if (response.data.success && response.data.settings) {
      settings.value = { ...settings.value, ...response.data.settings };
      console.log('✓ Settings loaded from database');
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
    (window as any).showToast?.('Failed to load settings', 'error');
  } finally {
    isLoading.value = false;
  }
}

async function save() {
  try {
    isSaving.value = true;
    const response = await apiClient.put('/api/settings', settings.value);
    
    if (response.data.success) {
      showSuccessMessage.value = true;
      (window as any).showToast?.('Settings saved successfully!', 'success');
      setTimeout(() => {
        showSuccessMessage.value = false;
      }, 3000);
    }
  } catch (e: any) {
    console.error('Failed to save settings:', e);
    (window as any).showToast?.('Failed to save settings: ' + (e.response?.data?.error || e.message), 'error');
  } finally {
    isSaving.value = false;
  }
}

function resetDefaults() {
  if (!confirm('Are you sure you want to reset all settings to default values?')) return;
  
  settings.value = {
    logo: '',
    favicon: '',
    storeName: 'TechTrack Store',
    storeTagline: 'Your Technology Partner',
    email: 'info@techtrack.com',
    phone: '+63 123 456 7890',
    currency: 'PHP',
    address: '',
    location_public: '',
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
  save();
}

function onLogoChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files && input.files[0];
  if (!file) return;
  
  if (file.size > 2 * 1024 * 1024) {
    alert('Logo file size should be less than 2MB');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = () => { 
    settings.value.logo = String(reader.result || ''); 
  };
  reader.readAsDataURL(file);
}

function onFaviconChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files && input.files[0];
  if (!file) return;
  
  if (file.size > 500 * 1024) {
    alert('Favicon file size should be less than 500KB');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = () => { 
    settings.value.favicon = String(reader.result || ''); 
  };
  reader.readAsDataURL(file);
}

function removeLogo() {
  if (confirm('Remove store logo?')) {
    settings.value.logo = '';
  }
}

function removeFavicon() {
  if (confirm('Remove favicon?')) {
    settings.value.favicon = '';
  }
}

onMounted(() => { 
  load(); 
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center min-h-screen">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-4 text-lg">Loading settings...</p>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else>
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div class="px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
              <SettingsIcon :size="24" class="text-white" />
            </div>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">Settings</h1>
              <p class="text-sm text-gray-600">Configure your store preferences and options</p>
            </div>
          </div>
          
          <!-- Save Button -->
          <div class="flex items-center gap-3">
            <button 
              @click="resetDefaults"
              class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <RotateCcw :size="18" />
              Reset
            </button>
            <button 
              @click="save"
              :disabled="isSaving"
              class="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save :size="18" />
              {{ isSaving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>

    <!-- Success Message -->
    <transition
      enter-active-class="transition ease-out duration-300"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition ease-in duration-200"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div v-if="showSuccessMessage" class="fixed top-20 right-6 z-50">
        <div class="bg-green-500 text-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-3">
          <Check :size="20" />
          <span class="font-medium">Settings saved successfully!</span>
        </div>
      </div>
    </transition>

    <div class="flex">
      <!-- Sidebar Navigation -->
      <div class="w-64 bg-white border-r border-gray-200 min-h-screen sticky top-16">
        <nav class="p-4 space-y-1">
          <button
            @click="activeTab = 'general'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'general' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Store :size="20" />
            <span>General</span>
          </button>
          
          <button
            @click="activeTab = 'branding'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'branding' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Palette :size="20" />
            <span>Branding</span>
          </button>
          
          <button
            @click="activeTab = 'business'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'business' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Building2 :size="20" />
            <span>Business</span>
          </button>
          
          <button
            @click="activeTab = 'notifications'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'notifications' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Bell :size="20" />
            <span>Notifications</span>
          </button>
          
          <button
            @click="activeTab = 'display'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'display' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Zap :size="20" />
            <span>Display</span>
          </button>
          
          <button
            @click="activeTab = 'security'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'security' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Shield :size="20" />
            <span>Security</span>
          </button>
          
          <button
            @click="activeTab = 'social'"
            :class="[
              'w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3',
              activeTab === 'social' 
                ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            ]"
          >
            <Globe :size="20" />
            <span>Social Media</span>
          </button>
        </nav>
      </div>

      <!-- Main Content -->
      <div class="flex-1 p-6">
        <div class="max-w-4xl mx-auto space-y-6">
          
          <!-- General Settings -->
          <div v-show="activeTab === 'general'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Store :size="20" class="text-blue-600" />
                  Store Information
                </h2>
                <p class="text-sm text-gray-600 mt-1">Basic information about your store</p>
              </div>
              <div class="p-6 space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Store Name <span class="text-red-500">*</span>
                    </label>
                    <input 
                      v-model="settings.storeName" 
                      type="text"
                      placeholder="Enter store name"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Store Tagline
                    </label>
                    <input 
                      v-model="settings.storeTagline" 
                      type="text"
                      placeholder="Your catchy tagline"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Mail :size="16" />
                      Email Address <span class="text-red-500">*</span>
                    </label>
                    <input 
                      v-model="settings.email" 
                      type="email"
                      placeholder="store@example.com"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Phone :size="16" />
                      Phone Number
                    </label>
                    <input 
                      v-model="settings.phone" 
                      type="tel"
                      placeholder="+63 123 456 7890"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <DollarSign :size="16" />
                      Currency
                    </label>
                    <select 
                      v-model="settings.currency"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="PHP">PHP - Philippine Peso</option>
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="JPY">JPY - Japanese Yen</option>
                    </select>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <MapPin :size="16" />
                      Store Address (Public)
                    </label>
                    <input 
                      v-model="settings.location_public" 
                      type="text"
                      placeholder="123 Main St, City"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Full Address
                  </label>
                  <textarea 
                    v-model="settings.address" 
                    rows="3"
                    placeholder="Complete store address including city, state, and zip code"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Branding Settings -->
          <div v-show="activeTab === 'branding'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Palette :size="20" class="text-purple-600" />
                  Brand Assets
                </h2>
                <p class="text-sm text-gray-600 mt-1">Customize your store's visual identity</p>
              </div>
              <div class="p-6 space-y-6">
                <!-- Logo Upload -->
                <div class="border border-gray-200 rounded-lg p-6 bg-gray-50">
                  <div class="flex items-start gap-6">
                    <div class="flex-shrink-0">
                      <div class="w-32 h-32 rounded-lg bg-white border-2 border-dashed border-gray-300 overflow-hidden flex items-center justify-center">
                        <img v-if="settings.logo" :src="settings.logo" class="w-full h-full object-contain" alt="Store Logo" />
                        <div v-else class="text-center p-4">
                          <Image :size="32" class="text-gray-400 mx-auto mb-2" />
                          <p class="text-xs text-gray-500">No logo</p>
                        </div>
                      </div>
                    </div>
                    
                    <div class="flex-1 space-y-3">
                      <div>
                        <h3 class="font-semibold text-gray-900 mb-1">Store Logo</h3>
                        <p class="text-sm text-gray-600">This logo will appear in your store header and admin panel</p>
                      </div>
                      
                      <div class="flex gap-3">
                        <label class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          <Upload :size="16" />
                          <span class="text-sm font-medium">Upload Logo</span>
                          <input type="file" accept="image/*" @change="onLogoChange" class="hidden" />
                        </label>
                        
                        <button 
                          v-if="settings.logo"
                          @click="removeLogo"
                          class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                      
                      <p class="text-xs text-gray-500">Recommended: PNG or SVG, max 2MB, 200x80px</p>
                    </div>
                  </div>
                </div>
                
                <!-- Favicon Upload -->
                <div class="border border-gray-200 rounded-lg p-6 bg-gray-50">
                  <div class="flex items-start gap-6">
                    <div class="flex-shrink-0">
                      <div class="w-20 h-20 rounded-lg bg-white border-2 border-dashed border-gray-300 overflow-hidden flex items-center justify-center">
                        <img v-if="settings.favicon" :src="settings.favicon" class="w-full h-full object-contain" alt="Favicon" />
                        <div v-else class="text-center p-2">
                          <Image :size="24" class="text-gray-400 mx-auto" />
                        </div>
                      </div>
                    </div>
                    
                    <div class="flex-1 space-y-3">
                      <div>
                        <h3 class="font-semibold text-gray-900 mb-1">Favicon</h3>
                        <p class="text-sm text-gray-600">Small icon that appears in browser tabs</p>
                      </div>
                      
                      <div class="flex gap-3">
                        <label class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          <Upload :size="16" />
                          <span class="text-sm font-medium">Upload Favicon</span>
                          <input type="file" accept="image/*" @change="onFaviconChange" class="hidden" />
                        </label>
                        
                        <button 
                          v-if="settings.favicon"
                          @click="removeFavicon"
                          class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                      
                      <p class="text-xs text-gray-500">Recommended: ICO or PNG, max 500KB, 32x32px</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Business Settings -->
          <div v-show="activeTab === 'business'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Building2 :size="20" class="text-green-600" />
                  Business Configuration
                </h2>
                <p class="text-sm text-gray-600 mt-1">Configure pricing, taxes, and inventory settings</p>
              </div>
              <div class="p-6 space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Tax Rate (%)
                    </label>
                    <input 
                      v-model.number="settings.taxRate" 
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    />
                    <p class="text-xs text-gray-500 mt-1">Applied to all products</p>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Shipping Fee (₱)
                    </label>
                    <input 
                      v-model.number="settings.shippingFee" 
                      type="number"
                      min="0"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    />
                    <p class="text-xs text-gray-500 mt-1">Standard delivery charge</p>
                  </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Free Shipping Threshold (₱)
                    </label>
                    <input 
                      v-model.number="settings.freeShippingThreshold" 
                      type="number"
                      min="0"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    />
                    <p class="text-xs text-gray-500 mt-1">Minimum order for free shipping</p>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Low Stock Alert Threshold
                    </label>
                    <input 
                      v-model.number="settings.lowStockThreshold" 
                      type="number"
                      min="0"
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    />
                    <p class="text-xs text-gray-500 mt-1">Alert when stock falls below this</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Notification Settings -->
          <div v-show="activeTab === 'notifications'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Bell :size="20" class="text-yellow-600" />
                  Notification Preferences
                </h2>
                <p class="text-sm text-gray-600 mt-1">Manage how you receive alerts and updates</p>
              </div>
              <div class="p-6 space-y-4">
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div class="flex items-start gap-3">
                    <Mail :size="20" class="text-gray-600 mt-1" />
                    <div>
                      <p class="font-medium text-gray-900">Email Notifications</p>
                      <p class="text-sm text-gray-600">Receive important updates via email</p>
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="settings.emailNotifications" type="checkbox" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div class="flex items-start gap-3">
                    <Package :size="20" class="text-gray-600 mt-1" />
                    <div>
                      <p class="font-medium text-gray-900">Order Notifications</p>
                      <p class="text-sm text-gray-600">Get notified when new orders are placed</p>
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="settings.orderNotifications" type="checkbox" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div class="flex items-start gap-3">
                    <Bell :size="20" class="text-gray-600 mt-1" />
                    <div>
                      <p class="font-medium text-gray-900">Low Stock Alerts</p>
                      <p class="text-sm text-gray-600">Alert when products are running low</p>
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="settings.lowStockAlerts" type="checkbox" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div class="flex items-start gap-3">
                    <FileText :size="20" class="text-gray-600 mt-1" />
                    <div>
                      <p class="font-medium text-gray-900">Customer Review Alerts</p>
                      <p class="text-sm text-gray-600">Notify when customers leave reviews</p>
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="settings.customerReviewAlerts" type="checkbox" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Display Settings -->
          <div v-show="activeTab === 'display'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Zap :size="20" class="text-indigo-600" />
                  Display & Features
                </h2>
                <p class="text-sm text-gray-600 mt-1">Control what customers see and can do</p>
              </div>
              <div class="p-6 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Products Per Page
                  </label>
                  <select 
                    v-model.number="settings.productsPerPage"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    <option :value="6">6 products</option>
                    <option :value="12">12 products</option>
                    <option :value="24">24 products</option>
                    <option :value="48">48 products</option>
                  </select>
                  <p class="text-xs text-gray-500 mt-1">Number of products to display per page</p>
                </div>
                
                <div class="space-y-3 pt-2">
                  <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p class="font-medium text-gray-900">Enable Wishlist</p>
                      <p class="text-sm text-gray-600">Allow customers to save favorite items</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input v-model="settings.enableWishlist" type="checkbox" class="sr-only peer" />
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  
                  <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p class="font-medium text-gray-900">Enable Reviews</p>
                      <p class="text-sm text-gray-600">Allow customers to leave product reviews</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input v-model="settings.enableReviews" type="checkbox" class="sr-only peer" />
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  
                  <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p class="font-medium text-gray-900">Show Stock Count</p>
                      <p class="text-sm text-gray-600">Display available quantity to customers</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input v-model="settings.showStockCount" type="checkbox" class="sr-only peer" />
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Security Settings -->
          <div v-show="activeTab === 'security'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-red-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Shield :size="20" class="text-red-600" />
                  Security & Privacy
                </h2>
                <p class="text-sm text-gray-600 mt-1">Manage security and authentication settings</p>
              </div>
              <div class="p-6 space-y-4">
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div class="flex items-start gap-3">
                    <Mail :size="20" class="text-gray-600 mt-1" />
                    <div>
                      <p class="font-medium text-gray-900">Email Verification Required</p>
                      <p class="text-sm text-gray-600">Require users to verify email on signup</p>
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="settings.requireEmailVerification" type="checkbox" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </label>
                </div>
                
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div class="flex items-start gap-3">
                    <Lock :size="20" class="text-gray-600 mt-1" />
                    <div>
                      <p class="font-medium text-gray-900">Two-Factor Authentication</p>
                      <p class="text-sm text-gray-600">Enable 2FA for admin accounts</p>
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="settings.enableTwoFactor" type="checkbox" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </label>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Clock :size="16" />
                    Session Timeout (minutes)
                  </label>
                  <select 
                    v-model.number="settings.sessionTimeout"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                  >
                    <option :value="15">15 minutes</option>
                    <option :value="30">30 minutes</option>
                    <option :value="60">1 hour</option>
                    <option :value="120">2 hours</option>
                    <option :value="240">4 hours</option>
                  </select>
                  <p class="text-xs text-gray-500 mt-1">Automatically logout after inactivity</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Social Media Settings -->
          <div v-show="activeTab === 'social'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="bg-gradient-to-r from-cyan-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                <h2 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Globe :size="20" class="text-cyan-600" />
                  Social Media Links
                </h2>
                <p class="text-sm text-gray-600 mt-1">Connect your social media accounts</p>
              </div>
              <div class="p-6 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Facebook Page
                  </label>
                  <input 
                    v-model="settings.facebook" 
                    type="url"
                    placeholder="https://facebook.com/yourstore"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Twitter/X Profile
                  </label>
                  <input 
                    v-model="settings.twitter" 
                    type="url"
                    placeholder="https://twitter.com/yourstore"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Instagram Account
                  </label>
                  <input 
                    v-model="settings.instagram" 
                    type="url"
                    placeholder="https://instagram.com/yourstore"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    LinkedIn Page
                  </label>
                  <input 
                    v-model="settings.linkedin" 
                    type="url"
                    placeholder="https://linkedin.com/company/yourstore"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>
