<script setup lang="ts">
import { computed } from 'vue';
import { Star } from 'lucide-vue-next';

interface Props {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: {
    five_star: number;
    four_star: number;
    three_star: number;
    two_star: number;
    one_star: number;
  };
}

const props = defineProps<Props>();

const ratings = computed(() => [
  { stars: 5, count: props.ratingBreakdown.five_star || 0 },
  { stars: 4, count: props.ratingBreakdown.four_star || 0 },
  { stars: 3, count: props.ratingBreakdown.three_star || 0 },
  { stars: 2, count: props.ratingBreakdown.two_star || 0 },
  { stars: 1, count: props.ratingBreakdown.one_star || 0 },
]);

function getPercentage(count: number): number {
  if (props.totalReviews === 0) return 0;
  return (count / props.totalReviews) * 100;
}
</script>

<template>
  <div class="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg p-8 border border-gray-100">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
      <div>
        <h3 class="text-2xl font-bold text-gray-900">Customer Reviews</h3>
        <p class="text-sm text-gray-600 mt-1">Based on {{ totalReviews }} review{{ totalReviews !== 1 ? 's' : '' }}</p>
      </div>
    </div>

    <!-- Average Rating Display -->
    <div class="flex items-center gap-8 mb-8">
      <div class="text-center">
        <div class="text-6xl font-bold bg-gradient-to-br from-yellow-400 to-amber-500 bg-clip-text text-transparent mb-2">
          {{ averageRating.toFixed(1) }}
        </div>
        <div class="flex justify-center gap-1 mb-2">
          <Star 
            v-for="i in 5" 
            :key="i" 
            :size="20"
            :class="i <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-300'"
          />
        </div>
        <p class="text-sm text-gray-600 font-medium">out of 5</p>
      </div>

      <!-- Rating Breakdown -->
      <div class="flex-1 space-y-3">
        <div 
          v-for="rating in ratings" 
          :key="rating.stars"
          class="flex items-center gap-3 group"
        >
          <div class="flex items-center gap-1 min-w-[80px]">
            <span class="text-sm font-semibold text-gray-700">{{ rating.stars }}</span>
            <Star :size="14" class="fill-yellow-400 text-yellow-400" />
          </div>
          
          <div class="flex-1 relative h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              class="absolute inset-y-0 left-0 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-500 ease-out group-hover:from-yellow-500 group-hover:to-amber-600"
              :style="{ width: `${getPercentage(rating.count)}%` }"
            ></div>
          </div>
          
          <span class="text-sm font-medium text-gray-700 min-w-[60px] text-right">
            {{ rating.count }} <span class="text-gray-500">({{ getPercentage(rating.count).toFixed(0) }}%)</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Call to Action -->
    <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 text-center border border-blue-100">
      <p class="text-sm text-gray-700 font-medium">
        Share your experience and help others make informed decisions!
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Add smooth animations */
@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
</style>
