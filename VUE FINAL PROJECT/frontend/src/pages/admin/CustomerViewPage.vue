<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Edit, Mail, Calendar, ShoppingBag } from 'lucide-vue-next';
import { customersApi } from '../../services/api';

const router = useRouter();
const route = useRoute();

const customer = ref<any>(null);
const loading = ref(false);
const error = ref<string | null>(null);

onMounted(async () => {
  const id = route.params.id as string;
  if (id) {
    await loadCustomer(id);
  }
});

async function loadCustomer(id: string) {
  loading.value = true;
  error.value = null;
  try {
    const data = await customersApi.getById(id);
    customer.value = data;
  } catch (e: any) {
    error.value = e?.response?.data?.error || e?.message || 'Failed to load customer';
    console.error('Load customer error:', e);
  } finally {
    loading.value = false;
  }
}

function goBack() {
  router.push('/admin/customers');
}

function editCustomer() {
  router.push(`/admin/customers/edit/${route.params.id}`);
}

function formatDate(dateString: string) {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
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
          <h1 class="text-2xl font-bold">Customer Details</h1>
          <p class="text-gray-600">View customer information and history</p>
        </div>
      </div>
      <button
        v-if="customer"
        @click="editCustomer"
        class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
      >
        <Edit class="w-4 h-4" />
        Edit Customer
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="bg-white rounded shadow-sm p-8 text-center">
      <div class="text-gray-500">Loading customer data...</div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-white rounded shadow-sm p-8">
      <div class="text-center text-red-600">{{ error }}</div>
      <div class="text-center mt-4">
        <button @click="goBack" class="text-blue-600 hover:underline">
          Return to Customers List
        </button>
      </div>
    </div>

    <!-- Customer Data -->
    <div v-else-if="customer" class="space-y-6">
      <!-- Customer Header Card -->
      <div class="bg-white rounded shadow-sm p-6">
        <div class="flex items-start gap-6">
          <!-- Avatar -->
          <div class="w-24 h-24 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-3xl font-bold flex-shrink-0">
            {{ (customer.name || 'U').charAt(0).toUpperCase() }}
          </div>

          <!-- Main Info -->
          <div class="flex-1">
            <h2 class="text-2xl font-bold mb-1">{{ customer.name || 'N/A' }}</h2>
            <div class="text-gray-500 mb-4">Customer ID: {{ customer.code || ('C' + customer.id) }}</div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="flex items-center gap-2 text-gray-700">
                <Mail class="w-4 h-4 text-gray-400" />
                <span>{{ customer.email || 'No email' }}</span>
              </div>
              
              <div class="flex items-center gap-2 text-gray-700">
                <span class="px-2 py-1 rounded text-sm" :class="customer.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'">
                  {{ customer.status || 'Active' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white rounded shadow-sm p-6">
          <div class="flex items-center gap-3 mb-2">
            <ShoppingBag class="w-5 h-5 text-blue-600" />
            <div class="text-sm text-gray-600">Total Orders</div>
          </div>
          <div class="text-3xl font-bold">{{ customer.total_orders || 0 }}</div>
        </div>

        <div class="bg-white rounded shadow-sm p-6">
          <div class="flex items-center gap-3 mb-2">
            <div class="text-sm text-gray-600">Total Spent</div>
          </div>
          <div class="text-3xl font-bold text-green-600">
            ₱{{ Number(customer.total_spent || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </div>
        </div>

        <div class="bg-white rounded shadow-sm p-6">
          <div class="flex items-center gap-3 mb-2">
            <Calendar class="w-5 h-5 text-purple-600" />
            <div class="text-sm text-gray-600">Member Since</div>
          </div>
          <div class="text-lg font-semibold">
            {{ customer.created_at ? new Date(customer.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A' }}
          </div>
        </div>
      </div>

      <!-- Additional Details -->
      <div class="bg-white rounded shadow-sm p-6">
        <h3 class="text-lg font-semibold mb-4">Additional Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div class="text-sm text-gray-600 mb-1">Created At</div>
            <div class="font-medium">{{ formatDate(customer.created_at) }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Customer ID</div>
            <div class="font-medium">{{ customer.id }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Contact Number</div>
            <div class="font-medium">{{ customer.phone || 'N/A' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Account Status</div>
            <div class="font-medium">
              <span class="px-2 py-1 rounded text-sm" :class="customer.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'">
                {{ customer.status || 'Active' }}
              </span>
            </div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Role</div>
            <div class="font-medium">{{ customer.role || 'Customer' }}</div>
          </div>
        </div>
      </div>

      <!-- Address Information -->
      <div class="bg-white rounded shadow-sm p-6">
        <h3 class="text-lg font-semibold mb-4">Address Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div class="text-sm text-gray-600 mb-1">Street</div>
            <div class="font-medium">{{ customer.street || 'N/A' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Barangay</div>
            <div class="font-medium">{{ customer.barangay || 'N/A' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">City</div>
            <div class="font-medium">{{ customer.city || 'N/A' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Province</div>
            <div class="font-medium">{{ customer.province || 'N/A' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Postal Code</div>
            <div class="font-medium">{{ customer.postal_code || 'N/A' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-600 mb-1">Full Address</div>
            <div class="font-medium">
              {{ [customer.street, customer.barangay, customer.city, customer.province, customer.postal_code].filter(Boolean).join(', ') || 'No address provided' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
