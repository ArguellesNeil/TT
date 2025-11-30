<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { ThumbsUp, Heart, Shield, Calendar, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-vue-next';
import StarRating from './StarRating.vue';
import { reviewsApi } from '../services/api';

interface Review {
  id: number;
  product_id: number;
  user_id?: number;
  customer_id?: number;
  rating: number;
  title?: string;
  comment?: string;
  is_verified_purchase: boolean;
  is_approved: boolean;
  likes_count: number;
  created_at: string;
  updated_at?: string;
  user_name?: string;
  user_email?: string;
}

interface Props {
  reviews: Review[];
  currentUserId?: number;
  isAdmin?: boolean;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  edit: [reviewId: number]
  delete: [reviewId: number]
  approve: [reviewId: number]
  like: [reviewId: number]
}>();

const likedReviews = ref<Set<number>>(new Set());
const likeCounts = ref<Map<number, number>>(new Map());

onMounted(async () => {
  // Initialize likes count from reviews (default to 0 if not present)
  props.reviews.forEach(review => {
    likeCounts.value.set(review.id, review.likes_count || 0);
  });

  // Check which reviews current user has liked
  if (props.currentUserId) {
    // Check all reviews in parallel
    const likeChecks = props.reviews.map(async (review) => {
      try {
        const result = await reviewsApi.checkLiked(review.id, props.currentUserId!);
        if (result.liked) {
          likedReviews.value.add(review.id);
        }
      } catch (error) {
        // Silently fail - not critical
      }
    });
    
    // Wait for all checks to complete
    await Promise.all(likeChecks);
  }
});

// Watch for changes in reviews and update likes count
watch(() => props.reviews, (newReviews) => {
  newReviews.forEach(review => {
    likeCounts.value.set(review.id, review.likes_count || 0);
  });
}, { deep: true });

async function toggleLike(reviewId: number) {
  if (!props.currentUserId) {
    (window as any).showToast?.('Please login to like reviews', 'warning');
    return;
  }

  try {
    const result = await reviewsApi.toggleLike(reviewId, props.currentUserId);
    
    if (result.liked) {
      likedReviews.value.add(reviewId);
    } else {
      likedReviews.value.delete(reviewId);
    }
    
    likeCounts.value.set(reviewId, result.likes_count);
    emit('like', reviewId);
  } catch (error) {
    console.error('Error toggling like:', error);
    (window as any).showToast?.('Failed to like review', 'error');
  }
}

function isLiked(reviewId: number): boolean {
  return likedReviews.value.has(reviewId);
}

function getLikesCount(reviewId: number): number {
  return likeCounts.value.get(reviewId) || 0;
}

const expandedReviews = ref<Set<number>>(new Set());
const reviewsPerPage = 5;
const currentPage = ref(1);

const sortedReviews = computed(() => {
  return [...props.reviews].sort((a, b) => {
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
});

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * reviewsPerPage;
  const end = start + reviewsPerPage;
  return sortedReviews.value.slice(start, end);
});

const totalPages = computed(() => {
  return Math.ceil(sortedReviews.value.length / reviewsPerPage);
});

const hasMore = computed(() => currentPage.value < totalPages.value);

function toggleExpand(reviewId: number) {
  if (expandedReviews.value.has(reviewId)) {
    expandedReviews.value.delete(reviewId);
  } else {
    expandedReviews.value.add(reviewId);
  }
}

function isExpanded(reviewId: number): boolean {
  return expandedReviews.value.has(reviewId);
}

function loadMore() {
  if (hasMore.value) {
    currentPage.value++;
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function isReviewByCurrentUser(review: Review): boolean {
  if (!props.currentUserId) return false;
  return review.user_id === props.currentUserId || review.customer_id === props.currentUserId;
}

function shouldTruncate(text?: string): boolean {
  return !!text && text.length > 200;
}
</script>

<template>
  <div class="space-y-6">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="reviews.length === 0" class="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-300">
      <ThumbsUp :size="64" class="mx-auto text-gray-400 mb-4" />
      <h3 class="text-2xl font-bold text-gray-900 mb-2">No Reviews Yet</h3>
      <p class="text-gray-600">Be the first to share your experience with this product!</p>
    </div>

    <!-- Reviews List -->
    <div v-else class="space-y-6">
      <div
        v-for="review in paginatedReviews"
        :key="review.id"
        class="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-xl transition-all duration-300"
      >
        <!-- Review Header -->
        <div class="flex items-start justify-between mb-4">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-2">
              <!-- User Avatar -->
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                {{ (review.user_name || 'Anonymous').charAt(0).toUpperCase() }}
              </div>
              
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-bold text-gray-900">{{ review.user_name || 'Anonymous' }}</span>
                  
                  <!-- Verified Purchase Badge -->
                  <span 
                    v-if="review.is_verified_purchase"
                    class="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full"
                  >
                    <Shield :size="12" />
                    Verified
                  </span>

                  <!-- Admin Approval Badge -->
                  <span 
                    v-if="!review.is_approved && isAdmin"
                    class="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full"
                  >
                    Pending
                  </span>
                </div>
                
                <div class="flex items-center gap-2 mt-1">
                  <StarRating :rating="review.rating" :size="16" :show-count="false" />
                  <span class="text-sm text-gray-600 flex items-center gap-1">
                    <Calendar :size="14" />
                    {{ formatDate(review.created_at) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center gap-2">
            <!-- Edit Button (Own Review) -->
            <button
              v-if="isReviewByCurrentUser(review)"
              @click="$emit('edit', review.id)"
              class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit Review"
            >
              <Edit :size="18" />
            </button>

            <!-- Delete Button (Own Review or Admin) -->
            <button
              v-if="isReviewByCurrentUser(review) || isAdmin"
              @click="$emit('delete', review.id)"
              class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Review"
            >
              <Trash2 :size="18" />
            </button>

            <!-- Approve Button (Admin) -->
            <button
              v-if="isAdmin"
              @click="$emit('approve', review.id)"
              class="px-3 py-2 text-sm font-semibold rounded-lg transition-colors"
              :class="review.is_approved 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'"
            >
              {{ review.is_approved ? 'Approved' : 'Approve' }}
            </button>
          </div>
        </div>

        <!-- Review Title -->
        <h4 v-if="review.title" class="text-lg font-bold text-gray-900 mb-2">
          {{ review.title }}
        </h4>

        <!-- Review Comment -->
        <div v-if="review.comment">
          <p 
            class="text-gray-700 leading-relaxed"
            :class="{ 'line-clamp-3': !isExpanded(review.id) && shouldTruncate(review.comment) }"
          >
            {{ review.comment }}
          </p>

          <!-- Expand/Collapse Button -->
          <button
            v-if="shouldTruncate(review.comment)"
            @click="toggleExpand(review.id)"
            class="flex items-center gap-1 mt-2 text-blue-600 hover:text-blue-700 font-semibold text-sm transition-colors"
          >
            <span>{{ isExpanded(review.id) ? 'Show Less' : 'Read More' }}</span>
            <ChevronDown v-if="!isExpanded(review.id)" :size="16" />
            <ChevronUp v-else :size="16" />
          </button>
        </div>

        <!-- Like Button -->
        <div class="flex items-center gap-4 mt-4 pt-4 border-t border-gray-200">
          <button
            @click="toggleLike(review.id)"
            class="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all transform hover:scale-105 active:scale-95"
            :class="isLiked(review.id) 
              ? 'bg-red-100 text-red-600 hover:bg-red-200' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
            :title="isLiked(review.id) ? 'Unlike this review' : 'Like this review'"
          >
            <Heart 
              :size="18" 
              :fill="isLiked(review.id) ? 'currentColor' : 'none'"
              class="transition-all"
            />
            <span>{{ getLikesCount(review.id) }}</span>
          </button>

          <!-- Updated Badge -->
          <span v-if="review.updated_at && review.updated_at !== review.created_at" class="text-xs text-gray-500 italic ml-auto">
            Updated {{ formatDate(review.updated_at) }}
          </span>
        </div>
      </div>

      <!-- Load More Button -->
      <div v-if="hasMore" class="text-center pt-4">
        <button
          @click="loadMore"
          class="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
        >
          Load More Reviews ({{ reviews.length - (currentPage * reviewsPerPage) }} remaining)
        </button>
      </div>

      <!-- Pagination Info -->
      <div class="text-center text-sm text-gray-600 pt-2">
        Showing {{ Math.min(currentPage * reviewsPerPage, reviews.length) }} of {{ reviews.length }} reviews
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
