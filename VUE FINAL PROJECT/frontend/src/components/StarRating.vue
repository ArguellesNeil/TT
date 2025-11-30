<script setup lang="ts">
import { ref, computed } from 'vue';
import { Star } from 'lucide-vue-next';

interface Props {
  modelValue?: number; // For v-model support
  rating?: number; // For display-only mode
  count?: number;
  size?: number;
  interactive?: boolean; // Enable click/hover
  showCount?: boolean;
  precision?: 'full' | 'half'; // full stars or half stars
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  rating: 0,
  count: 0,
  size: 20,
  interactive: false,
  showCount: true,
  precision: 'full'
});

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'change': [value: number]
}>();

const hoverRating = ref(0);

const displayRating = computed(() => {
  if (props.interactive && hoverRating.value > 0) {
    return hoverRating.value;
  }
  return props.modelValue || props.rating;
});

function handleClick(star: number) {
  if (!props.interactive) return;
  
  emit('update:modelValue', star);
  emit('change', star);
}

function handleMouseEnter(star: number) {
  if (!props.interactive) return;
  hoverRating.value = star;
}

function handleMouseLeave() {
  if (!props.interactive) return;
  hoverRating.value = 0;
}

function getStarClass(index: number): string {
  const value = displayRating.value;
  
  if (index <= Math.floor(value)) {
    return 'fill-yellow-400 text-yellow-400';
  } else if (props.precision === 'half' && index - value < 1 && value % 1 !== 0) {
    return 'fill-yellow-400 text-yellow-400 half-star';
  }
  return props.interactive && hoverRating.value > 0 
    ? 'fill-gray-200 text-gray-300' 
    : 'fill-gray-200 text-gray-300';
}
</script>

<template>
  <div class="flex items-center gap-1">
    <div class="flex items-center gap-0.5">
      <button
        v-for="i in 5"
        :key="i"
        type="button"
        :disabled="!interactive"
        @click="handleClick(i)"
        @mouseenter="handleMouseEnter(i)"
        @mouseleave="handleMouseLeave"
        :class="[
          'transition-all duration-150',
          interactive ? 'cursor-pointer hover:scale-110 active:scale-95' : 'cursor-default',
          interactive && hoverRating > 0 ? 'scale-105' : ''
        ]"
        :title="interactive ? `Rate ${i} star${i > 1 ? 's' : ''}` : undefined"
      >
        <Star 
          :size="size"
          :class="[
            getStarClass(i),
            'transition-all duration-150',
            interactive && hoverRating >= i ? 'drop-shadow-md' : ''
          ]"
        />
      </button>
    </div>
    
    <span 
      v-if="showCount && count > 0" 
      class="text-sm text-gray-600 ml-1.5 font-medium"
    >
      ({{ count }})
    </span>
    
    <span 
      v-if="interactive && displayRating > 0" 
      class="text-sm font-bold text-yellow-600 ml-1"
    >
      {{ displayRating.toFixed(1) }}
    </span>
  </div>
</template>

<style scoped>
button:disabled {
  cursor: default;
}
</style>
