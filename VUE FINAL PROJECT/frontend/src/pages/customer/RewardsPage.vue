<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { ordersApi } from '../../services/api';
import apiClient from '../../config/api';
import { Gift, Star, Trophy, Crown, Zap, ShoppingBag, TrendingUp, Award, Sparkles, Check } from 'lucide-vue-next';

const router = useRouter();
const auth = useAuthStore();

const userOrders = ref<any[]>([]);
const loading = ref(true);
const redeemedRewards = ref<number[]>([]);
const userRewardsData = ref<any>(null);
const userVouchers = ref<any[]>([]);
const copiedCode = ref<string>('');

onMounted(async () => {
  // attempt to populate auth state if not already fetched
  if (!auth.attemptedFetch) await auth.fetchMe().catch(()=>{});
  
  // Load user orders and rewards from backend
  if (auth.isAuthenticated && auth.user?.id) {
    try {
      // Calculate points from orders
      const pointsResponse = await apiClient.post(`/api/rewards/${auth.user.id}/calculate`);
      console.log('Points calculated:', pointsResponse.data);
      
      // Get rewards data
      const rewardsResponse = await apiClient.get(`/api/rewards/${auth.user.id}`);
      userRewardsData.value = rewardsResponse.data.rewards;
      userVouchers.value = rewardsResponse.data.vouchers;
      
      console.log('User rewards:', userRewardsData.value);
      console.log('User vouchers:', userVouchers.value);
    } catch (error) {
      console.error('Failed to load rewards:', error);
    } finally {
      loading.value = false;
    }
  } else {
    loading.value = false;
  }
});

// Calculate points based on backend data
const totalPoints = computed(() => {
  return userRewardsData.value?.total_points || 0;
});

// Calculate available points from backend
const availablePoints = computed(() => {
  return userRewardsData.value?.available_points || 0;
});

const activeVouchers = computed(() =>
  userVouchers.value.filter(v => !v.is_used && (!v.expires_at || new Date(v.expires_at) > new Date()))
);

const usedVouchers = computed(() =>
  userVouchers.value.filter(v => v.is_used)
);

function copyVoucherCode(code: string) {
  if (!code) return;
  navigator.clipboard?.writeText(code).then(() => {
    copiedCode.value = code;
    setTimeout(() => { copiedCode.value = ''; }, 2000);
  }).catch(() => {
    copiedCode.value = '';
  });
}

// Determine current tier
const currentTier = computed(() => {
  const points = totalPoints.value;
  if (points >= 5000) return tiers.value[3];
  if (points >= 2500) return tiers.value[2];
  if (points >= 1000) return tiers.value[1];
  return tiers.value[0];
});

// Calculate progress to next tier
const tierProgress = computed(() => {
  const points = totalPoints.value;
  if (points >= 5000) return 100;
  if (points >= 2500) return ((points - 2500) / 2500) * 100;
  if (points >= 1000) return ((points - 1000) / 1500) * 100;
  return (points / 1000) * 100;
});

const nextTier = computed(() => {
  const points = totalPoints.value;
  if (points >= 5000) return null;
  if (points >= 2500) return tiers.value[3];
  if (points >= 1000) return tiers.value[2];
  return tiers.value[1];
});

const pointsToNextTier = computed(() => {
  const points = totalPoints.value;
  if (points >= 5000) return 0;
  if (points >= 2500) return 5000 - points;
  if (points >= 1000) return 2500 - points;
  return 1000 - points;
});

const tiers = ref([
  { 
    id: 'bronze', 
    title: 'Bronze', 
    range: '0 - 999 points', 
    icon: '🥉',
    benefits: ['1x Points on purchases', 'Birthday discount'],
    color: 'from-orange-400 to-orange-600'
  },
  { 
    id: 'silver', 
    title: 'Silver', 
    range: '1,000 - 2,499 points', 
    icon: '🥈',
    benefits: ['1.5x Points on purchases', 'Free shipping', 'Birthday discount'],
    color: 'from-gray-400 to-gray-600'
  },
  { 
    id: 'gold', 
    title: 'Gold', 
    range: '2,500 - 4,999 points', 
    icon: '🥇',
    benefits: ['2x Points on purchases', 'Free shipping', 'Early access to sales'],
    color: 'from-yellow-400 to-yellow-600'
  },
  { 
    id: 'platinum', 
    title: 'Platinum', 
    range: '5,000+ points', 
    icon: '💎',
    benefits: ['3x Points on purchases', 'Free premium shipping', 'VIP support'],
    color: 'from-purple-400 to-purple-600'
  },
]);

const rewards = ref([
  { 
    id: 1, 
    title: '10% Off Next Purchase', 
    points: 100, 
    icon: '🎟️',
    description: 'Get 10% discount on your next order',
    category: 'discount',
    type: 'discount',
    value: 10
  },
  { 
    id: 2, 
    title: 'Free Shipping Voucher', 
    points: 200, 
    icon: '📦',
    description: 'Free shipping on any order',
    category: 'shipping',
    type: 'shipping',
    value: 0
  },
  { 
    id: 3, 
    title: '₱500 Store Credit', 
    points: 500, 
    icon: '💰',
    description: '₱500 credit to use on any purchase',
    category: 'credit',
    type: 'credit',
    value: 500
  },
  { 
    id: 4, 
    title: '15% Off Premium Items', 
    points: 300, 
    icon: '⭐',
    description: '15% discount on premium products',
    category: 'discount',
    type: 'discount',
    value: 15
  },
  { 
    id: 5, 
    title: 'Priority Support (30 days)', 
    points: 250, 
    icon: '🎧',
    description: 'Get priority customer support',
    category: 'service',
    type: 'service',
    value: 0
  },
  { 
    id: 6, 
    title: '₱1,000 Store Credit', 
    points: 1000, 
    icon: '💎',
    description: '₱1,000 credit to use on any purchase',
    category: 'credit',
    type: 'credit',
    value: 1000
  },
]);

function goToLogin() { router.push('/login'); }
function goToShop() { router.push('/products'); }

async function redeemReward(reward: any) {
  if (availablePoints.value < reward.points) {
    (window as any).showToast?.(`Not enough points. You need ${reward.points - availablePoints.value} more points.`, 'error');
    return;
  }
  
  try {
    loading.value = true;
    const response = await apiClient.post(`/api/rewards/${auth.user?.id}/redeem`, {
      reward_type: reward.type,
      reward_name: reward.title,
      reward_value: reward.value,
      points_cost: reward.points
    });
    
    if (response.data.success) {
      // Refresh rewards data
      const rewardsResponse = await apiClient.get(`/api/rewards/${auth.user?.id}`);
      userRewardsData.value = rewardsResponse.data.rewards;
      userVouchers.value = rewardsResponse.data.vouchers;
      
      (window as any).showToast?.(`${reward.title} redeemed successfully! Voucher code: ${response.data.voucher_code}`, 'success');
      
      // Show voucher modal
      alert(`Reward Redeemed!\n\nYour voucher code: ${response.data.voucher_code}\n\nYou can use this code at checkout. It expires on ${new Date(response.data.expires_at).toLocaleDateString()}`);
    }
  } catch (error: any) {
    console.error('Redeem error:', error);
    (window as any).showToast?.(error.response?.data?.error || 'Failed to redeem reward', 'error');
  } finally {
    loading.value = false;
  }
}

function isRedeemed(rewardId: number) {
  // Check if user has an unused voucher for this reward
  return userVouchers.value.some(v => 
    v.reward_name === rewards.value.find(r => r.id === rewardId)?.title && !v.is_used
  );
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-8 px-4">
    <!-- Hero Banner -->
    <div class="max-w-7xl mx-auto mb-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 p-8 md:p-12 text-white shadow-2xl">
      <div class="absolute inset-0 bg-black/10"></div>
      <div class="absolute top-0 right-0 opacity-10">
        <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <path fill="#ffffff" d="M43.3,-76.2C54.9,-68.5,62.3,-54.1,69.8,-39.4C77.3,-24.7,84.9,-9.7,85.2,5.6C85.5,20.9,78.5,36.5,68.8,48.9C59.1,61.3,46.7,70.5,33.1,75.8C19.5,81.1,4.7,82.5,-10.5,81.1C-25.7,79.7,-41.3,75.5,-54.2,67.3C-67.1,59.1,-77.3,47,-81.8,33.2C-86.3,19.4,-85.1,3.9,-81.3,-10.2C-77.5,-24.3,-71.1,-37,-61.3,-47.4C-51.5,-57.8,-38.3,-65.9,-24.6,-72.4C-10.9,-78.9,3.3,-83.8,17.9,-83.2C32.5,-82.6,47.5,-76.5,43.3,-76.2Z" transform="translate(100 100)" />
        </svg>
      </div>
      
      <div class="relative z-10">
        <div class="flex items-center gap-3 mb-4 animate-fade-in-up">
          <Gift :size="48" class="animate-bounce" />
          <h1 class="text-4xl md:text-5xl font-bold">TechTrack Rewards</h1>
        </div>
        <p class="text-lg md:text-xl text-purple-100 max-w-2xl animate-fade-in-up animation-delay-100">
          Earn points with every purchase and unlock exclusive rewards! Shop more, save more! 🎉
        </p>
      </div>
    </div>

    <!-- Not signed in -->
    <div v-if="!auth.isAuthenticated" class="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 text-center transform hover:scale-105 transition-all duration-300">
      <div class="mb-6">
        <div class="inline-block p-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full mb-4">
          <Trophy :size="48" class="text-purple-600" />
        </div>
        <h2 class="text-2xl font-bold text-gray-800 mb-2">Join TechTrack Rewards</h2>
        <p class="text-gray-600">
          Sign in to view your points, track your tier, and redeem exciting rewards!
        </p>
      </div>
      
      <div class="space-y-3 mb-6 text-left bg-gray-50 rounded-xl p-4">
        <div class="flex items-start gap-3">
          <Star :size="20" class="text-yellow-500 mt-1 flex-shrink-0" />
          <p class="text-sm text-gray-700">Earn 1 point for every ₱100 spent</p>
        </div>
        <div class="flex items-start gap-3">
          <Zap :size="20" class="text-orange-500 mt-1 flex-shrink-0" />
          <p class="text-sm text-gray-700">Unlock higher tiers for better rewards</p>
        </div>
        <div class="flex items-start gap-3">
          <Gift :size="20" class="text-purple-500 mt-1 flex-shrink-0" />
          <p class="text-sm text-gray-700">Redeem points for discounts & vouchers</p>
        </div>
      </div>
      
      <button
        @click="goToLogin"
        class="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
      >
        Sign In to Get Started
      </button>
    </div>

    <!-- If logged in, show dashboard -->
    <div v-else-if="loading" class="max-w-7xl mx-auto text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
      <p class="text-gray-600 mt-4">Loading your rewards...</p>
    </div>

    <div v-else class="max-w-7xl mx-auto space-y-8 animate-fade-in">
      <!-- User Dashboard -->
      <div class="bg-white rounded-2xl shadow-xl p-6 md:p-8">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-6">
          <div>
            <h2 class="text-2xl font-bold text-gray-800 mb-1">Welcome back, {{ auth.user?.name || 'Member' }}! 👋</h2>
            <p class="text-gray-600">Your loyalty journey with TechTrack</p>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-center px-6 py-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl">
              <p class="text-sm text-purple-700 font-semibold">Available Points</p>
              <p class="text-3xl font-bold text-purple-600">{{ availablePoints.toLocaleString() }}</p>
            </div>
            <div class="text-center px-6 py-4 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl">
              <p class="text-sm text-blue-700 font-semibold">Total Earned</p>
              <p class="text-3xl font-bold text-blue-600">{{ totalPoints.toLocaleString() }}</p>
            </div>
          </div>
        </div>

        <!-- Current Tier Card -->
        <div class="bg-gradient-to-r" :class="currentTier.color + ' p-6 rounded-xl text-white shadow-lg'">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="text-5xl">{{ currentTier.icon }}</div>
              <div>
                <p class="text-sm opacity-90">Current Tier</p>
                <h3 class="text-2xl font-bold">{{ currentTier.title }}</h3>
              </div>
            </div>
            <Crown :size="48" class="opacity-30" />
          </div>
          
          <!-- Progress to next tier -->
          <div v-if="nextTier" class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="opacity-90">Progress to {{ nextTier.title }}</span>
              <span class="font-semibold">{{ Math.round(tierProgress) }}%</span>
            </div>
            <div class="h-3 bg-white/20 rounded-full overflow-hidden">
              <div class="h-full bg-white rounded-full transition-all duration-500" :style="{ width: tierProgress + '%' }"></div>
            </div>
            <p class="text-sm opacity-90">{{ pointsToNextTier.toLocaleString() }} points to next tier</p>
          </div>
          <div v-else class="text-center py-2">
            <p class="text-lg font-semibold flex items-center justify-center gap-2">
              <Sparkles :size="20" />
              You've reached the highest tier!
              <Sparkles :size="20" />
            </p>
          </div>

          <!-- Benefits -->
          <div class="mt-4 flex flex-wrap gap-2">
            <div v-for="(benefit, idx) in currentTier.benefits" :key="idx"
                 class="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm flex items-center gap-1">
              <Check :size="16" />
              {{ benefit }}
            </div>
          </div>
        </div>
      </div>

      <!-- Membership Tiers -->
      <div>
        <div class="flex items-center gap-3 mb-6">
          <TrendingUp :size="28" class="text-purple-600" />
          <h2 class="text-2xl font-bold text-gray-800">Membership Tiers</h2>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="(tier, idx) in tiers" :key="tier.id" 
               class="bg-white rounded-xl shadow-md p-6 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-xl border-2"
               :class="currentTier.id === tier.id ? 'border-purple-500 ring-2 ring-purple-200' : 'border-transparent'"
               :style="{ animationDelay: idx * 100 + 'ms' }">
            <div class="text-5xl mb-3 animate-bounce" :style="{ animationDelay: idx * 150 + 'ms' }">{{ tier.icon }}</div>
            <h3 class="text-xl font-bold text-gray-800 mb-1">{{ tier.title }}</h3>
            <p class="text-sm text-gray-600 mb-3">{{ tier.range }}</p>
            
            <div v-if="currentTier.id === tier.id" class="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold mb-3">
              <Award :size="14" />
              Your Current Tier
            </div>
            
            <div class="space-y-1 text-left">
              <p v-for="(benefit, bidx) in tier.benefits" :key="bidx" class="text-xs text-gray-600 flex items-start gap-1">
                <span class="text-green-500 mt-0.5">✓</span>
                <span>{{ benefit }}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Active vouchers -->
      <div v-if="activeVouchers.length" class="bg-white rounded-2xl shadow-xl p-6 md:p-8">
        <div class="flex items-center gap-3 mb-6">
          <Gift :size="28" class="text-emerald-600" />
          <h2 class="text-2xl font-bold text-gray-800">Your Active Vouchers</h2>
        </div>
        <div class="grid md:grid-cols-2 gap-4">
          <div v-for="voucher in activeVouchers" :key="voucher.id" class="border border-emerald-200 rounded-xl p-5 bg-emerald-50">
            <p class="text-sm uppercase font-semibold text-emerald-600 tracking-wide mb-1">{{ voucher.reward_type }}</p>
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ voucher.reward_name }}</h3>
            <p class="text-sm text-gray-600 mb-3" v-if="voucher.reward_value">Value: ₱{{ Number(voucher.reward_value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</p>
            <div class="flex items-center justify-between bg-white rounded-lg px-3 py-2 shadow-sm">
              <span class="font-mono text-lg tracking-wide text-emerald-700">{{ voucher.voucher_code }}</span>
              <button @click="copyVoucherCode(voucher.voucher_code)" class="text-sm font-semibold text-emerald-600 hover:text-emerald-700">
                {{ copiedCode === voucher.voucher_code ? 'Copied!' : 'Copy' }}
              </button>
            </div>
            <p class="text-xs text-gray-500 mt-3" v-if="voucher.expires_at">Expires on {{ new Date(voucher.expires_at).toLocaleDateString() }}</p>
          </div>
        </div>
      </div>

      <!-- Used vouchers -->
      <div v-if="usedVouchers.length" class="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <div class="flex items-center gap-3 mb-6">
          <Check :size="24" class="text-gray-500" />
          <h2 class="text-xl font-semibold text-gray-700">Recently Used Vouchers</h2>
        </div>
        <div class="space-y-3">
          <div v-for="voucher in usedVouchers" :key="`used-${voucher.id}`" class="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3 bg-gray-50">
            <div>
              <p class="font-semibold text-gray-700">{{ voucher.reward_name }}</p>
              <p class="text-xs text-gray-500">Code: {{ voucher.voucher_code }} • Used on {{ voucher.used_at ? new Date(voucher.used_at).toLocaleDateString() : '—' }}</p>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase">Redeemed</span>
          </div>
        </div>
      </div>

      <!-- Available Rewards -->
      <div>
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-3">
            <Gift :size="28" class="text-purple-600" />
            <h2 class="text-2xl font-bold text-gray-800">Redeem Rewards</h2>
          </div>
          <div class="px-4 py-2 bg-purple-100 rounded-lg">
            <p class="text-sm text-purple-700">
              <span class="font-bold">{{ availablePoints.toLocaleString() }}</span> points available
            </p>
          </div>
        </div>
        
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="(reward, idx) in rewards" :key="reward.id"
               class="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-purple-200 group relative overflow-hidden"
               :style="{ animationDelay: idx * 80 + 'ms' }">
            
            <!-- Background decoration -->
            <div class="absolute top-0 right-0 opacity-5 group-hover:opacity-10 transition-opacity">
              <div class="text-9xl">{{ reward.icon }}</div>
            </div>
            
            <div class="relative z-10">
              <div class="flex items-start justify-between mb-3">
                <div class="text-4xl mb-2">{{ reward.icon }}</div>
                <div v-if="isRedeemed(reward.id)" class="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-semibold flex items-center gap-1">
                  <Check :size="14" />
                  Redeemed
                </div>
                <div v-else-if="availablePoints >= reward.points" class="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-semibold">
                  Available
                </div>
                <div v-else class="px-2 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs font-semibold">
                  Locked
                </div>
              </div>
              
              <h3 class="text-lg font-bold text-gray-800 mb-2">{{ reward.title }}</h3>
              <p class="text-sm text-gray-600 mb-4">{{ reward.description }}</p>
              
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <Star :size="20" class="text-yellow-500" />
                  <span class="text-xl font-bold text-purple-600">{{ reward.points }}</span>
                  <span class="text-sm text-gray-500">points</span>
                </div>
              </div>
              
              <button 
                @click="redeemReward(reward)"
                :disabled="isRedeemed(reward.id) || availablePoints < reward.points"
                class="w-full px-4 py-3 rounded-xl font-semibold transition-all duration-200 transform disabled:opacity-50 disabled:cursor-not-allowed"
                :class="isRedeemed(reward.id) 
                  ? 'bg-green-100 text-green-700 cursor-not-allowed' 
                  : availablePoints >= reward.points 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 hover:scale-105 shadow-lg' 
                    : 'bg-gray-200 text-gray-500'">
                <span v-if="isRedeemed(reward.id)" class="flex items-center justify-center gap-2">
                  <Check :size="18" />
                  Already Redeemed
                </span>
                <span v-else-if="availablePoints >= reward.points">Redeem Now</span>
                <span v-else>Need {{ reward.points - availablePoints }} more points</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Call to action -->
      <div class="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl shadow-xl p-8 text-center text-white relative overflow-hidden">
        <div class="absolute inset-0 bg-black/10"></div>
        <div class="relative z-10">
          <ShoppingBag :size="48" class="mx-auto mb-4 animate-bounce" />
          <h3 class="text-2xl font-bold mb-2">Keep Shopping, Keep Earning!</h3>
          <p class="text-blue-100 mb-6 max-w-2xl mx-auto">
            Every ₱100 you spend = 1 reward point. The more you shop, the more you save!
          </p>
          <button
            @click="goToShop"
            class="px-8 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transform hover:scale-105 transition-all duration-200 shadow-lg inline-flex items-center gap-2"
          >
            <ShoppingBag :size="20" />
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
