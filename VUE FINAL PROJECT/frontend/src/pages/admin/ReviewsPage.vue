<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { reviewsApi } from '../../services/api';
import { Star, CheckCircle, XCircle, Trash2, Eye, User, Calendar, MessageSquare } from 'lucide-vue-next';
import StarRating from '../../components/StarRating.vue';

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
  created_at: string;
  user_name?: string;
  product_name?: string;
}

const reviews = ref<Review[]>([]);
const loading = ref(true);
const filter = ref<'all' | 'approved' | 'pending'>('all');
const searchQuery = ref('');

onMounted(async () => {
  await loadAllReviews();
});

async function loadAllReviews() {
  loading.value = true;
  try {
    // For admin, we need to fetch reviews for all products
    // Since we don't have a dedicated endpoint, we'll need to modify the API
    // For now, let's create a workaround
    const response = await fetch('http://localhost:3000/api/reviews/all', {
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to load reviews');
    }
    
    const data = await response.json();
    reviews.value = data.reviews || [];
  } catch (error) {
    console.error('Error loading reviews:', error);
    (window as any).showToast?.('Failed to load reviews', 'error');
  } finally {
    loading.value = false;
  }
}

const filteredReviews = computed(() => {
  let result = reviews.value;

  // Apply status filter
  if (filter.value === 'approved') {
    result = result.filter(r => r.is_approved);
  } else if (filter.value === 'pending') {
    result = result.filter(r => !r.is_approved);
  }

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(r => 
      r.user_name?.toLowerCase().includes(query) ||
      r.title?.toLowerCase().includes(query) ||
      r.comment?.toLowerCase().includes(query) ||
      r.product_name?.toLowerCase().includes(query)
    );
  }

  return result;
});

const stats = computed(() => ({
  total: reviews.value.length,
  approved: reviews.value.filter(r => r.is_approved).length,
  pending: reviews.value.filter(r => !r.is_approved).length,
  averageRating: reviews.value.length > 0 
    ? (reviews.value.reduce((sum, r) => sum + r.rating, 0) / reviews.value.length).toFixed(1)
    : '0.0'
}));

async function toggleApproval(reviewId: number) {
  try {
    await reviewsApi.toggleApproval(reviewId);
    (window as any).showToast?.('Review approval status updated', 'success');
    await loadAllReviews();
  } catch (error) {
    console.error('Error toggling approval:', error);
    (window as any).showToast?.('Failed to update review', 'error');
  }
}

async function deleteReview(reviewId: number) {
  if (!confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
    return;
  }

  try {
    await reviewsApi.delete(reviewId);
    (window as any).showToast?.('Review deleted successfully', 'success');
    await loadAllReviews();
  } catch (error) {
    console.error('Error deleting review:', error);
    (window as any).showToast?.('Failed to delete review', 'error');
  }
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
</script>

<template>
  <div class="p-6 space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <MessageSquare :size="32" class="text-blue-600" />
          Reviews Management
        </h1>
        <p class="text-gray-600 mt-1">Manage and moderate customer product reviews</p>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm font-medium">Total Reviews</p>
            <h3 class="text-4xl font-bold mt-2">{{ stats.total }}</h3>
          </div>
          <MessageSquare :size="40" class="text-blue-200" />
        </div>
      </div>

      <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-green-100 text-sm font-medium">Approved</p>
            <h3 class="text-4xl font-bold mt-2">{{ stats.approved }}</h3>
          </div>
          <CheckCircle :size="40" class="text-green-200" />
        </div>
      </div>

      <div class="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl p-6 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-yellow-100 text-sm font-medium">Pending</p>
            <h3 class="text-4xl font-bold mt-2">{{ stats.pending }}</h3>
          </div>
          <XCircle :size="40" class="text-yellow-200" />
        </div>
      </div>

      <div class="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-purple-100 text-sm font-medium">Avg Rating</p>
            <h3 class="text-4xl font-bold mt-2">{{ stats.averageRating }}</h3>
          </div>
          <Star :size="40" class="text-purple-200" fill="currentColor" />
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="bg-white rounded-2xl shadow-lg p-6">
      <div class="flex flex-col md:flex-row gap-4">
        <!-- Filter Tabs -->
        <div class="flex gap-2">
          <button
            @click="filter = 'all'"
            :class="filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
            class="px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            All ({{ stats.total }})
          </button>
          <button
            @click="filter = 'approved'"
            :class="filter === 'approved' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
            class="px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Approved ({{ stats.approved }})
          </button>
          <button
            @click="filter = 'pending'"
            :class="filter === 'pending' ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
            class="px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Pending ({{ stats.pending }})
          </button>
        </div>

        <!-- Search -->
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search reviews by user, product, or content..."
          class="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
        />
      </div>
    </div>

    <!-- Reviews List -->
    <div class="space-y-4">
      <!-- Loading State -->
      <div v-if="loading" class="bg-white rounded-2xl shadow-lg p-12 text-center">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-4">Loading reviews...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredReviews.length === 0" class="bg-white rounded-2xl shadow-lg p-12 text-center">
        <MessageSquare :size="64" class="mx-auto text-gray-400 mb-4" />
        <h3 class="text-2xl font-bold text-gray-900 mb-2">No Reviews Found</h3>
        <p class="text-gray-600">{{ searchQuery ? 'Try adjusting your search terms' : 'No reviews match the selected filter' }}</p>
      </div>

      <!-- Reviews Cards -->
      <div
        v-else
        v-for="review in filteredReviews"
        :key="review.id"
        class="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
      >
        <div class="flex items-start justify-between">
          <!-- Review Content -->
          <div class="flex-1">
            <!-- User Info & Rating -->
            <div class="flex items-center gap-4 mb-3">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                {{ (review.user_name || 'A').charAt(0).toUpperCase() }}
              </div>
              
              <div class="flex-1">
                <div class="flex items-center gap-3">
                  <span class="font-bold text-gray-900">{{ review.user_name || 'Anonymous' }}</span>
                  <StarRating :rating="review.rating" :size="16" :show-count="false" />
                  <span class="text-sm font-semibold text-gray-700">{{ review.rating }}/5</span>
                </div>
                <div class="flex items-center gap-3 mt-1">
                  <span class="text-sm text-gray-600 flex items-center gap-1">
                    <Calendar :size="14" />
                    {{ formatDate(review.created_at) }}
                  </span>
                  <span class="text-sm text-gray-600">Product ID: {{ review.product_id }}</span>
                </div>
              </div>

              <!-- Status Badge -->
              <span 
                :class="review.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'"
                class="px-3 py-1 rounded-full text-sm font-semibold"
              >
                {{ review.is_approved ? 'Approved' : 'Pending' }}
              </span>
            </div>

            <!-- Review Title -->
            <h4 v-if="review.title" class="text-lg font-bold text-gray-900 mb-2">
              {{ review.title }}
            </h4>

            <!-- Review Comment -->
            <p v-if="review.comment" class="text-gray-700 leading-relaxed">
              {{ review.comment }}
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col gap-2 ml-4">
            <button
              @click="toggleApproval(review.id)"
              :class="review.is_approved 
                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
                : 'bg-green-100 text-green-700 hover:bg-green-200'"
              class="px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <component :is="review.is_approved ? XCircle : CheckCircle" :size="18" />
              {{ review.is_approved ? 'Unapprove' : 'Approve' }}
            </button>

            <button
              @click="deleteReview(review.id)"
              class="px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <Trash2 :size="18" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
