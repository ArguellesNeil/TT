<script setup lang="ts">
import { ref } from 'vue';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-vue-next';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

const toasts = ref<Toast[]>([]);
let idCounter = 0;

function addToast(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') {
  const id = idCounter++;
  toasts.value.push({ id, message, type });
  setTimeout(() => removeToast(id), 3000);
}

function removeToast(id: number) {
  toasts.value = toasts.value.filter(t => t.id !== id);
}

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const colorMap = {
  success: 'bg-green-600',
  error: 'bg-red-600',
  info: 'bg-blue-600',
  warning: 'bg-orange-600',
};

// Expose globally
(window as any).showToast = addToast;
</script>

<template>
  <div class="fixed top-20 right-4 z-50 space-y-2">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      :class="[colorMap[toast.type], 'flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white min-w-[300px] animate-slide-in']"
    >
      <component :is="iconMap[toast.type]" :size="20" class="flex-shrink-0" />
      <span class="flex-1 text-sm font-medium">{{ toast.message }}</span>
      <button @click="removeToast(toast.id)" class="flex-shrink-0 hover:bg-white/20 p-1 rounded">
        <X :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
@keyframes slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slide-in {
  animation: slide-in 0.3s ease-out;
}
</style>
