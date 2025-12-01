<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Save } from 'lucide-vue-next';
import { customersApi } from '../../services/api';

const router = useRouter();
const route = useRoute();

const isEditMode = ref(false);
const customerId = ref<string | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const formData = ref({
  name: '',
  email: '',
  role: 'Customer',
  status: 'active',
  phone: '',
  street: '',
  barangay: '',
  city: '',
  province: '',
  postal_code: ''
});

onMounted(async () => {
  const id = route.params.id as string;
  if (id && id !== 'new') {
    isEditMode.value = true;
    customerId.value = id;
    await loadCustomer(id);
  }
});

async function loadCustomer(id: string) {
  loading.value = true;
  error.value = null;
  try {
    const customer = await customersApi.getById(id);
    formData.value = {
      name: customer.name || '',
      email: customer.email || '',
      role: (customer as any).role || 'Customer',
      status: (customer as any).status || 'active',
      phone: (customer as any).phone || '',
      street: (customer as any).street || '',
      barangay: (customer as any).barangay || '',
      city: (customer as any).city || '',
      province: (customer as any).province || '',
      postal_code: (customer as any).postal_code || ''
    };
  } catch (e: any) {
    error.value = e?.response?.data?.error || e?.message || 'Failed to load customer';
    console.error('Load customer error:', e);
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  if (!formData.value.name || !formData.value.email) {
    alert('Name and email are required');
    return;
  }

  loading.value = true;
  error.value = null;
  
  try {
    if (isEditMode.value && customerId.value) {
      await customersApi.update(customerId.value, formData.value);
      alert('Customer updated successfully');
    } else {
      await customersApi.create(formData.value);
      alert('Customer created successfully');
    }
    router.push('/admin/customers');
  } catch (e: any) {
    error.value = e?.response?.data?.error || e?.message || 'Failed to save customer';
    alert('Error: ' + error.value);
    console.error('Save customer error:', e);
  } finally {
    loading.value = false;
  }
}

function goBack() {
  router.push('/admin/customers');
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-3">
        <button @click="goBack" class="p-2 hover:bg-gray-100 rounded">
          <ArrowLeft class="w-5 h-5" />
        </button>
        <div>
          <h1 class="text-2xl font-bold">{{ isEditMode ? 'Edit Customer' : 'Add New Customer' }}</h1>
          <p class="text-gray-600">{{ isEditMode ? 'Update customer information' : 'Create a new customer record' }}</p>
        </div>
      </div>
    </div>

    <div v-if="loading && isEditMode" class="bg-white rounded shadow-sm p-8 text-center">
      <div class="text-gray-500">Loading customer data...</div>
    </div>

    <div v-else class="bg-white rounded shadow-sm p-6">
      <form @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Full Name <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              required
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter customer name"
            />
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Email Address <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.email"
              type="email"
              required
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="customer@example.com"
            />
          </div>

          <!-- Phone -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Contact Number
            </label>
            <input
              v-model="formData.phone"
              type="tel"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="09XX XXX XXXX"
            />
          </div>

          <!-- Status -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              v-model="formData.status"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <!-- Role (hidden, always Customer) -->
          <input type="hidden" v-model="formData.role" />
        </div>

        <!-- Address Section -->
        <div class="mt-6 pt-6 border-t">
          <h3 class="text-lg font-semibold mb-4">Address Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Street -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Street Address
              </label>
              <input
                v-model="formData.street"
                type="text"
                class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter street address"
              />
            </div>

            <!-- Barangay -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Barangay
              </label>
              <input
                v-model="formData.barangay"
                type="text"
                class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter barangay"
              />
            </div>

            <!-- City -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                City
              </label>
              <input
                v-model="formData.city"
                type="text"
                class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter city"
              />
            </div>

            <!-- Province -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Province
              </label>
              <input
                v-model="formData.province"
                type="text"
                class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter province"
              />
            </div>

            <!-- Postal Code -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Postal Code
              </label>
              <input
                v-model="formData.postal_code"
                type="text"
                class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter postal code"
              />
            </div>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
          {{ error }}
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center justify-end gap-3 mt-6 pt-6 border-t">
          <button
            type="button"
            @click="goBack"
            class="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50"
            :disabled="loading"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
            :disabled="loading"
          >
            <Save class="w-4 h-4" />
            {{ loading ? 'Saving...' : (isEditMode ? 'Update Customer' : 'Create Customer') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
