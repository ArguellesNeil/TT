<script setup lang="ts">
import { ref, computed } from 'vue';
import { Star, Send, X } from 'lucide-vue-next';
import StarRating from './StarRating.vue';

interface Props {
  productId: number;
  existingReview?: {
    id: number;
    rating: number;
    title?: string;
    comment?: string;
  } | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: { rating: number; title?: string; comment?: string }]
  cancel: []
  close: []
}>();

const rating = ref(props.existingReview?.rating || 0);
const title = ref(props.existingReview?.title || '');
const comment = ref(props.existingReview?.comment || '');
const isSubmitting = ref(false);

const isValid = computed(() => {
  return rating.value > 0;
});

const characterCount = computed(() => comment.value.length);
const maxChars = 500;

async function handleSubmit() {
  if (!isValid.value || isSubmitting.value) return;

  isSubmitting.value = true;
  
  try {
    emit('submit', {
      rating: rating.value,
      title: title.value.trim() || undefined,
      comment: comment.value.trim() || undefined
    });
  } finally {
    isSubmitting.value = false;
  }
}

function handleCancel() {
  emit('cancel');
}
</script>

<template>
  <div class="bg-white rounded-2xl shadow-2xl p-8 border-2 border-gray-100">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
      <h3 class="text-2xl font-bold text-gray-900">
        {{ existingReview ? 'Update Your Review' : 'Write a Review' }}
      </h3>
      <button 
        @click="$emit('close')"
        class="p-2 hover:bg-gray-100 rounded-full transition-colors"
        aria-label="Close"
      >
        <X :size="24" class="text-gray-600" />
      </button>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Rating Section -->
      <div>
        <label class="block text-sm font-bold text-gray-900 mb-3">
          Your Rating <span class="text-red-500">*</span>
        </label>
        <div class="flex items-center gap-4">
          <StarRating 
            v-model="rating"
            :interactive="true"
            :size="36"
            :show-count="false"
          />
          <span 
            v-if="rating > 0" 
            class="text-lg font-bold text-yellow-600"
          >
            {{ rating }} / 5
          </span>
        </div>
        <p class="text-xs text-gray-600 mt-2">
          Click on the stars to rate (1 = Poor, 5 = Excellent)
        </p>
      </div>

      <!-- Title Section -->
      <div>
        <label for="review-title" class="block text-sm font-bold text-gray-900 mb-2">
          Review Title <span class="text-gray-500 font-normal">(Optional)</span>
        </label>
        <input
          id="review-title"
          v-model="title"
          type="text"
          placeholder="Sum up your experience in one line"
          maxlength="100"
          class="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
        />
        <p class="text-xs text-gray-500 mt-1">
          {{ title.length }} / 100 characters
        </p>
      </div>

      <!-- Comment Section -->
      <div>
        <label for="review-comment" class="block text-sm font-bold text-gray-900 mb-2">
          Your Review <span class="text-gray-500 font-normal">(Optional)</span>
        </label>
        <textarea
          id="review-comment"
          v-model="comment"
          rows="5"
          placeholder="Share your thoughts about this product. What did you like? What could be improved?"
          :maxlength="maxChars"
          class="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none resize-none"
        ></textarea>
        <div class="flex items-center justify-between mt-1">
          <p class="text-xs text-gray-500">
            Be specific and honest. Help other customers make informed decisions!
          </p>
          <p 
            class="text-xs font-medium"
            :class="characterCount >= maxChars ? 'text-red-600' : 'text-gray-500'"
          >
            {{ characterCount }} / {{ maxChars }}
          </p>
        </div>
      </div>

      <!-- Guidelines -->
      <div class="bg-blue-50 border-2 border-blue-100 rounded-xl p-4">
        <h4 class="text-sm font-bold text-blue-900 mb-2">Review Guidelines:</h4>
        <ul class="text-xs text-blue-800 space-y-1 list-disc list-inside">
          <li>Focus on the product, not shipping or seller</li>
          <li>Be honest and constructive</li>
          <li>Avoid personal information</li>
          <li>Keep it respectful and appropriate</li>
        </ul>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-4 pt-4">
        <button
          type="submit"
          :disabled="!isValid || isSubmitting"
          class="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          <Send :size="20" />
          <span>{{ isSubmitting ? 'Submitting...' : (existingReview ? 'Update Review' : 'Submit Review') }}</span>
        </button>
        
        <button
          type="button"
          @click="handleCancel"
          :disabled="isSubmitting"
          class="px-6 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
/* Custom animations */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

form {
  animation: slideDown 0.3s ease-out;
}
</style>
