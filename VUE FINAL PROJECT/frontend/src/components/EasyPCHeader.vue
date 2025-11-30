<script setup lang="ts">
import { ShoppingCart, Search, Heart, MapPin, Truck, User, LogOut, Package, Settings, ChevronDown } from 'lucide-vue-next';
import LocationModal from './LocationModal.vue';
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useAppStore } from '../stores/app';
import { useAuthStore } from '../stores/auth';
import { useWishlistStore } from '../stores/wishlist';
import { useRouter } from 'vue-router';

const store = useAppStore();
const authStore = useAuthStore();
const wishlistStore = useWishlistStore();
const router = useRouter();

const showUserMenu = ref(false);
const headerRef = ref<HTMLElement | null>(null);

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'pc-builder', label: 'PC Builder' },
  { id: 'desktop', label: 'Desktop' },
  { id: 'laptop', label: 'Laptop' },
  { id: 'smartphones', label: 'Smartphones' },
  { id: 'components', label: 'Components' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'brands', label: 'Brands' },
  { id: 'rewards', label: 'Rewards' }
];

// Close user menu when clicking outside
function handleDocClick(e: MouseEvent) {
  const el = headerRef.value as any;
  if (!el) return;
  if (!(el as HTMLElement).contains(e.target as Node)) {
    showUserMenu.value = false;
  }
}

onMounted(async () => {
  document.addEventListener('click', handleDocClick);
  if (authStore.isAuthenticated) {
    await wishlistStore.loadWishlistIds();
  }
});
onBeforeUnmount(() => document.removeEventListener('click', handleDocClick));

const locationModalRef = ref<InstanceType<typeof LocationModal> | null>(null);

function openLocation(){ locationModalRef.value?.show(); }

const isLoggedIn = computed(() => authStore.isAuthenticated);
const currentUser = computed(() => authStore.user);

const getUserInitials = (name: string) => {
  if (!name) return 'U';
  const parts = name.split(' ');
  return parts.length > 1 
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : name.substring(0, 2).toUpperCase();
};

async function handleLogout() {
  await authStore.logout();
  showUserMenu.value = false;
  router.push('/login');
}

function goToLogin() {
  router.push('/login');
}
</script>

<template>
  <header class="sticky top-0 z-50">
    <!-- Top blue bar -->
    <div class="bg-[#2563eb] text-white">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <router-link to="/" class="cursor-pointer">
            <h2 class="text-white text-2xl font-bold">TechTrack</h2>
          </router-link>

          <!-- Search Bar -->
          <div class="flex-1 max-w-2xl mx-8 hidden lg:block">
            <div class="relative">
              <input
                type="text"
                placeholder="Search for products..."
                class="w-full bg-white text-gray-900 border-0 h-10 pr-10 rounded px-4"
              />
              <button class="absolute right-0 top-0 h-10 px-4 bg-[#1d4ed8] hover:bg-[#1e40af] rounded-r text-white">
                <Search class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Right Icons -->
          <div class="flex items-center gap-4">
            <button @click="openLocation" class="hidden md:flex gap-2 text-white hover:bg-[#1d4ed8] px-3 py-2 rounded transition-colors">
              <MapPin class="w-4 h-4" />
              <span class="text-sm">Location</span>
            </button>

            <router-link to="/my-orders" class="hidden md:flex gap-2 text-white hover:bg-[#1d4ed8] px-3 py-2 rounded transition-colors">
              <Truck class="w-4 h-4" />
              <span class="text-sm">Delivery</span>
            </router-link>

            <router-link to="/wishlist" class="relative text-white hover:bg-[#1d4ed8] p-2 rounded transition-colors">
              <Heart class="w-5 h-5" />
              <span v-if="wishlistStore.count > 0" class="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs bg-red-500 rounded-full border-0">
                {{ wishlistStore.count }}
              </span>
            </router-link>

            <router-link to="/cart" class="relative text-white hover:bg-[#1d4ed8] p-2 rounded transition-colors block">
              <ShoppingCart class="w-5 h-5" />
              <span v-if="isLoggedIn && store.cartCount > 0" class="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs bg-red-500 rounded-full border-0">
                {{ store.cartCount }}
              </span>
            </router-link>

            <!-- User Menu - Show when logged in -->
            <div v-if="isLoggedIn && currentUser" class="relative" ref="headerRef">
              <button 
                @click.stop="showUserMenu = !showUserMenu"
                class="flex items-center gap-2 text-white hover:bg-[#1d4ed8] px-3 py-2 rounded transition-colors"
              >
                <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                  {{ getUserInitials(currentUser.name) }}
                </div>
                <span class="text-sm hidden md:inline">{{ currentUser.name }}</span>
                <ChevronDown class="w-4 h-4" :class="{ 'rotate-180': showUserMenu }" />
              </button>

              <!-- Dropdown Menu -->
              <div 
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl py-2 border border-gray-200"
                style="z-index: 9999;"
              >
                <div class="px-4 py-3 border-b border-gray-100">
                  <p class="text-sm font-medium text-gray-900">{{ currentUser.name }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ currentUser.email }}</p>
                  <span class="inline-block mt-2 px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded">
                    {{ currentUser.role }}
                  </span>
                </div>

                <router-link 
                  to="/profile"
                  @click="showUserMenu = false"
                  class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <User class="w-4 h-4" />
                  <span>My Profile</span>
                </router-link>

                <router-link 
                  to="/my-orders"
                  @click="showUserMenu = false"
                  class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <Package class="w-4 h-4" />
                  <span>My Orders</span>
                </router-link>

                <router-link 
                  to="/wishlist"
                  @click="showUserMenu = false"
                  class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <Heart class="w-4 h-4" />
                  <span>My Wishlist</span>
                </router-link>

                <router-link 
                  to="/rewards"
                  @click="showUserMenu = false"
                  class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <Package class="w-4 h-4" />
                  <span>Rewards</span>
                </router-link>

                <div class="border-t border-gray-100 my-2"></div>

                <button
                  @click.stop="handleLogout"
                  class="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut class="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            <!-- Login Button - Show when not logged in -->
            <button 
              v-else
              @click="goToLogin"
              class="gap-2 text-white hover:bg-[#1d4ed8] px-3 py-2 rounded transition-colors flex items-center"
            >
              <User class="w-4 h-4" />
              <span class="text-sm hidden md:inline">Login / Sign Up</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation Menu -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="container mx-auto px-4">
        <nav class="flex items-center gap-1 overflow-x-auto relative">
          <div class="flex items-center">
            <router-link
              v-for="item in navItems"
              :key="item.id"
              :to="item.id === 'home' ? '/' : '/' + item.id"
              class="px-4 py-3 text-sm text-gray-900 whitespace-nowrap hover:bg-gray-100 hover:text-[#2563eb] transition-colors"
            >
              {{ item.label }}
            </router-link>
          </div>
        </nav>
      </div>
    </div>
  </header>
  <LocationModal ref="locationModalRef" />
</template>

<style scoped>
.z-60 { z-index: 60; }

/* Smooth rotation for chevron */
.rotate-180 {
  transform: rotate(180deg);
  transition: transform 0.2s ease-in-out;
}

/* Ensure dropdown stays on top */
[style*="z-index: 9999"] {
  position: absolute !important;
}
</style>
