<script setup lang="ts">
import { RouterView, useRouter, useRoute } from 'vue-router';
import { LayoutDashboard, Package, Warehouse, ShoppingCart, ClipboardList, Users, BarChart3, Bell, Settings, LogOut, Star } from 'lucide-vue-next';
import { computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import AdminTopBar from '../components/AdminTopBar.vue';
const router = useRouter();
const authStore = useAuthStore();
const route = useRoute();

// All menu items with role restrictions
const allMenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin'] },
  { id: 'products', label: 'Products', icon: Package, roles: ['admin', 'cashier'] },
  { id: 'inventory', label: 'Inventory', icon: Warehouse, roles: ['admin', 'cashier'] },
  { id: 'pos', label: 'POS', icon: ShoppingCart, roles: ['admin', 'cashier'] },
  { id: 'orders', label: 'Orders', icon: ClipboardList, roles: ['admin'] },
  { id: 'customers', label: 'Customers', icon: Users, roles: ['admin'] },
  { id: 'reviews', label: 'Reviews', icon: Star, roles: ['admin'] },
  { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['admin'] },
  { id: 'alerts', label: 'Alerts', icon: Bell, roles: ['admin'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin'] },
];

// Computed user - reactively gets from auth store
const user = computed(() => authStore.user || { name: 'User', email: '', role: 'guest' });

// Computed menu - reactively filters based on user role (case-insensitive)
const menu = computed(() => {
  const userRole = user.value.role?.toLowerCase() || 'guest';
  return allMenuItems.filter(item => item.roles.includes(userRole));
});

function isActive(id: string){
  if (id === 'dashboard') return route.path === '/admin' || route.path.includes('/admin/dashboard');
  return route.path.includes(`/admin/${id}`);
}

async function logout(){ 
  await authStore.logout(); 
  router.push('/login'); 
}

onMounted(async () => { 
  // Ensure we have user data
  if (!authStore.user) {
    await authStore.fetchMe();
  }
});

function nav(id: string){ router.push(`/admin/${id}`); }
</script>
<template>
  <div class="flex h-screen bg-gray-50 overflow-hidden">
    <!-- Dark Sidebar matching TTrack2.0 -->
    <aside class="w-64 bg-[#1e293b] text-white flex flex-col fixed left-0 top-0 h-full z-30">
      <div class="p-6 border-b border-[#334155] flex items-center gap-3">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="8" fill="#2563EB"/><path d="M16 8v16M8 16h16" stroke="white" stroke-width="2.5" stroke-linecap="round"/></svg>
        <h2 class="text-xl font-bold text-white">TechTrack Admin</h2>
      </div>
      <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
        <template v-if="menu.length > 0">
          <button 
            v-for="item in menu" 
            :key="item.id" 
            @click="nav(item.id)" 
            :class="[
              'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left',
              isActive(item.id)
                ? 'bg-[#2563eb] text-white shadow-md' 
                : 'text-[#f1f5f9] hover:bg-[#334155]'
            ]"
          >
            <component :is="item.icon" class="w-5 h-5" />
            <span class="text-sm font-medium">{{ item.label }}</span>
          </button>
        </template>
        <div v-else class="text-center text-[#94a3b8] text-sm py-4">
          Loading menu...
        </div>
      </nav>
      <div class="p-4 border-t border-[#334155]">
        <div class="flex items-center gap-3 px-4 py-3 text-[#f1f5f9]">
          <div class="w-10 h-10 rounded-full bg-[#2563eb] flex items-center justify-center font-semibold uppercase">
            <span>{{ user.name?.charAt(0) || 'U' }}</span>
          </div>
          <div class="flex-1">
            <p class="text-sm font-medium leading-tight">{{ user.name || 'User' }}</p>
            <p class="text-xs text-[#94a3b8]">{{ user.email || '' }}</p>
            <p class="text-[10px] mt-1 inline-block px-2 py-1 rounded bg-[#334155] text-[#94a3b8] uppercase tracking-wide">{{ user.role || 'guest' }}</p>
          </div>
          <button @click="logout" class="p-2 rounded hover:bg-[#334155]" title="Logout">
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
    <div class="flex-1 flex flex-col ml-64 min-h-screen">
      <AdminTopBar />
      <main class="flex-1 overflow-y-auto p-6 pt-20 bg-gray-100">
        <div class="max-w-7xl mx-auto">
          <RouterView v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </RouterView>
        </div>
      </main>
    </div>
  </div>
</template>
