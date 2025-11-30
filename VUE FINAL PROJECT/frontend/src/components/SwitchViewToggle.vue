<script setup lang="ts">
import { useAppStore } from '../stores/app';
import { useRouter } from 'vue-router';

const store = useAppStore();
const router = useRouter();

function toggleView() {
  store.switchMode();
  if (store.viewMode === 'admin') {
    router.push('/admin/dashboard');
  } else {
    router.push('/');
  }
}
</script>
<template>
  <div class="fixed bottom-6 right-6 z-50">
    <button class="btn" @click="toggleView">
      Switch to {{ store.viewMode === 'admin' ? 'Customer' : 'Admin' }} View
    </button>
  </div>
</template>
