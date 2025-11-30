<script setup lang="ts">
import { ref, computed } from 'vue';
import { locationApi } from '../services/api';
import apiClient from '../config/api';

const open = ref(false);
const address = ref('');
const lat = ref('');
const lng = ref('');
const isLoadingLocation = ref(false);
const isSaving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

// Computed property for map iframe URL with marker
const mapUrl = computed(() => {
  if (lat.value && lng.value) {
    const latNum = parseFloat(lat.value);
    const lngNum = parseFloat(lng.value);
    // Add marker parameter and center on location
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lngNum-0.01},${latNum-0.01},${lngNum+0.01},${latNum+0.01}&layer=mapnik&marker=${latNum},${lngNum}`;
  }
  // Default Manila area
  return 'https://www.openstreetmap.org/export/embed.html?bbox=120.90,14.35,121.10,14.65&layer=mapnik';
});

function show() { 
  open.value = true;
  errorMessage.value = '';
  successMessage.value = '';
}

function hide() { 
  open.value = false;
  errorMessage.value = '';
  successMessage.value = '';
}

// Get address from coordinates using reverse geocoding
async function getAddressFromCoords(latitude: number, longitude: number) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    );
    const data = await response.json();
    if (data.display_name) {
      return data.display_name;
    }
    return '';
  } catch (error) {
    console.error('Error getting address:', error);
    return '';
  }
}

async function useMyLocation() {
  if (!navigator.geolocation) {
    errorMessage.value = 'Geolocation is not supported by your browser';
    return;
  }

  isLoadingLocation.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const latitude = pos.coords.latitude;
      const longitude = pos.coords.longitude;
      
      lat.value = latitude.toFixed(6);
      lng.value = longitude.toFixed(6);
      
      // Get address from coordinates
      successMessage.value = '📍 Location detected! Getting address...';
      const detectedAddress = await getAddressFromCoords(latitude, longitude);
      
      if (detectedAddress) {
        address.value = detectedAddress;
        successMessage.value = '✅ Location and address detected successfully!';
      } else {
        successMessage.value = '✅ Location detected! Please enter address manually.';
      }
      
      isLoadingLocation.value = false;
    },
    (err) => {
      isLoadingLocation.value = false;
      errorMessage.value = `Error: ${err.message}. Please enable location access.`;
      console.error('Geolocation error:', err);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
}

async function saveLocation() {
  if (!lat.value || !lng.value) {
    errorMessage.value = 'Please provide coordinates or use "Use my current location"';
    return;
  }

  isSaving.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    // Save to user_locations table (existing functionality)
    const data = await locationApi.save({ 
      lat: lat.value, 
      lng: lng.value, 
      address: address.value || 'No address provided'
    });
    
    // Also update user profile with this location
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      try {
        await apiClient.post(`/api/profile/${user.id}/location`, {
          address: address.value || 'No address provided',
          latitude: lat.value,
          longitude: lng.value
        });
        console.log('Location also saved to user profile');
      } catch (profileError) {
        console.error('Failed to update profile location:', profileError);
        // Don't fail the whole operation if profile update fails
      }
    }
    
    if (data && data.success) {
      successMessage.value = '✅ Location saved successfully!';
      setTimeout(() => {
        hide();
      }, 1500);
    } else {
      errorMessage.value = (data && data.message) || 'Failed to save location';
    }
  } catch (error) {
    errorMessage.value = 'Network error. Please try again.';
    console.error('Save location error:', error);
  } finally {
    isSaving.value = false;
  }
}

defineExpose({ show, hide });
</script>
<template>
  <div v-if="open" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div class="bg-white w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
        <div class="flex items-center gap-3">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          <strong class="text-lg text-white">Select your location</strong>
        </div>
        <button @click="hide" class="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Content -->
      <div class="grid md:grid-cols-[1fr_380px] flex-1 overflow-hidden">
        <!-- Map Section -->
        <div class="relative bg-gray-100">
          <iframe 
            class="w-full h-full min-h-[300px] md:min-h-[400px] border-0" 
            :src="mapUrl"
            allowfullscreen
          />
          <div v-if="isLoadingLocation" class="absolute inset-0 bg-white/80 flex items-center justify-center">
            <div class="text-center">
              <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p class="text-blue-600 font-semibold">Detecting your location...</p>
            </div>
          </div>
        </div>

        <!-- Form Section -->
        <div class="p-5 border-t md:border-t-0 md:border-l flex flex-col gap-4 overflow-y-auto">
          <!-- Success Message -->
          <div v-if="successMessage" class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
            <svg class="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span>{{ successMessage }}</span>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
            <svg class="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Info Box -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p class="text-sm text-blue-800">
              <strong>📍 Tip:</strong> Click "Use my current location" to automatically detect where you are!
            </p>
          </div>

          <!-- Address Input -->
          <div>
            <label class="block font-semibold text-sm text-gray-700 mb-2">
              Address
            </label>
            <textarea 
              v-model="address" 
              placeholder="Enter your address or use current location"
              rows="3"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
            />
          </div>

          <!-- Coordinates -->
          <div>
            <label class="block font-semibold text-sm text-gray-700 mb-2">
              Coordinates
            </label>
            <div class="flex gap-2">
              <div class="flex-1">
                <input 
                  v-model="lat" 
                  placeholder="Latitude" 
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                  readonly
                />
              </div>
              <div class="flex-1">
                <input 
                  v-model="lng" 
                  placeholder="Longitude" 
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  readonly
                />
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col gap-2 mt-auto pt-2">
            <button 
              @click="useMyLocation" 
              :disabled="isLoadingLocation"
              class="w-full px-4 py-3 text-sm font-semibold rounded-lg border-2 border-blue-600 text-blue-600 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg v-if="!isLoadingLocation" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <svg v-else class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isLoadingLocation ? 'Detecting...' : 'Use my current location' }}</span>
            </button>

            <button 
              @click="saveLocation" 
              :disabled="isSaving || !lat || !lng"
              class="w-full px-4 py-3 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg v-if="!isSaving" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <svg v-else class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isSaving ? 'Saving...' : 'Save Location' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
