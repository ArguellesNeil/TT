<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { authApi } from '../../services/api';
import { API_BASE_URL } from '../../config/api';
import { ShoppingBag, Shield, CreditCard, Eye, EyeOff, Loader2 } from 'lucide-vue-next';

const router = useRouter();
const authStore = useAuthStore();

const selectedRole = ref<'customer' | 'cashier' | 'admin'>('customer');
const isRegister = ref(false);
const name = ref('');
const confirmPassword = ref('');
const registerRole = ref<'customer' | 'cashier' | 'admin'>('customer');
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');

// Email verification states
const showVerificationModal = ref(false);
const verificationCode = ref('');
const isVerifying = ref(false);
const isSendingCode = ref(false);
const verificationTimer = ref(600); // 10 minutes in seconds
const timerInterval = ref<number | null>(null);
const successMessage = ref('');

const roleConfig = computed(() => {
  const configs = {
    customer: {
      icon: ShoppingBag,
      color: 'purple',
      bgColor: 'bg-purple-600',
      bgLight: 'bg-purple-100',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-600',
      hoverColor: 'hover:bg-purple-700',
      title: 'Customer Login',
      description: 'Shop for the latest tech products',
      demoEmail: 'customer@email.com',
      demoPassword: 'customer123'
    },
    cashier: {
      icon: CreditCard,
      color: 'green',
      bgColor: 'bg-green-600',
      bgLight: 'bg-green-100',
      textColor: 'text-green-600',
      borderColor: 'border-green-600',
      hoverColor: 'hover:bg-green-700',
      title: 'Cashier Login',
      description: 'Access POS system and process orders',
      demoEmail: 'cashier@techtrack.com',
      demoPassword: 'cashier123'
    },
    admin: {
      icon: Shield,
      color: 'blue',
      bgColor: 'bg-blue-600',
      bgLight: 'bg-blue-100',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-600',
      hoverColor: 'hover:bg-blue-700',
      title: 'Admin Login',
      description: 'Manage your entire store',
      demoEmail: 'admin@techtrack.com',
      demoPassword: 'admin123'
    }
  };
  return configs[selectedRole.value];
});



// Register demo filler (does not auto-submit)
const fillRegisterDemo = () => {
  name.value = 'Demo User';
  email.value = 'demo+' + Date.now() + '@example.com';
  registerRole.value = 'customer';
  password.value = 'secret123';
  confirmPassword.value = 'secret123';
  errorMessage.value = '';
};

const handleLogin = async () => {
  errorMessage.value = '';

  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter both email and password';
    return;
  }

  isLoading.value = true;

  try {
    const user = await authStore.login(email.value, password.value, selectedRole.value);
    // Redirect based on role returned from server
    setTimeout(() => {
      if (user.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (user.role === 'cashier') {
        router.push('/admin/pos');
      } else {
        router.push('/');
      }
    }, 200);
  } catch (err: any) {
    errorMessage.value = authStore.error || (err?.response?.data?.message) || 'Invalid email or password';
  } finally {
    isLoading.value = false;
  }
};

// Start verification timer
const startTimer = () => {
  verificationTimer.value = 600; // Reset to 10 minutes
  if (timerInterval.value) clearInterval(timerInterval.value);
  
  timerInterval.value = window.setInterval(() => {
    verificationTimer.value--;
    if (verificationTimer.value <= 0) {
      if (timerInterval.value) clearInterval(timerInterval.value);
      errorMessage.value = 'Verification code expired. Please request a new one.';
      showVerificationModal.value = false;
    }
  }, 1000);
};

// Format timer display
const formatTimer = () => {
  const minutes = Math.floor(verificationTimer.value / 60);
  const seconds = verificationTimer.value % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

// Send verification code
const sendVerificationCode = async () => {
  isSendingCode.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  
  try {
    console.log('📧 Sending verification code to:', email.value);
    const response = await authApi.sendVerificationCode(email.value, name.value);
    console.log('✅ Code sent successfully:', response);
    
    // Show success message and modal
    successMessage.value = '✅ Verification code sent! Check your email.';
    console.log('🔓 Opening verification modal...');
    showVerificationModal.value = true;
    console.log('📱 Modal state:', showVerificationModal.value);
    
    // Start the countdown timer
    startTimer();
    console.log('⏱️ Timer started');
  } catch (err: any) {
    console.error('❌ Error sending verification code:', err);
    console.error('Error response:', err?.response);
    
    const errorMsg = err?.response?.data?.message || err?.message || 'Failed to send verification code. Please try again.';
    errorMessage.value = errorMsg;
    
    // Don't show modal if sending failed
    showVerificationModal.value = false;
  } finally {
    isSendingCode.value = false;
  }
};

// Verify code and complete registration
const verifyAndRegister = async () => {
  if (!verificationCode.value || verificationCode.value.length !== 6) {
    errorMessage.value = 'Please enter a valid 6-digit code';
    successMessage.value = '';
    return;
  }

  isVerifying.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    // Verify the code
    await authApi.verifyCode(email.value, verificationCode.value);

    // Stop timer
    if (timerInterval.value) clearInterval(timerInterval.value);

    // Now complete the registration
    const user = await authApi.register({
      name: name.value,
      email: email.value,
      role: registerRole.value,
      password: password.value,
      confirmPassword: confirmPassword.value
    });

    // Close modal
    showVerificationModal.value = false;

    // Auto-login
    await authStore.login(email.value, password.value);

    // Redirect after registration
    if (user.role === 'admin') router.push('/admin/dashboard');
    else if (user.role === 'cashier') router.push('/admin/pos');
    else router.push('/');
  } catch (err: any) {
    console.error('Verification error:', err);
    errorMessage.value = err?.response?.data?.message || 'Verification failed';
  } finally {
    isVerifying.value = false;
  }
};

// Resend verification code
const resendCode = async () => {
  verificationCode.value = '';
  errorMessage.value = '';
  successMessage.value = '';
  await sendVerificationCode();
};

// Close verification modal
const closeVerificationModal = () => {
  showVerificationModal.value = false;
  if (timerInterval.value !== null) {
    clearInterval(timerInterval.value);
    timerInterval.value = null;
  }
};

const handleRegister = async () => {
  errorMessage.value = '';
  successMessage.value = '';

  console.log('🚀 Starting registration process...');
  console.log('Name:', name.value);
  console.log('Email:', email.value);
  console.log('Role:', registerRole.value);

  if (!name.value || !email.value || !registerRole.value || !password.value || !confirmPassword.value) {
    errorMessage.value = 'Please fill in all registration fields';
    return;
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match';
    return;
  }

  isLoading.value = true;
  try {
    console.log('📨 Calling sendVerificationCode...');
    // Send verification code before registration
    await sendVerificationCode();
    console.log('✅ Verification code sent, modal should be visible now');
  } catch (err: any) {
    console.error('❌ Register error', err);
    if (err?.response) {
      errorMessage.value = err.response.data?.message || `Server error ${err.response.status}`;
    } else if (err?.request) {
      errorMessage.value = 'No response from server. Check backend is running.';
    } else {
      errorMessage.value = err?.message || 'Registration failed';
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Left Side - Branding -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 p-12 flex-col justify-between text-white">
      <div>
        <h1 class="text-4xl font-bold mb-4">TechTrack</h1>
        <p class="text-xl opacity-90">Your Ultimate Tech Store Management System</p>
      </div>
      
      <div class="space-y-6">
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
            <ShoppingBag :size="24" />
          </div>
          <div>
            <h3 class="font-semibold text-lg">For Customers</h3>
            <p class="opacity-90">Browse and shop the latest tech products</p>
          </div>
        </div>
        
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
            <CreditCard :size="24" />
          </div>
          <div>
            <h3 class="font-semibold text-lg">For Cashiers</h3>
            <p class="opacity-90">Process sales quickly with our POS system</p>
          </div>
        </div>
        
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
            <Shield :size="24" />
          </div>
          <div>
            <h3 class="font-semibold text-lg">For Admins</h3>
            <p class="opacity-90">Complete control over inventory and analytics</p>
          </div>
        </div>
      </div>
      
      <div class="text-sm opacity-75">
        © 2025 TechTrack. All rights reserved.
      </div>
    </div>

    <!-- Right Side - Login Form -->
    <div class="flex-1 flex items-center justify-center p-8 bg-gray-50">
      <div class="w-full max-w-md">
        <div class="text-center mb-8 lg:hidden">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">TechTrack</h1>
          <p class="text-gray-600">Sign in to continue</p>
        </div>

        <!-- Mode Toggle -->
        <div class="flex gap-2 mb-4">
          <button
            @click="isRegister = false; errorMessage = '';"
            class="flex-1 py-2 px-4 rounded-lg font-medium transition-all"
            :class="!isRegister ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'"
          >
            Sign In
          </button>
          <button
            @click="isRegister = true; errorMessage = '';"
            class="flex-1 py-2 px-4 rounded-lg font-medium transition-all"
            :class="isRegister ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'"
          >
            Register
          </button>
        </div>

        <!-- Role Tabs (demo) shown only on Sign In -->
        <div v-if="!isRegister" class="flex gap-2 mb-6">
          <button
            v-for="role in ['customer', 'cashier', 'admin']"
            :key="role"
            @click="selectedRole = role as any; errorMessage = ''"
            class="flex-1 py-3 px-4 rounded-lg font-medium transition-all capitalize"
            :class="selectedRole === role 
              ? `${roleConfig.bgColor} text-white shadow-lg` 
              : 'bg-white text-gray-600 hover:bg-gray-100'"
          >
            {{ role }}
          </button>
        </div>

        <!-- Login Card -->
        <div class="bg-white rounded-xl shadow-xl p-8">
          <!-- Role Icon & Title (Only show on Login) -->
          <div v-if="!isRegister" class="text-center mb-6">
            <div :class="`w-16 h-16 mx-auto rounded-full ${roleConfig.bgLight} flex items-center justify-center mb-4`">
              <component :is="roleConfig.icon" :size="32" :class="roleConfig.textColor" />
            </div>
            <h2 class="text-2xl font-bold text-gray-900 mb-2">{{ roleConfig.title }}</h2>
            <p class="text-gray-600 text-sm">{{ roleConfig.description }}</p>
          </div>



          <div v-if="isRegister" class="mb-6">
            <div class="text-center">
              <h3 class="text-lg font-bold text-gray-900">REGISTER AN ACCOUNT</h3>
              <p class="text-sm text-gray-600 mt-1">Create your TechTrack account to get started</p>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {{ errorMessage }}
          </div>

          <!-- Login Form -->
          <form v-if="!isRegister" @submit.prevent="handleLogin" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                v-model="email"
                type="email"
                placeholder="Enter your email"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-offset-0 focus:border-transparent transition-all"
                :class="`focus:ring-${roleConfig.color}-500`"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div class="relative">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Enter your password"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-offset-0 focus:border-transparent transition-all"
                  :class="`focus:ring-${roleConfig.color}-500`"
                  required
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  <Eye v-if="!showPassword" :size="20" />
                  <EyeOff v-else :size="20" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              :disabled="isLoading"
              :class="`w-full py-3 px-4 rounded-lg font-medium text-white transition-all ${roleConfig.bgColor} ${roleConfig.hoverColor} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`"
            >
              <Loader2 v-if="isLoading" :size="20" class="animate-spin" />
              {{ isLoading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <!-- Register Form -->
          <form v-else @submit.prevent="handleRegister" class="space-y-5">
            <!-- Step Indicator -->
            <div class="flex items-center justify-center gap-2 mb-2">
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-semibold">1</div>
                <span class="text-xs font-medium text-gray-600">Info</span>
              </div>
              <div class="w-8 h-px bg-gray-300"></div>
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-semibold">2</div>
                <span class="text-xs font-medium text-gray-600">Role</span>
              </div>
              <div class="w-8 h-px bg-gray-300"></div>
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-semibold">3</div>
                <span class="text-xs font-medium text-gray-600">Security</span>
              </div>
            </div>

            <!-- Personal Information -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  <span class="flex items-center gap-2">
                    Full Name
                    <span class="text-red-500">*</span>
                  </span>
                </label>
                <input 
                  v-model="name" 
                  type="text" 
                  placeholder="Enter your full name" 
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all placeholder-gray-400"
                  required 
                />
              </div>

              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  <span class="flex items-center gap-2">
                    Email Address
                    <span class="text-red-500">*</span>
                  </span>
                </label>
                <input 
                  v-model="email" 
                  type="email" 
                  placeholder="your.email@example.com" 
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all placeholder-gray-400"
                  required 
                />
                <p class="text-xs text-gray-500 mt-1">We'll send a confirmation to this email</p>
              </div>
            </div>

            <!-- Role Selection with Cards -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-3">
                <span class="flex items-center gap-2">
                  Choose Your Role
                  <span class="text-red-500">*</span>
                </span>
              </label>
              <div class="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  @click="registerRole = 'customer'"
                  class="relative p-4 border-2 rounded-xl transition-all hover:shadow-md"
                  :class="registerRole === 'customer' 
                    ? 'border-purple-600 bg-purple-50 shadow-md' 
                    : 'border-gray-300 bg-white hover:border-purple-300'"
                >
                  <div class="flex flex-col items-center gap-2">
                    <ShoppingBag :size="24" :class="registerRole === 'customer' ? 'text-purple-600' : 'text-gray-600'" />
                    <span class="text-sm font-medium" :class="registerRole === 'customer' ? 'text-purple-900' : 'text-gray-700'">Customer</span>
                  </div>
                  <div v-if="registerRole === 'customer'" class="absolute -top-2 -right-2 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                </button>

                <button
                  type="button"
                  @click="registerRole = 'cashier'"
                  class="relative p-4 border-2 rounded-xl transition-all hover:shadow-md"
                  :class="registerRole === 'cashier' 
                    ? 'border-green-600 bg-green-50 shadow-md' 
                    : 'border-gray-300 bg-white hover:border-green-300'"
                >
                  <div class="flex flex-col items-center gap-2">
                    <CreditCard :size="24" :class="registerRole === 'cashier' ? 'text-green-600' : 'text-gray-600'" />
                    <span class="text-sm font-medium" :class="registerRole === 'cashier' ? 'text-green-900' : 'text-gray-700'">Cashier</span>
                  </div>
                  <div v-if="registerRole === 'cashier'" class="absolute -top-2 -right-2 w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                </button>

                <button
                  type="button"
                  @click="registerRole = 'admin'"
                  class="relative p-4 border-2 rounded-xl transition-all hover:shadow-md"
                  :class="registerRole === 'admin' 
                    ? 'border-blue-600 bg-blue-50 shadow-md' 
                    : 'border-gray-300 bg-white hover:border-blue-300'"
                >
                  <div class="flex flex-col items-center gap-2">
                    <Shield :size="24" :class="registerRole === 'admin' ? 'text-blue-600' : 'text-gray-600'" />
                    <span class="text-sm font-medium" :class="registerRole === 'admin' ? 'text-blue-900' : 'text-gray-700'">Admin</span>
                  </div>
                  <div v-if="registerRole === 'admin'" class="absolute -top-2 -right-2 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                </button>
              </div>
              <p class="text-xs text-gray-500 mt-2 text-center">
                {{ registerRole === 'customer' ? '🛍️ Shop products and manage orders' : 
                   registerRole === 'cashier' ? '💳 Process sales via POS system' : 
                   '⚙️ Full system administration access' }}
              </p>
            </div>

            <!-- Password Fields -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  <span class="flex items-center gap-2">
                    Password
                    <span class="text-red-500">*</span>
                  </span>
                </label>
                <div class="relative">
                  <input 
                    v-model="password" 
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Create a strong password" 
                    class="w-full px-4 py-3 pr-10 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all placeholder-gray-400"
                    required 
                  />
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <Eye v-if="!showPassword" :size="20" />
                    <EyeOff v-else :size="20" />
                  </button>
                </div>
                <div class="flex items-center gap-2 mt-2">
                  <div class="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      class="h-full transition-all duration-300"
                      :class="password.length === 0 ? 'w-0' : 
                              password.length < 6 ? 'w-1/3 bg-red-500' : 
                              password.length < 10 ? 'w-2/3 bg-yellow-500' : 
                              'w-full bg-green-500'"
                    ></div>
                  </div>
                  <span class="text-xs font-medium" :class="password.length === 0 ? 'text-gray-400' : 
                                                            password.length < 6 ? 'text-red-600' : 
                                                            password.length < 10 ? 'text-yellow-600' : 
                                                            'text-green-600'">
                    {{ password.length === 0 ? 'Weak' : 
                       password.length < 6 ? 'Weak' : 
                       password.length < 10 ? 'Medium' : 
                       'Strong' }}
                  </span>
                </div>
              </div>

              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  <span class="flex items-center gap-2">
                    Confirm Password
                    <span class="text-red-500">*</span>
                  </span>
                </label>
                <div class="relative">
                  <input 
                    v-model="confirmPassword" 
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Re-enter your password" 
                    class="w-full px-4 py-3 border-2 rounded-lg transition-all placeholder-gray-400"
                    :class="confirmPassword && password !== confirmPassword 
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500'"
                    required 
                  />
                  <div v-if="confirmPassword && password === confirmPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-green-600">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                </div>
                <p v-if="confirmPassword && password !== confirmPassword" class="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                  </svg>
                  Passwords do not match
                </p>
                <p v-else-if="confirmPassword && password === confirmPassword" class="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                  Passwords match
                </p>
              </div>
            </div>

            <!-- Terms & Conditions -->
            <div class="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p class="text-xs text-gray-600 text-center">
                By creating an account, you agree to our 
                <a href="#" class="text-purple-600 hover:underline font-medium">Terms of Service</a> and 
                <a href="#" class="text-purple-600 hover:underline font-medium">Privacy Policy</a>
              </p>
            </div>

            <!-- Submit Button -->
            <button 
              type="submit" 
              :disabled="isLoading || !!(confirmPassword && password !== confirmPassword)" 
              class="w-full py-3.5 px-4 rounded-lg font-semibold text-white transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              :class="registerRole === 'customer' ? 'bg-purple-600 hover:bg-purple-700 hover:shadow-xl' :
                      registerRole === 'cashier' ? 'bg-green-600 hover:bg-green-700 hover:shadow-xl' :
                      'bg-blue-600 hover:bg-blue-700 hover:shadow-xl'"
            >
              <Loader2 v-if="isLoading" :size="20" class="animate-spin" />
              <span v-else>{{ '🚀 Create ' + registerRole.charAt(0).toUpperCase() + registerRole.slice(1) + ' Account' }}</span>
            </button>

            <!-- Social Proof -->
            <div class="text-center pt-2">
              <p class="text-xs text-gray-500">
                🎉 Join <span class="font-semibold text-gray-700">10,000+</span> users already on TechTrack
              </p>
            </div>
          </form>

          <!-- Additional Info -->
          <div class="mt-6 text-center text-sm text-gray-600">
            <p>By signing in, you agree to our Terms and Privacy Policy</p>
          </div>
        </div>

        <!-- Help Text -->
        <div class="mt-6 text-center text-sm text-gray-600">
          Need help? Contact support at <a href="mailto:support@techtrack.com" class="text-blue-600 hover:underline">support@techtrack.com</a>
        </div>
      </div>
    </div>

    <!-- Email Verification Modal -->
    <div v-if="showVerificationModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative animate-fade-in">
        <!-- Close button -->
        <button 
          @click="closeVerificationModal"
          class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        <!-- Icon -->
        <div class="flex justify-center mb-6">
          <div class="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex items-center justify-center">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
            </svg>
          </div>
        </div>

        <!-- Title -->
        <h2 class="text-2xl font-bold text-gray-900 text-center mb-2">Verify Your Email</h2>
        <p class="text-gray-600 text-center mb-6">
          We've sent a 6-digit verification code to<br>
          <span class="font-semibold text-gray-900">{{ email }}</span>
        </p>

        <!-- Timer -->
        <div class="flex items-center justify-center gap-2 mb-6">
          <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span class="text-sm font-medium text-gray-700">Code expires in: <span class="text-purple-600 font-bold">{{ formatTimer() }}</span></span>
        </div>

        <!-- Success message -->
        <div v-if="successMessage" class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2">
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          {{ successMessage }}
        </div>

        <!-- Error message -->
        <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2">
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          {{ errorMessage }}
        </div>

        <!-- Verification code input -->
        <div class="mb-6">
          <label class="block text-sm font-semibold text-gray-700 mb-3 text-center">Enter Verification Code</label>
          <input 
            v-model="verificationCode"
            type="text"
            maxlength="6"
            placeholder="000000"
            class="w-full px-6 py-4 text-center text-2xl font-bold tracking-widest border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            @input="verificationCode = verificationCode.replace(/\D/g, '')"
            @keyup.enter="verifyAndRegister"
          />
          <p class="text-xs text-gray-500 text-center mt-2">Enter the 6-digit code from your email</p>
        </div>

        <!-- Verify button -->
        <button
          @click="verifyAndRegister"
          :disabled="isVerifying || verificationCode.length !== 6"
          class="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Loader2 v-if="isVerifying" :size="20" class="animate-spin" />
          <span>{{ isVerifying ? 'Verifying...' : 'Verify & Create Account' }}</span>
        </button>

        <!-- Resend code -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
          <button
            @click="resendCode"
            :disabled="isSendingCode"
            class="text-purple-600 hover:text-purple-700 font-semibold text-sm hover:underline disabled:opacity-50"
          >
            {{ isSendingCode ? 'Sending...' : 'Resend Code' }}
          </button>
        </div>

        <!-- Help text -->
        <div class="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-100">
          <p class="text-xs text-gray-600 text-center">
            <strong class="text-gray-900">📧 Check your email:</strong> The code might be in your spam/junk folder
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Custom focus ring colors for different roles */
input:focus {
  outline: none;
}

/* Modal animation */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}
</style>
