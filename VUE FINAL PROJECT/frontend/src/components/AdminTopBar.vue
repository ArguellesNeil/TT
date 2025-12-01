<script setup lang="ts">
import { User } from 'lucide-vue-next';
</script>
<template>
  <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-6 fixed top-0 right-0 left-64 z-20">
    <div class="flex items-center gap-2">
      <div class="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
        <User class="w-5 h-5 text-white" />
      </div>
    </div>
  </header>
</template>
