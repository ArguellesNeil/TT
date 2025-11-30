<script setup lang="ts">
import { Search, Bell, User } from 'lucide-vue-next';
</script>
<template>
  <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 fixed top-0 right-0 left-64 z-20">
    <div class="flex-1 max-w-xl">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input 
          type="text" 
          placeholder="Search products, orders, customers..." 
          class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
        />
      </div>
    </div>
    <div class="flex items-center gap-4">
      <button class="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
        <Bell class="w-5 h-5" />
        <span class="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-red-500 text-white rounded-full border-0">
          3
        </span>
      </button>
      <div class="flex items-center gap-2 pl-4 border-l border-gray-200">
        <div class="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
          <User class="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  </header>
</template>
