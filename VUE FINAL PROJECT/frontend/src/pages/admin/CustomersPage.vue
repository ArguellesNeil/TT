<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Eye, Edit, Trash2 } from 'lucide-vue-next';
import { customersApi } from '../../services/api';

const router = useRouter();
const customers = ref<any[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const searchTerm = ref('');

async function fetchCustomers() {
  loading.value = true; error.value = null;
  try {
    const data = await customersApi.getAll();
    customers.value = data || [];
  } catch (e: any) {
    error.value = e?.message || 'Failed to load customers';
  } finally { loading.value = false; }
}

function filteredCustomers() {
  const q = (searchTerm.value || '').trim().toLowerCase();
  if (!q) return customers.value;
  return customers.value.filter(c => {
    return (c.name || '').toLowerCase().includes(q)
      || (c.email || '').toLowerCase().includes(q)
      || String(c.id || '').toLowerCase().includes(q);
  });
}

async function deleteCustomer(id: number | string) {
  if (!confirm('Delete this customer?')) return;
  try {
    loading.value = true;
    await customersApi.delete(id);
    await fetchCustomers();
    alert('Customer deleted');
  } catch (e: any) {
    alert('Failed to delete customer: ' + (e?.response?.data?.error || e?.message || ''));
  } finally { loading.value = false; }
}

function goToAddCustomer() { router.push('/admin/customers/new'); }
function viewCustomer(id: number | string) { router.push(`/admin/customers/${id}`); }

onMounted(() => { fetchCustomers(); });
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold">Customers Management</h1>
        <p class="text-gray-600">View and manage customer information</p>
      </div>
      <div>
        <button class="px-4 py-2 bg-blue-600 text-white rounded" @click="goToAddCustomer">+ Add Customer</button>
      </div>
    </div>

    <div class="bg-white rounded shadow-sm">
      <div class="p-4 border-b">
        <input v-model="searchTerm" placeholder="Search customers by name or email..." class="w-full px-4 py-2 border rounded" />
      </div>

      <table class="w-full table-auto border-collapse">
        <thead>
          <tr class="text-left text-sm text-gray-600 bg-gray-50">
            <th class="p-4">ID</th>
            <th class="p-4">Customer</th>
            <th class="p-4">Email</th>
            <th class="p-4">Contact Number</th>
            <th class="p-4">Address</th>
            <th class="p-4">Total Orders</th>
            <th class="p-4">Total Spent</th>
            <th class="p-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredCustomers()" :key="c.id" class="border-t">
            <td class="p-4 text-sm text-gray-600">{{ c.code || ('C' + (c.id || '')) }}</td>
            <td class="p-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">{{ (c.name || 'U').charAt(0) }}</div>
                <div>
                  <div class="font-medium">{{ c.name }}</div>
                  <div class="text-xs text-gray-500">Member since {{ c.created_at ? new Date(c.created_at).toLocaleString(undefined, { month: 'short', year: 'numeric' }) : '—' }}</div>
                </div>
              </div>
            </td>
            <td class="p-4 text-sm text-gray-600">{{ c.email }}</td>
            <td class="p-4 text-sm text-gray-600">{{ c.phone || 'N/A' }}</td>
            <td class="p-4 text-sm text-gray-600">
              <div v-if="c.street || c.barangay || c.city || c.province">
                {{ [c.street, c.barangay, c.city, c.province].filter(Boolean).join(', ') }}
              </div>
              <div v-else class="text-gray-400 italic">No address</div>
            </td>
            <td class="p-4 text-sm text-center">{{ c.total_orders ?? 0 }}</td>
            <td class="p-4 text-sm text-center text-green-600">₱{{ Number(c.total_spent ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</td>
            <td class="p-4 text-sm">
              <button class="px-3 py-1 bg-blue-50 text-blue-600 rounded mr-2" @click="viewCustomer(c.id)"><Eye class="w-4 h-4 inline-block mr-1"/>View</button>
              <button class="px-3 py-1 bg-yellow-50 text-yellow-600 rounded mr-2" @click="() => router.push(`/admin/customers/edit/${c.id}`)"><Edit class="w-4 h-4 inline-block mr-1"/>Edit</button>
              <button class="px-3 py-1 bg-red-50 text-red-600 rounded" @click="deleteCustomer(c.id)"><Trash2 class="w-4 h-4 inline-block mr-1"/>Delete</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="loading" class="p-4 text-sm text-gray-600">Loading customers...</div>
      <div v-if="error" class="p-4 text-sm text-red-600">{{ error }}</div>
      <div v-if="!loading && !customers.length" class="p-6 text-sm text-gray-500">No customers found.</div>
    </div>
  </div>
</template>
