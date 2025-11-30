<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { ShoppingCart, Eye, Plus, Edit, Trash2, X, Package } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth';
import { useAppStore } from '../../stores/app';
import apiClient from '../../config/api';
import { categoriesApi, type Category } from '../../services/api';

const authStore = useAuthStore();
const isAdmin = computed(() => authStore.user?.role === 'admin');

// Dynamic categories
const dynamicCategories = ref<Category[]>([]);
const loadingCategories = ref(false);

const category = ref('all');
const products = ref<any[]>([]);
const searchTerm = ref('');
const stockFilter = ref('all'); // all | in | out | low
const showAddModal = ref(false);
const showEditModal = ref(false);
const showViewModal = ref(false);
const selectedProduct = ref<any>(null);
const isLoading = ref(false);
const errorMessage = ref('');

// New product form
const newProduct = ref({
  name: '',
  category: '',
  price: 0,
  stock: 0,
  supplier: '',
  image: '',
  description: ''
});

const filteredProducts = computed(() => {
  let list = products.value.slice();
  if (category.value !== 'all') list = list.filter(p => p.category === category.value);
  if (searchTerm.value.trim()) {
    const q = searchTerm.value.trim().toLowerCase();
    list = list.filter(p => (p.name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q));
  }
  if (stockFilter.value === 'in') list = list.filter(p => p.stock > 0);
  if (stockFilter.value === 'out') list = list.filter(p => !p.stock || p.stock === 0);
  if (stockFilter.value === 'low') list = list.filter(p => p.stock > 0 && p.stock <= 5);
  return list;
});

const categories = computed(() => {
  const dbCategories = dynamicCategories.value.map(c => c.name);
  const productCategories = Array.from(new Set(products.value.map(p => p.category)));
  const allCategories = [...new Set([...dbCategories, ...productCategories])];
  return ['all', ...allCategories.sort()];
});

const totalProducts = computed(() => products.value.length);
const lowStockCount = computed(() => products.value.filter(p => p.stock > 0 && p.stock <= 5).length);
const outOfStockCount = computed(() => products.value.filter(p => !p.stock || p.stock === 0).length);
const totalValue = computed(() => products.value.reduce((s, p) => s + (Number(p.price || 0) * Number(p.stock || 0)), 0));

// Fetch categories from database
async function fetchCategories() {
  loadingCategories.value = true;
  try {
    dynamicCategories.value = await categoriesApi.getAll();
  } catch (error) {
    console.error('Failed to load categories:', error);
    // Fallback categories
    dynamicCategories.value = [
      { id: 1, name: 'Desktop' },
      { id: 2, name: 'Laptop' },
      { id: 3, name: 'Accessories' },
      { id: 4, name: 'Components' },
      { id: 5, name: 'Peripherals' },
      { id: 6, name: 'Monitors' }
    ] as Category[];
  } finally {
    loadingCategories.value = false;
  }
}

// Fetch products from database
async function fetchProducts() {
  try {
    isLoading.value = true;
    errorMessage.value = '';
    // Use shared apiClient (relative path) so Vite proxy or same-origin applies
    const response = await apiClient.get('/api/products', { timeout: 8000 });
    products.value = response.data || [];
    console.log('Products loaded:', products.value.length);
  } catch (error: any) {
    console.error('Error fetching products:', error);
    if (error.response) {
      errorMessage.value = error.response.data?.error || `Server error (${error.response.status})`;
    } else if (error.request) {
      errorMessage.value = 'No response from server. Is the backend running?';
    } else {
      errorMessage.value = error.message || 'Failed to load products';
    }
  } finally {
    isLoading.value = false;
  }
}

function openAddModal() {
  newProduct.value = {
    name: '',
    category: '',
    price: 0,
    stock: 0,
    supplier: '',
    image: '',
    description: ''
  };
  errorMessage.value = '';
  showAddModal.value = true;
}

function closeAddModal() {
  showAddModal.value = false;
  errorMessage.value = '';
}

async function saveProduct() {
  try {
    isLoading.value = true;
    errorMessage.value = '';
    
    // Generate SKU automatically
    const sku = `${newProduct.value.category.substring(0, 3).toUpperCase()}-${Date.now()}`;
    
    // Send to backend API using shared client
    const response = await apiClient.post('/api/products', {
      name: newProduct.value.name,
      sku: sku,
      category: newProduct.value.category,
      brand: newProduct.value.supplier || 'Generic',
      price: newProduct.value.price,
      stock: newProduct.value.stock,
      description: newProduct.value.description,
      image: newProduct.value.image
    });
    
    console.log('Product added to database:', response.data);
    
    // Refresh products list
    await fetchProducts();
    
    closeAddModal();
    alert('Product added successfully!');
  } catch (error: any) {
    console.error('Error adding product:', error);
    errorMessage.value = error.response?.data?.error || 'Failed to add product';
    alert('Failed to add product: ' + errorMessage.value);
  } finally {
    isLoading.value = false;
  }
}

function editProduct(product: any) {
  selectedProduct.value = { ...product };
  errorMessage.value = '';
  showEditModal.value = true;
}

async function updateProduct() {
  try {
    isLoading.value = true;
    errorMessage.value = '';
    
    console.log('Updating product with data:', selectedProduct.value);
    
    // Ensure SKU exists (required field in database)
    if (!selectedProduct.value.sku) {
      selectedProduct.value.sku = `TTM-${Date.now().toString().slice(-6)}`;
    }
    
    // Send update to backend
    const response = await apiClient.put(`/api/products/${selectedProduct.value.id}`, {
      name: selectedProduct.value.name,
      sku: selectedProduct.value.sku,
      category: selectedProduct.value.category,
      brand: selectedProduct.value.brand || selectedProduct.value.supplier || 'Generic',
      price: Number(selectedProduct.value.price),
      stock: Number(selectedProduct.value.stock),
      description: selectedProduct.value.description || '',
      image: selectedProduct.value.image || ''
    });
    
    console.log('Product updated in database:', response.data);
    
    // Refresh products list
    await fetchProducts();
    
    // Trigger storage event to notify other pages
    localStorage.setItem('product_updated', Date.now().toString());
    
    showEditModal.value = false;
    alert('Product updated successfully! Changes are now visible everywhere.');
  } catch (error: any) {
    console.error('Error updating product:', error);
    console.error('Error details:', error.response?.data);
    const errMsg = error.response?.data?.error || error.message || 'Internal Server Error';
    errorMessage.value = errMsg;
    alert('Failed to update product: ' + errMsg);
  } finally {
    isLoading.value = false;
  }
}

async function deleteProduct(productId: string | number) {
  if (confirm('Are you sure you want to delete this product?')) {
    try {
      isLoading.value = true;
      
      // Send delete to backend
      await apiClient.delete(`/api/products/${productId}`);
      
      console.log('Product deleted from database:', productId);
      
      // Refresh products list
      await fetchProducts();
      
      alert('Product deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product: ' + (error.response?.data?.error || error.message));
    } finally {
      isLoading.value = false;
    }
  }
}

// Listen for product updates from other pages
function handleStorageChange(e: StorageEvent) {
  if (e.key === 'product_updated' || e.key === 'product_created') {
    console.log('Product change detected in Products page, refreshing...');
    fetchProducts();
  }
}

// Load products on component mount
onMounted(() => {
  fetchCategories();
  fetchProducts();
  window.addEventListener('storage', handleStorageChange);
});

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange);
});

function viewProduct(product: any) {
  selectedProduct.value = { ...product };
  showViewModal.value = true;
}

const appStore = useAppStore();
function addToCart(product: any) {
  appStore.addToCart(product);
  (window as any).showToast?.(`${product.name} added to cart`, 'success');
}
</script>

<template>
  <div class="space-y-6">
    <!-- KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-lg shadow-sm p-4">
        <p class="text-sm text-gray-500">Total Products</p>
        <div class="flex items-center justify-between mt-2">
          <h3 class="text-2xl font-bold">{{ totalProducts }}</h3>
          <div class="w-10 h-10 bg-blue-100 text-blue-600 rounded flex items-center justify-center"> <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 7v6c0 5 3.8 9.7 9 12 5.2-2.3 9-7 9-12V7l-9-5z"/></svg></div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm p-4">
        <p class="text-sm text-gray-500">Low Stock Items</p>
        <div class="flex items-center justify-between mt-2">
          <h3 class="text-2xl font-bold text-orange-500">{{ lowStockCount }}</h3>
          <div class="w-10 h-10 bg-orange-100 text-orange-600 rounded flex items-center justify-center">!</div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm p-4">
        <p class="text-sm text-gray-500">Out of Stock</p>
        <div class="flex items-center justify-between mt-2">
          <h3 class="text-2xl font-bold text-red-500">{{ outOfStockCount }}</h3>
          <div class="w-10 h-10 bg-red-100 text-red-600 rounded flex items-center justify-center">0</div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm p-4">
        <p class="text-sm text-gray-500">Total Value</p>
        <div class="flex items-center justify-between mt-2">
          <h3 class="text-2xl font-bold text-green-600">₱{{ totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</h3>
          <div class="w-10 h-10 bg-green-100 text-green-600 rounded flex items-center justify-center">₱</div>
        </div>
      </div>
    </div>

    <!-- Controls: search, category, stock filter, view, add -->
    <div class="flex items-center gap-4 mt-4">
      <div class="flex-1">
        <input v-model="searchTerm" placeholder="Search products..." class="w-full px-4 py-2 border rounded-lg text-sm" />
      </div>
      <div class="flex items-center gap-3">
        <select v-model="category" class="px-3 py-2 border rounded-lg text-sm">
          <option value="all">All Categories</option>
          <option v-for="cat in categories.filter(c => c !== 'all')" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <select v-model="stockFilter" class="px-3 py-2 border rounded-lg text-sm">
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <div class="flex items-center gap-2">
          <button class="px-3 py-2 border rounded-lg text-sm">▦</button>
          <button class="px-3 py-2 border rounded-lg text-sm">☷</button>
        </div>
        <button v-if="isAdmin" @click="openAddModal" :disabled="isLoading" class="px-4 py-2 bg-blue-600 text-white rounded-lg">+ Add Product</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading && products.length === 0" class="flex items-center justify-center py-12">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p class="text-gray-600">Loading products...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="errorMessage && products.length === 0" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
      {{ errorMessage }}
    </div>

    <!-- Products Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      <div
        v-for="product in filteredProducts"
        :key="product.id"
        class="bg-white rounded-lg shadow-sm overflow-hidden group hover:shadow-lg transition-all duration-200"
      >
        <div class="relative">
          <img :src="product.image" :alt="product.name" class="w-full h-40 object-cover" />
          <div class="p-4">
            <p class="text-xs text-gray-400 uppercase tracking-wide">{{ product.category }}</p>
            <h4 class="font-semibold mt-1 line-clamp-2">{{ product.name }}</h4>
            <p class="text-xs text-gray-400 mt-1">SKU: {{ product.sku || product.id }}</p>
            <div class="flex items-center justify-between mt-3">
              <div>
                <div class="text-lg font-bold text-blue-600">₱{{ Number(product.price || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
                <div class="text-sm text-gray-500">Stock: <span class="font-medium">{{ product.stock || 0 }} units</span></div>
              </div>
              <div>
                <span v-if="product.stock > 0" class="text-xs px-2 py-1 rounded bg-blue-50 text-blue-600">In Stock</span>
                <span v-else class="text-xs px-2 py-1 rounded bg-red-50 text-red-600">Out of Stock</span>
              </div>
            </div>

            <div class="flex items-center gap-2 mt-4">
              <button class="flex-1 px-3 py-2 border rounded text-sm hover:bg-gray-50" @click="viewProduct(product)"><Eye class="w-4 h-4 inline-block mr-2"/>View</button>
              <button v-if="isAdmin" class="px-3 py-2 border rounded text-sm hover:bg-gray-50" @click="editProduct(product)"><Edit class="w-4 h-4 inline-block mr-2"/>Edit</button>
              <button v-if="isAdmin" class="px-3 py-2 bg-red-50 text-red-600 rounded text-sm hover:bg-red-100" @click="deleteProduct(product.id)"><Trash2 class="w-4 h-4 inline-block mr-2"/>Delete</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Product Modal -->
    <div v-if="showAddModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-200">
          <h2 class="text-2xl font-bold">Add New Product</h2>
        </div>
        
        <form @submit.prevent="saveProduct" class="p-6 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
              <input 
                v-model="newProduct.name" 
                type="text" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select 
                v-model="newProduct.category" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                :disabled="loadingCategories"
              >
                <option value="">{{ loadingCategories ? 'Loading...' : 'Select category' }}</option>
                <option v-for="cat in dynamicCategories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
              </select>
              <p class="text-xs text-gray-500 mt-1">Add categories in Inventory Management</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Price (₱)</label>
              <input 
                v-model.number="newProduct.price" 
                type="number" 
                step="0.01"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Stock Quantity</label>
              <input 
                v-model.number="newProduct.stock" 
                type="number" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
              <input 
                v-model="newProduct.supplier" 
                type="text" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Supplier name"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
              <input 
                v-model="newProduct.image" 
                type="url" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea 
              v-model="newProduct.description" 
              rows="3"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter product description"
            ></textarea>
          </div>

          <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ errorMessage }}
          </div>

          <div class="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button 
              type="button"
              @click="closeAddModal"
              :disabled="isLoading"
              class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              :disabled="isLoading"
              class="btn gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus class="w-4 h-4" />
              {{ isLoading ? 'Adding...' : 'Add Product' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- View Product Modal -->
    <div v-if="showViewModal && selectedProduct" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h3 class="text-xl font-semibold text-gray-900">Product Details</h3>
          <button 
            @click="showViewModal = false"
            class="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="p-6 space-y-6">
          <!-- Product Image -->
          <div v-if="selectedProduct.image" class="flex justify-center">
            <img 
              :src="selectedProduct.image" 
              :alt="selectedProduct.name"
              class="max-h-64 w-auto object-contain rounded-lg border border-gray-200"
            />
          </div>
          <div v-else class="flex justify-center items-center h-64 bg-gray-100 rounded-lg">
            <Package class="w-16 h-16 text-gray-400" />
          </div>

          <!-- Product Information -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-500 mb-1">Product Name</label>
              <p class="text-base text-gray-900">{{ selectedProduct.name }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-500 mb-1">SKU</label>
              <p class="text-base text-gray-900 font-mono">{{ selectedProduct.sku }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-500 mb-1">Category</label>
              <p class="text-base text-gray-900">{{ selectedProduct.category }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-500 mb-1">Brand/Supplier</label>
              <p class="text-base text-gray-900">{{ selectedProduct.brand || selectedProduct.supplier || 'N/A' }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-500 mb-1">Price</label>
              <p class="text-base text-gray-900 font-semibold">₱{{ parseFloat(selectedProduct.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-500 mb-1">Stock Quantity</label>
              <p class="text-base text-gray-900">
                <span :class="selectedProduct.stock > 10 ? 'text-green-600' : selectedProduct.stock > 0 ? 'text-yellow-600' : 'text-red-600'">
                  {{ selectedProduct.stock }} units
                </span>
              </p>
            </div>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-500 mb-1">Description</label>
            <p class="text-base text-gray-900 whitespace-pre-wrap">{{ selectedProduct.description || 'No description available' }}</p>
          </div>

          <!-- Metadata -->
          <div v-if="selectedProduct.created_at" class="pt-4 border-t border-gray-200 grid grid-cols-2 gap-4 text-sm text-gray-500">
            <div>
              <span class="font-medium">Created:</span> {{ new Date(selectedProduct.created_at).toLocaleDateString() }}
            </div>
            <div v-if="selectedProduct.updated_at">
              <span class="font-medium">Last Updated:</span> {{ new Date(selectedProduct.updated_at).toLocaleDateString() }}
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button 
              @click="showViewModal = false"
              class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            <button 
              @click="showViewModal = false; editProduct(selectedProduct)"
              class="btn gap-2"
            >
              <Edit class="w-4 h-4" />
              Edit Product
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Product Modal -->
    <div v-if="showEditModal && selectedProduct" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-200">
          <h2 class="text-2xl font-bold">Edit Product</h2>
        </div>
        
        <form @submit.prevent="updateProduct" class="p-6 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
              <input 
                v-model="selectedProduct.name" 
                type="text" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select 
                v-model="selectedProduct.category" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                :disabled="loadingCategories"
              >
                <option value="">{{ loadingCategories ? 'Loading...' : 'Select category' }}</option>
                <option v-for="cat in dynamicCategories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Price (₱)</label>
              <input 
                v-model.number="selectedProduct.price" 
                type="number" 
                step="0.01"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Stock Quantity</label>
              <input 
                v-model.number="selectedProduct.stock" 
                type="number" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
              <input 
                v-model="selectedProduct.supplier" 
                type="text" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
              <input 
                v-model="selectedProduct.image" 
                type="url" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea 
              v-model="selectedProduct.description" 
              rows="3"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ errorMessage }}
          </div>

          <div class="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button 
              type="button"
              @click="showEditModal = false"
              :disabled="isLoading"
              class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              :disabled="isLoading"
              class="btn gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Edit class="w-4 h-4" />
              {{ isLoading ? 'Updating...' : 'Update Product' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
