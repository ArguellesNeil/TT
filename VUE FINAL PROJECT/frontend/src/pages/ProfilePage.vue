<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-3xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
          <User class="w-10 h-10 text-white" />
        </div>
        <h1 class="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          My Profile
        </h1>
        <p class="text-gray-600 mt-2">Manage your personal information and preferences</p>
      </div>

      <!-- Profile Card -->
      <div class="bg-white rounded-3xl shadow-xl overflow-hidden">
        <div class="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
          <h2 class="text-2xl font-bold text-white">Personal Information</h2>
        </div>

        <form @submit.prevent="saveProfile" class="p-8 space-y-6">
          <!-- Full Name -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Full Name <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <User class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                v-model="profile.full_name"
                type="text"
                required
                placeholder="Enter your full name"
                class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
            </div>
          </div>

          <!-- Email (readonly) -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <div class="relative">
              <Mail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                :value="profile.email"
                type="email"
                readonly
                disabled
                class="w-full pl-12 pr-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl text-gray-600 cursor-not-allowed"
              />
            </div>
            <p class="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>

          <!-- Phone -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Phone Number
            </label>
            <div class="relative">
              <Phone class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                v-model="profile.phone"
                type="tel"
                placeholder="e.g., 09171234567"
                class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
            </div>
          </div>

          <!-- Address with Location Button -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Delivery Address
            </label>
            
            <!-- Street Address -->
            <div class="relative mb-4">
              <MapPin class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                v-model="profile.street"
                type="text"
                placeholder="Street Address *"
                class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
            </div>
            
            <!-- Barangay -->
            <div class="relative mb-4">
              <input
                v-model="profile.barangay"
                type="text"
                placeholder="Barangay *"
                class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
            </div>
            
            <!-- City, Province, Postal Code -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <input
                v-model="profile.city"
                type="text"
                placeholder="City *"
                class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
              <input
                v-model="profile.province"
                type="text"
                placeholder="Province *"
                class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
              <input
                v-model="profile.postal_code"
                type="text"
                placeholder="Postal Code"
                class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
            </div>
            
            <!-- Use Current Location Button -->
            <button
              type="button"
              @click="useCurrentLocation"
              :disabled="loadingLocation"
              class="mt-3 w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MapPin class="w-5 h-5" :class="{ 'animate-pulse': loadingLocation }" />
              {{ loadingLocation ? 'Getting Location...' : 'Use My Current Location' }}
            </button>
            
            <p v-if="profile.latitude && profile.longitude" class="text-xs text-green-600 mt-2">
              📍 Location saved: {{ Number(profile.latitude).toFixed(6) }}, {{ Number(profile.longitude).toFixed(6) }}
            </p>
          </div>

          <!-- Save Button -->
          <div class="pt-4">
            <button
              type="submit"
              :disabled="saving"
              class="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-lg rounded-xl transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {{ saving ? 'Saving...' : '💾 Save Profile' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Info Box -->
      <div class="mt-6 bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
        <div class="flex gap-3">
          <div class="flex-shrink-0">
            <div class="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span class="text-white text-lg">ℹ️</span>
            </div>
          </div>
          <div>
            <h3 class="font-bold text-blue-900 mb-1">Quick Tip!</h3>
            <p class="text-sm text-blue-800">
              Save your address using the "Use My Current Location" button. This address will be automatically 
              filled when you checkout, making your shopping experience faster and easier!
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { User, Mail, Phone, MapPin } from 'lucide-vue-next';
import apiClient from '../config/api';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

const profile = ref({
  full_name: '',
  email: '',
  phone: '',
  address: '',
  street: '',
  barangay: '',
  city: '',
  province: '',
  postal_code: '',
  latitude: null as number | null,
  longitude: null as number | null
});

const saving = ref(false);
const loadingLocation = ref(false);
const initialLoadComplete = ref(false);

// Watch auth.user for changes - this handles both initial load and refresh
watch(() => auth.user, async (newUser) => {
  if (newUser && newUser.id && !initialLoadComplete.value) {
    console.log('🔄 Auth user available, loading profile for user ID:', newUser.id);
    await loadProfile();
    initialLoadComplete.value = true;
  }
}, { immediate: true });

onMounted(async () => {
  console.log('=== PROFILE PAGE MOUNTED ===');
  
  // ALWAYS force fetch latest session from server on page mount/refresh
  // This ensures we have the current user data, not stale cache
  console.log('🔄 Force fetching current user from server...');
  await auth.fetchMe(true);  // Pass true to force refresh
  
  if (!auth.user || !auth.user.id) {
    console.error('❌ No authenticated user');
    (window as any).showToast?.('Please login first', 'error');
    router.push('/login');
  }
  
  console.log('✅ User authenticated:', auth.user?.id);
});

async function loadProfile() {
  try {
    // Check auth store first
    if (!auth.user || !auth.user.id) {
      console.error('No authenticated user found');
      (window as any).showToast?.('Please login first', 'error');
      router.push('/login');
      return;
    }

    console.log('📥 Loading profile for user:', auth.user.id);

    const response = await apiClient.get(`/api/profile/${auth.user.id}`);
    
    console.log('📦 Profile response received:', response.data);

    const profileData = response.data.profile || {};
    const userData = response.data;

    // Update profile with defensive fallbacks
    profile.value.full_name = profileData.full_name || userData.name || '';
    profile.value.email = userData.email || '';
    profile.value.phone = profileData.phone || '';
    profile.value.address = profileData.address || '';
    profile.value.street = profileData.street || '';
    profile.value.barangay = profileData.barangay || '';
    profile.value.city = profileData.city || '';
    profile.value.province = profileData.province || '';
    profile.value.postal_code = profileData.postal_code || '';
    // Convert lat/lng to numbers (MySQL returns them as strings)
    profile.value.latitude = profileData.latitude ? Number(profileData.latitude) : null;
    profile.value.longitude = profileData.longitude ? Number(profileData.longitude) : null;

    console.log('✅ Profile loaded successfully:', {
      full_name: profile.value.full_name,
      street: profile.value.street,
      barangay: profile.value.barangay,
      city: profile.value.city,
      province: profile.value.province,
      phone: profile.value.phone
    });
  } catch (error: any) {
    console.error('❌ Error loading profile:', error);
    console.error('Error response:', error.response);
    
    // Don't redirect on profile load error, just show message
    const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
    (window as any).showToast?.('Failed to load profile: ' + errorMessage, 'error');
  }
}

async function saveProfile() {
  // Validation
  if (!profile.value.full_name || !profile.value.full_name.trim()) {
    (window as any).showToast?.('Please enter your full name', 'error');
    return;
  }

  if (!profile.value.street || !profile.value.street.trim()) {
    (window as any).showToast?.('Please enter your street address', 'error');
    return;
  }

  if (!profile.value.barangay || !profile.value.barangay.trim()) {
    (window as any).showToast?.('Please enter your barangay', 'error');
    return;
  }

  if (!profile.value.city || !profile.value.city.trim()) {
    (window as any).showToast?.('Please enter your city', 'error');
    return;
  }

  if (!profile.value.province || !profile.value.province.trim()) {
    (window as any).showToast?.('Please enter your province', 'error');
    return;
  }

  if (!auth.user || !auth.user.id) {
    (window as any).showToast?.('Please login first', 'error');
    router.push('/login');
    return;
  }

  try {
    saving.value = true;

    console.log('=== SAVING PROFILE ===');
    console.log('User ID:', auth.user.id);
    console.log('Profile data before save:', JSON.stringify(profile.value, null, 2));

    // Build complete address string
    const addressParts = [
      profile.value.street,
      profile.value.barangay,
      profile.value.city,
      profile.value.province,
      profile.value.postal_code
    ].filter(part => part && part.trim()).join(', ');

    const payload = {
      full_name: profile.value.full_name.trim(),
      phone: profile.value.phone ? profile.value.phone.trim() : '',
      address: addressParts,
      street: profile.value.street.trim(),
      barangay: profile.value.barangay.trim(),
      city: profile.value.city.trim(),
      province: profile.value.province.trim(),
      postal_code: profile.value.postal_code ? profile.value.postal_code.trim() : '',
      latitude: profile.value.latitude,
      longitude: profile.value.longitude
    };

    console.log('📤 Sending payload to server:', JSON.stringify(payload, null, 2));

    const response = await apiClient.put(`/api/profile/${auth.user.id}`, payload);

    console.log('✅ Save response from server:', response.data);

    (window as any).showToast?.('Profile saved successfully! ✅', 'success');
    
    // Reload profile to confirm save and update UI with saved data
    console.log('🔄 Reloading profile from database to verify...');
    await loadProfile();
    console.log('✅ Profile reloaded and verified from database');
    
    // CRITICAL DEBUG: Check database directly after save
    setTimeout(async () => {
      try {
        const debugResponse = await apiClient.get(`/api/profile/${auth.user.id}/debug`);
        console.log('🔍 DATABASE CHECK:', debugResponse.data);
        console.log('🔍 FRONTEND STATE:', {
          full_name: profile.value.full_name,
          street: profile.value.street,
          barangay: profile.value.barangay,
          city: profile.value.city,
          province: profile.value.province,
          phone: profile.value.phone
        });
      } catch (e) {
        console.error('Debug check failed:', e);
      }
    }, 1000);
  } catch (error: any) {
    console.error('❌ Error saving profile:', error);
    console.error('Error response:', error.response);
    console.error('Error details:', error.response?.data || error.message);
    
    const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Unknown error occurred';
    (window as any).showToast?.('Failed to save profile: ' + errorMessage, 'error');
  } finally {
    // Always set saving to false, even if there's an error
    console.log('✅ Resetting saving state to false');
    saving.value = false;
  }
}

async function useCurrentLocation() {
  if (!navigator.geolocation) {
    (window as any).showToast?.('Geolocation is not supported by your browser', 'error');
    return;
  }

  try {
    loadingLocation.value = true;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Reverse geocode to get address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await response.json();
          
          profile.value.latitude = latitude;
          profile.value.longitude = longitude;
          profile.value.address = data.display_name || `${latitude}, ${longitude}`;
          
          // Parse address components from OpenStreetMap response
          if (data.address) {
            profile.value.street = data.address.road || data.address.street || data.address.residential || '';
            profile.value.barangay = data.address.suburb || data.address.neighbourhood || data.address.village || data.address.hamlet || '';
            profile.value.city = data.address.city || data.address.town || data.address.municipality || data.address.county || '';
            profile.value.province = data.address.state || data.address.province || data.address.region || '';
            profile.value.postal_code = data.address.postcode || '';
          }
          
          (window as any).showToast?.('Location captured! 📍', 'success');
        } catch (error) {
          console.error('Geocoding error:', error);
          profile.value.latitude = latitude;
          profile.value.longitude = longitude;
          profile.value.address = `Lat: ${latitude.toFixed(6)}, Lon: ${longitude.toFixed(6)}`;
          (window as any).showToast?.('Location captured (coordinates only)', 'success');
        }
        
        loadingLocation.value = false;
      },
      (error) => {
        console.error('Geolocation error:', error);
        (window as any).showToast?.('Failed to get your location. Please enable location services.', 'error');
        loadingLocation.value = false;
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  } catch (error) {
    console.error('Location error:', error);
    (window as any).showToast?.('Error accessing location', 'error');
    loadingLocation.value = false;
  }
}
</script>
