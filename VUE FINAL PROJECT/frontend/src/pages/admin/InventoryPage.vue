<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { Edit, Trash2 } from 'lucide-vue-next';
import { productsApi } from '../../services/api';

const products = ref<any[]>([]);
const searchTerm = ref('');
const loading = ref(false);
const error = ref<string | null>(null);
const router = useRouter();

const filteredProducts = () => {
  const q = (searchTerm.value || '').trim().toLowerCase();
  if (!q) return products.value;
  return products.value.filter(p => {
    return (p.name || '').toLowerCase().includes(q)
      || (p.sku || '').toLowerCase().includes(q)
      || (p.category || '').toLowerCase().includes(q)
      || String(p.id || '').toLowerCase().includes(q);
  });
};

async function fetchProducts() {
  loading.value = true; error.value = null;
  try {
    console.log('Fetching products...');
    products.value = await productsApi.getAll();
    console.log('Products loaded:', products.value.length);
  } catch (e: any) {
    error.value = e?.message || 'Failed to load products';
    console.error('Failed to load products:', e);
  } finally { loading.value = false; }
}

// Listen for product updates from other components
function handleStorageChange(e: StorageEvent) {
  if (e.key === 'product_updated' || e.key === 'product_created') {
    console.log('Product change detected, refreshing...');
    fetchProducts();
  }
}

router.afterEach((to, from) => {
  // Refresh products when returning to inventory page
  if (to.path === '/admin/inventory' && from.path.includes('/admin/inventory/')) {
    console.log('Returned to inventory page, refreshing...');
    fetchProducts();
  }
});

async function saveStock(product: any) {
  try {
    product.saving = true;
    await productsApi.update(product.id, { stock: product.stock });
    product.saving = false;
    product.editing = false;
    alert('Stock updated');
  } catch (e: any) {
    product.saving = false;
    alert('Failed to update stock: ' + (e?.response?.data?.error || e?.message || ''));
  }
}

async function deleteProduct(productId: string | number) {
  if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
  try {
    loading.value = true;
    await productsApi.delete(productId);
    await fetchProducts();
    alert('Product deleted successfully');
  } catch (e: any) {
    alert('Failed to delete product: ' + (e?.response?.data?.error || e?.message || ''));
  } finally { loading.value = false; }
}

function goToAddProduct() { 
  router.push('/admin/inventory/new'); 
}

function editProduct(productId: string | number) {
  router.push(`/admin/inventory/edit/${productId}`);
}

onMounted(() => { 
  fetchProducts();
  window.addEventListener('storage', handleStorageChange);
});

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange);
});
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold">Inventory Management</h1>
        <p class="text-gray-600">Manage your product inventory and stock levels</p>
      </div>
      <div class="flex items-center gap-3">
        <button class="px-4 py-2 bg-blue-600 text-white rounded" @click="goToAddProduct">+ Add Product</button>
      </div>
    </div>

    <div v-if="loading" class="text-sm text-gray-600">Loading products...</div>
    <div v-if="error" class="text-sm text-red-600">{{ error }}</div>

    <div v-if="products.length > 0" class="overflow-auto bg-white rounded shadow-sm">
      <div class="p-4 border-b flex items-center gap-4">
        <input v-model="searchTerm" placeholder="Search by name, ID, or category..." class="flex-1 px-4 py-2 border rounded" />
      </div>
      <table class="w-full table-auto border-collapse">
        <thead>
          <tr class="text-left text-sm text-gray-600 bg-gray-50">
            <th class="p-4">ID</th>
            <th class="p-4">Product Name</th>
            <th class="p-4">Stock</th>
            <th class="p-4">Price</th>
            <th class="p-4">Category</th>
            <th class="p-4">Supplier</th>
            <th class="p-4">Status</th>
            <th class="p-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in filteredProducts()" :key="p.id" class="border-t">
            <td class="p-4 text-sm text-gray-600">{{ p.sku || ('P' + (p.id || '')) }}</td>
            <td class="p-4">
              <div class="flex items-center gap-4">
                <img :src="p.image" alt="" class="w-12 h-12 object-cover rounded-md" />
                <div>
                  <div class="font-medium">{{ p.name }}</div>
                  <div class="text-xs text-gray-500">{{ p.sku || '' }}</div>
                </div>
              </div>
            </td>
            <td class="p-4 text-sm">{{ p.stock || 0 }}</td>
            <td class="p-4 text-sm">₱{{ Number(p.price || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</td>
            <td class="p-4 text-sm text-gray-600">{{ p.category || '' }}</td>
            <td class="p-4 text-sm text-gray-600">{{ p.brand || p.supplier || '' }}</td>
            <td class="p-4 text-sm">
              <span v-if="p.stock > 0" class="px-3 py-1 rounded-full bg-green-50 text-green-600 text-xs">In Stock</span>
              <span v-else class="px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs">Out of Stock</span>
            </td>
            <td class="p-4 text-sm">
              <button class="px-3 py-1 bg-yellow-50 text-yellow-600 rounded mr-2 hover:bg-yellow-100" @click="editProduct(p.id)">
                <Edit class="w-4 h-4 inline-block mr-1"/>Edit
              </button>
              <button class="px-3 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100" @click="deleteProduct(p.id)">
                <Trash2 class="w-4 h-4 inline-block mr-1"/>Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="text-sm text-gray-600">No products available.</div>
  </div>
</template>
