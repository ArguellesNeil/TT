<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { productsApi, reviewsApi } from '../../services/api';
import { useAppStore } from '../../stores/app';
import { useWishlistStore } from '../../stores/wishlist';
import { useAuthStore } from '../../stores/auth';
import { useSettings } from '../../composables/useSettings';
import { ShoppingCart, Heart, ArrowLeft, Package, Truck, Shield, Star, Check, X, MessageSquare, Minus, Plus } from 'lucide-vue-next';
import type { Product } from '../../types/product';
import type { Review, RatingSummary as RatingSummaryType } from '../../services/api';
import StarRating from '../../components/StarRating.vue';
import RatingSummary from '../../components/RatingSummary.vue';
import RatingForm from '../../components/RatingForm.vue';
import ReviewsList from '../../components/ReviewsList.vue';

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const wishlistStore = useWishlistStore();
const authStore = useAuthStore();
const { fetchSettings } = useSettings();

const product = ref<Product | null>(null);
const systemSettings = ref({
  enableWishlist: true,
  enableReviews: true,
  showStockCount: true
});
const loading = ref(true);
const error = ref<string | null>(null);
const quantity = ref(1);
const selectedImage = ref<string>('');

// Rating System State
const reviews = ref<Review[]>([]);
const ratingSummary = ref<RatingSummaryType | null>(null);
const reviewsLoading = ref(false);
const showRatingForm = ref(false);
const isEligibleToReview = ref<boolean | null>(null);
const userReview = ref<Review | null>(null);
const hasUserReviewed = ref(false);

onMounted(async () => {
  await loadProduct();
  await wishlistStore.loadWishlistIds();
  await loadReviews();
  if (authStore.isAuthenticated) {
    await checkUserReview();
    await checkReviewEligibility();
  }
});

async function loadProduct() {
  loading.value = true;
  error.value = null;
  
  try {
    const id = route.params.id;
    const data = await productsApi.getById(Number(id));
    product.value = data;
    selectedImage.value = data.image || 'https://via.placeholder.com/600';
  } catch (e: any) {
    error.value = e?.message || 'Failed to load product';
    console.error('Error loading product:', e);
  } finally {
    loading.value = false;
  }
}

const isInStock = computed(() => {
  return product.value && product.value.stock > 0;
});

const stockStatus = computed(() => {
  if (!product.value) return { text: 'Unknown', class: 'text-gray-500' };
  if (product.value.stock > 10) return { text: 'In Stock', class: 'text-green-600' };
  if (product.value.stock > 0) return { text: `Only ${product.value.stock} left`, class: 'text-orange-600' };
  return { text: 'Out of Stock', class: 'text-red-600' };
});

const isInWishlist = computed(() => {
  return product.value ? wishlistStore.isInWishlist(Number(product.value.id)) : false;
});

function increaseQuantity() {
  if (product.value && quantity.value < product.value.stock) {
    quantity.value++;
  }
}

function decreaseQuantity() {
  if (quantity.value > 1) {
    quantity.value--;
  }
}

function addToCart() {
  if (product.value && isInStock.value) {
    for (let i = 0; i < quantity.value; i++) {
      appStore.addToCart(product.value);
    }
    (window as any).showToast?.(`${quantity.value} x ${product.value.name} added to cart`, 'success');
  }
}

async function toggleWishlist() {
  if (!product.value) return;
  
  if (!systemSettings.value.enableWishlist) {
    (window as any).showToast?.('Wishlist feature is currently disabled', 'error');
    return;
  }
  
  try {
    await wishlistStore.toggleWishlist(Number(product.value.id));
    const message = isInWishlist.value 
      ? `${product.value.name} added to wishlist` 
      : `${product.value.name} removed from wishlist`;
    (window as any).showToast?.(message, 'success');
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    (window as any).showToast?.('Failed to update wishlist', 'error');
  }
}

function goBack() {
  router.back();
}

function formatPrice(price: number | string) {
  return `₱${Number(price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Rating System Functions
async function loadReviews() {
  if (!product.value) return;
  
  reviewsLoading.value = true;
  try {
    const response = await reviewsApi.getByProduct(Number(product.value.id));
    // Ensure likes_count exists with default value
    reviews.value = response.reviews.map(r => ({...r, likes_count: r.likes_count || 0}));
    ratingSummary.value = response.summary;
  } catch (error) {
    console.error('Error loading reviews:', error);
  } finally {
    reviewsLoading.value = false;
  }
}

async function checkReviewEligibility() {
  if (!product.value || !authStore.user?.id) {
    isEligibleToReview.value = false;
    return;
  }
  try {
    const response = await reviewsApi.checkEligibility(Number(product.value.id), authStore.user.id);
    isEligibleToReview.value = !!response.eligible;
  } catch (error) {
    console.error('Error checking review eligibility:', error);
    isEligibleToReview.value = false;
  }
}

async function checkUserReview() {
  if (!product.value || !authStore.user?.id) return;
  
  try {
    const response = await reviewsApi.checkUserReview(Number(product.value.id), authStore.user.id);
    hasUserReviewed.value = response.has_reviewed;
    userReview.value = response.review || null;
  } catch (error) {
    console.error('Error checking user review:', error);
  }
}

async function handleReviewSubmit(data: { rating: number; title?: string; comment?: string }) {
  if (!product.value || !authStore.user?.id) return;
  
  try {
    // Always create new review (allow multiple reviews per customer)
    await reviewsApi.create({
      product_id: Number(product.value.id),
      user_id: authStore.user.id,
      rating: data.rating,
      title: data.title,
      comment: data.comment
    });
    (window as any).showToast?.('Review submitted successfully!', 'success');
    
    // Close form and reload reviews
    showRatingForm.value = false;
    await loadReviews();
  } catch (error: any) {
    console.error('Error submitting review:', error);
    (window as any).showToast?.(error?.response?.data?.error || 'Failed to submit review', 'error');
  }
}

async function handleReviewEdit(reviewId: number) {
  const review = reviews.value.find(r => r.id === reviewId);
  if (review) {
    userReview.value = review;
    showRatingForm.value = true;
  }
}

async function handleReviewDelete(reviewId: number) {
  if (!confirm('Are you sure you want to delete this review?')) return;
  
  try {
    await reviewsApi.delete(reviewId);
    (window as any).showToast?.('Review deleted successfully', 'success');
    await loadReviews();
    await checkUserReview();
  } catch (error) {
    console.error('Error deleting review:', error);
    (window as any).showToast?.('Failed to delete review', 'error');
  }
}

async function handleReviewApprove(reviewId: number) {
  try {
    await reviewsApi.toggleApproval(reviewId);
    (window as any).showToast?.('Review approval status updated', 'success');
    await loadReviews();
  } catch (error) {
    console.error('Error approving review:', error);
    (window as any).showToast?.('Failed to update review approval', 'error');
  }
}

function openRatingForm() {
  if (!systemSettings.value.enableReviews) {
    (window as any).showToast?.('Reviews feature is currently disabled', 'error');
    return;
  }
  if (!authStore.isAuthenticated) {
    (window as any).showToast?.('Please login to write a review', 'error');
    router.push('/auth/login');
    return;
  }
  if (isEligibleToReview.value) {
    showRatingForm.value = true;
  } else {
    (window as any).showToast?.('You can review only after a completed purchase of this product.', 'error');
  }
}

onMounted(async () => {
  // Load system settings first
  try {
    const settings = await fetchSettings();
    systemSettings.value = {
      enableWishlist: settings.enableWishlist,
      enableReviews: settings.enableReviews,
      showStockCount: settings.showStockCount
    };
  } catch (error) {
    console.error('Failed to load system settings:', error);
  }
  
  await loadProduct();
});
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4">
      <!-- Back Button -->
      <button 
        @click="goBack" 
        class="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors"
      >
        <ArrowLeft :size="20" />
        <span class="font-medium">Back to Products</span>
      </button>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-4 text-lg">Loading product details...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="max-w-2xl mx-auto">
        <div class="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-6 text-center">
          <p class="font-semibold mb-2">Failed to load product</p>
          <p class="text-sm mb-4">{{ error }}</p>
          <button 
            @click="goBack" 
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>

      <!-- Product Detail -->
      <div v-else-if="product" class="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div class="grid md:grid-cols-2 gap-8 p-8">
          <!-- Product Images -->
          <div class="space-y-4">
            <div class="relative bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden aspect-square">
              <img 
                :src="selectedImage" 
                :alt="product.name" 
                class="w-full h-full object-contain p-8"
              />
              
              <!-- Wishlist Badge -->
              <button 
                v-if="systemSettings.enableWishlist"
                @click="toggleWishlist"
                class="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all transform hover:scale-110"
                :class="isInWishlist ? 'text-red-500' : 'text-gray-400 hover:text-red-400'"
              >
                <Heart 
                  :size="24" 
                  :fill="isInWishlist ? 'currentColor' : 'none'"
                />
              </button>

              <!-- Stock Badge -->
              <div v-if="systemSettings.showStockCount" class="absolute top-4 left-4">
                <span 
                  class="px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                  :class="isInStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ stockStatus.text }}
                </span>
              </div>
            </div>
          </div>

          <!-- Product Info -->
          <div class="space-y-6">
            <!-- Category -->
            <div>
              <span class="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-sm font-semibold rounded-full">
                {{ product.category }}
              </span>
            </div>

            <!-- Product Name -->
            <div>
              <h1 class="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                {{ product.name }}
              </h1>
              <p v-if="product.brand" class="text-lg text-gray-600">
                Brand: <span class="font-semibold text-gray-800">{{ product.brand }}</span>
              </p>
              <p v-if="product.sku" class="text-sm text-gray-500 mt-1">
                SKU: {{ product.sku }}
              </p>
            </div>

            <!-- Rating Summary -->
            <div v-if="ratingSummary && ratingSummary.total_reviews > 0" class="border border-gray-200 rounded-xl p-4 bg-gradient-to-br from-yellow-50 to-amber-50">
              <div class="flex items-center gap-3">
                <StarRating :rating="ratingSummary.average_rating || 0" :size="20" />
                <span class="text-lg font-bold text-gray-900">
                  {{ (ratingSummary.average_rating || 0).toFixed(1) }}
                </span>
                <span class="text-sm text-gray-600">
                  ({{ ratingSummary.total_reviews }} {{ ratingSummary.total_reviews === 1 ? 'review' : 'reviews' }})
                </span>
              </div>
            </div>

            <!-- Price -->
            <div class="border-t border-b border-gray-200 py-4">
              <div class="flex items-baseline gap-3">
                <span class="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {{ formatPrice(product.price) }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mt-2">Inclusive of all taxes</p>
            </div>

            <!-- Stock Status -->
            <div class="flex items-center gap-2">
              <Package :size="20" :class="stockStatus.class" />
              <span class="font-semibold" :class="stockStatus.class">
                {{ stockStatus.text }}
              </span>
            </div>

            <!-- Quantity Selector -->
            <div v-if="isInStock" class="space-y-3">
              <label class="block text-sm font-semibold text-gray-700">Quantity</label>
              <div class="flex items-center gap-4">
                <div class="flex items-center border-2 border-gray-300 rounded-lg overflow-hidden">
                  <button 
                    @click="decreaseQuantity"
                    :disabled="quantity <= 1"
                    class="px-4 py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    <Minus :size="20" class="text-gray-700" />
                  </button>
                  <input 
                    v-model.number="quantity" 
                    type="number" 
                    min="1" 
                    :max="product.stock"
                    class="w-16 text-center font-bold text-lg border-x-2 border-gray-300 py-3 focus:outline-none"
                  />
                  <button 
                    @click="increaseQuantity"
                    :disabled="quantity >= product.stock"
                    class="px-4 py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    <Plus :size="20" class="text-gray-700" />
                  </button>
                </div>
                <span class="text-sm text-gray-600">{{ product.stock }} available</span>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex gap-4 pt-4">
              <button 
                @click="addToCart"
                :disabled="!isInStock"
                class="flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <ShoppingCart :size="24" />
                <span>{{ isInStock ? 'Add to Cart' : 'Out of Stock' }}</span>
              </button>
              
              <button 
                v-if="systemSettings.enableWishlist"
                @click="toggleWishlist"
                class="px-6 py-4 border-2 border-gray-300 rounded-xl hover:border-red-400 hover:bg-red-50 transition-all transform hover:scale-105"
                :class="isInWishlist ? 'bg-red-50 border-red-400' : ''"
              >
                <Heart 
                  :size="24" 
                  :class="isInWishlist ? 'text-red-500' : 'text-gray-600'"
                  :fill="isInWishlist ? 'currentColor' : 'none'"
                />
              </button>
            </div>

            <!-- Trust Badges -->
            <div class="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
              <div class="text-center">
                <div class="flex justify-center mb-2">
                  <div class="p-2 bg-green-100 rounded-full">
                    <Shield :size="20" class="text-green-600" />
                  </div>
                </div>
                <p class="text-xs font-semibold text-gray-700">Secure Payment</p>
              </div>
              <div class="text-center">
                <div class="flex justify-center mb-2">
                  <div class="p-2 bg-blue-100 rounded-full">
                    <Truck :size="20" class="text-blue-600" />
                  </div>
                </div>
                <p class="text-xs font-semibold text-gray-700">Fast Shipping</p>
              </div>
              <div class="text-center">
                <div class="flex justify-center mb-2">
                  <div class="p-2 bg-purple-100 rounded-full">
                    <Check :size="20" class="text-purple-600" />
                  </div>
                </div>
                <p class="text-xs font-semibold text-gray-700">Quality Assured</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Product Description & Specs -->
        <div class="border-t border-gray-200 p-8 bg-gray-50">
          <div class="max-w-4xl mx-auto space-y-8">
            <!-- Description -->
            <div v-if="product.description">
              <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package :size="24" class="text-blue-600" />
                Product Description
              </h2>
              <p class="text-gray-700 leading-relaxed">{{ product.description }}</p>
            </div>

            <!-- Specifications -->
            <div v-if="product.specs && Object.keys(product.specs).length > 0">
              <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Star :size="24" class="text-blue-600" />
                Specifications
              </h2>
              <div class="bg-white rounded-xl shadow-sm overflow-hidden">
                <div 
                  v-for="(value, key) in product.specs" 
                  :key="key"
                  class="grid grid-cols-3 gap-4 px-6 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <div class="col-span-1 font-semibold text-gray-700 capitalize">
                    {{ key.replace(/_/g, ' ') }}
                  </div>
                  <div class="col-span-2 text-gray-900">
                    {{ value }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Additional Info -->
            <div>
              <h2 class="text-2xl font-bold text-gray-900 mb-4">Additional Information</h2>
              <div class="grid md:grid-cols-2 gap-4">
                <div class="bg-white rounded-xl p-4 shadow-sm">
                  <p class="text-sm text-gray-600 mb-1">Category</p>
                  <p class="font-semibold text-gray-900">{{ product.category }}</p>
                </div>
                <div v-if="product.brand" class="bg-white rounded-xl p-4 shadow-sm">
                  <p class="text-sm text-gray-600 mb-1">Brand</p>
                  <p class="font-semibold text-gray-900">{{ product.brand }}</p>
                </div>
                <div v-if="product.supplier" class="bg-white rounded-xl p-4 shadow-sm">
                  <p class="text-sm text-gray-600 mb-1">Supplier</p>
                  <p class="font-semibold text-gray-900">{{ product.supplier }}</p>
                </div>
                <div class="bg-white rounded-xl p-4 shadow-sm">
                  <p class="text-sm text-gray-600 mb-1">Availability</p>
                  <p class="font-semibold" :class="stockStatus.class">{{ stockStatus.text }}</p>
                </div>
              </div>
            </div>

            <!-- Reviews & Ratings Section -->
            <div v-if="systemSettings.enableReviews" class="border-t-4 border-gray-200 pt-8">
              <h2 class="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <MessageSquare :size="28" class="text-blue-600" />
                Customer Reviews & Ratings
              </h2>

              <!-- Rating Summary Component -->
              <div v-if="ratingSummary && ratingSummary.total_reviews > 0" class="mb-8">
                <RatingSummary 
                  :average-rating="ratingSummary.average_rating"
                  :total-reviews="ratingSummary.total_reviews"
                  :rating-breakdown="{
                    five_star: ratingSummary.five_star,
                    four_star: ratingSummary.four_star,
                    three_star: ratingSummary.three_star,
                    two_star: ratingSummary.two_star,
                    one_star: ratingSummary.one_star
                  }"
                />
              </div>

              <!-- Write Review Button -->
              <div class="mb-8">
                <div v-if="!showRatingForm" class="space-y-2">
                  <button
                  @click="openRatingForm"
                  class="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-gray-900 font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-3"
                  >
                  <Star :size="24" />
                  Write a Review
                  </button>
                  <p v-if="authStore.isAuthenticated && isEligibleToReview === false" class="text-sm text-gray-600">
                    You can write a review after completing an order for this product.
                  </p>
                </div>
              </div>

              <!-- Rating Form -->
              <div v-if="showRatingForm" class="mb-8">
                <RatingForm
                  :product-id="Number(product.id)"
                  @submit="handleReviewSubmit"
                  @cancel="showRatingForm = false"
                  @close="showRatingForm = false"
                />
              </div>

              <!-- Reviews List -->
              <div>
                <h3 class="text-2xl font-bold text-gray-900 mb-4">
                  All Reviews 
                  <span v-if="reviews.length > 0" class="text-lg text-gray-600 font-normal">
                    ({{ reviews.length }})
                  </span>
                </h3>
                <ReviewsList
                  :reviews="reviews"
                  :current-user-id="authStore.user?.id ?? undefined"
                  :is-admin="authStore.user?.role === 'admin'"
                  :loading="reviewsLoading"
                  @edit="handleReviewEdit"
                  @delete="handleReviewDelete"
                  @approve="handleReviewApprove"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
