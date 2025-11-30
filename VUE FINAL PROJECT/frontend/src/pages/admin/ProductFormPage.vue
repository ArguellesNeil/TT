<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Save, Upload, Plus, X } from 'lucide-vue-next';
import { productsApi, categoriesApi, type Category } from '../../services/api';

const router = useRouter();
const route = useRoute();

const isEditMode = ref(false);
const productId = ref<string | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const formData = ref({
  name: '',
  sku: '',
  category: '',
  brand: '',
  description: '',
  price: 0,
  stock: 0,
  image: ''
});

// Dynamic categories from database
const categories = ref<Category[]>([]);
const loadingCategories = ref(false);
const showAddCategory = ref(false);
const newCategoryName = ref('');
const newCategoryDesc = ref('');
const addingCategory = ref(false);

const brands = ['Asus', 'MSI', 'Gigabyte', 'Intel', 'AMD', 'Nvidia', 'Corsair', 'Logitech', 'Razer', 'TechTrack', 'Boss', 'Other'];

async function loadCategories() {
  loadingCategories.value = true;
  try {
    categories.value = await categoriesApi.getAll();
  } catch (e) {
    console.error('Failed to load categories:', e);
    // Fallback categories
    categories.value = [
      { id: 1, name: 'Desktop' },
      { id: 2, name: 'Laptop' },
      { id: 3, name: 'Accessories' },
      { id: 4, name: 'Components' },
      { id: 5, name: 'Peripherals' },
      { id: 6, name: 'Software' }
    ] as Category[];
  } finally {
    loadingCategories.value = false;
  }
}

async function handleAddCategory() {
  if (!newCategoryName.value.trim()) {
    alert('Category name is required');
    return;
  }

  addingCategory.value = true;
  try {
    const result = await categoriesApi.create({
      name: newCategoryName.value.trim(),
      description: newCategoryDesc.value.trim()
    });
    
    // Add the new category to the list
    categories.value.push({
      id: result.id,
      name: result.name,
      description: result.description
    });
    
    // Sort categories alphabetically
    categories.value.sort((a, b) => a.name.localeCompare(b.name));
    
    // Select the newly created category
    formData.value.category = result.name;
    
    // Reset form and close modal
    newCategoryName.value = '';
    newCategoryDesc.value = '';
    showAddCategory.value = false;
    
    (window as any).showToast?.('Category added successfully!', 'success');
  } catch (e: any) {
    const errorMsg = e?.response?.data?.error || e?.message || 'Failed to add category';
    alert(errorMsg);
  } finally {
    addingCategory.value = false;
  }
}

function cancelAddCategory() {
  newCategoryName.value = '';
  newCategoryDesc.value = '';
  showAddCategory.value = false;
}

onMounted(async () => {
  await loadCategories();
  
  const id = route.params.id as string;
  if (id && id !== 'new') {
    isEditMode.value = true;
    productId.value = id;
    await loadProduct(id);
  }
});

async function loadProduct(id: string) {
  loading.value = true;
  error.value = null;
  try {
    const product = await productsApi.getById(id);
    formData.value = {
      name: product.name || '',
      sku: (product as any).sku || '',
      category: product.category || '',
      brand: (product as any).brand || '',
      description: product.description || '',
      price: product.price || 0,
      stock: product.stock || 0,
      image: product.image || ''
    };
  } catch (e: any) {
    error.value = e?.response?.data?.error || e?.message || 'Failed to load product';
    console.error('Load product error:', e);
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  if (!formData.value.name || !formData.value.category) {
    alert('Name and category are required');
    return;
  }

  if (formData.value.price < 0 || formData.value.stock < 0) {
    alert('Price and stock cannot be negative');
    return;
  }

  // Ensure SKU is not empty for edit mode
  if (isEditMode.value && !formData.value.sku) {
    alert('SKU cannot be empty');
    return;
  }

  loading.value = true;
  error.value = null;
  
  try {
    if (isEditMode.value && productId.value) {
      console.log('Updating product:', productId.value, formData.value);
      const response = await productsApi.update(productId.value, formData.value);
      console.log('Update response:', response);
      alert('Product updated successfully! Changes will be visible in all pages.');
      
      // Trigger a storage event to notify other tabs/components
      localStorage.setItem('product_updated', Date.now().toString());
      localStorage.setItem('product_updated_id', productId.value);
    } else {
      // Generate SKU if not provided
      if (!formData.value.sku) {
        formData.value.sku = `TTM-${Date.now().toString().slice(-6)}`;
      }
      console.log('Creating product:', formData.value);
      const response = await productsApi.create(formData.value);
      console.log('Create response:', response);
      alert('Product created successfully! It will appear in all product lists.');
      
      // Trigger a storage event to notify other tabs/components
      localStorage.setItem('product_created', Date.now().toString());
    }
    router.push('/admin/inventory');
  } catch (e: any) {
    error.value = e?.response?.data?.error || e?.message || 'Failed to save product';
    
    // Check for duplicate SKU error
    if (e?.message?.includes('Duplicate') || e?.message?.includes('sku')) {
      alert('Error: SKU already exists. Please use a unique SKU.');
    } else {
      alert('Error: ' + error.value);
    }
    
    console.error('Save product error:', e);
    console.error('Error details:', e?.response?.data);
  } finally {
    loading.value = false;
  }
}

function goBack() {
  router.push('/admin/inventory');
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
          <h1 class="text-2xl font-bold">{{ isEditMode ? 'Edit Product' : 'Add New Product' }}</h1>
          <p class="text-gray-600">{{ isEditMode ? 'Update product information' : 'Create a new product in inventory' }}</p>
        </div>
      </div>
    </div>

    <div v-if="loading && isEditMode" class="bg-white rounded shadow-sm p-8 text-center">
      <div class="text-gray-500">Loading product data...</div>
    </div>

    <div v-else class="bg-white rounded shadow-sm p-6">
      <form @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Product Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Product Name <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              required
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter product name"
            />
          </div>

          <!-- SKU -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              SKU (Stock Keeping Unit)
            </label>
            <input
              v-model="formData.sku"
              type="text"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Auto-generated if empty"
            />
          </div>

          <!-- Category -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Category <span class="text-red-500">*</span>
            </label>
            <div class="flex gap-2">
              <select
                v-model="formData.category"
                required
                class="flex-1 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                :disabled="loadingCategories"
              >
                <option value="">{{ loadingCategories ? 'Loading...' : 'Select category' }}</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
              </select>
              <button
                type="button"
                @click="showAddCategory = true"
                class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
                :disabled="loadingCategories"
                title="Add new category"
              >
                <Plus class="w-4 h-4" />
                <span class="hidden md:inline">Add</span>
              </button>
            </div>
          </div>

          <!-- Brand -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Brand/Supplier
            </label>
            <select
              v-model="formData.brand"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select brand</option>
              <option v-for="brand in brands" :key="brand" :value="brand">{{ brand }}</option>
            </select>
          </div>

          <!-- Price -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Price (₱) <span class="text-red-500">*</span>
            </label>
            <input
              v-model.number="formData.price"
              type="number"
              min="0"
              step="0.01"
              required
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>

          <!-- Stock -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Stock Quantity <span class="text-red-500">*</span>
            </label>
            <input
              v-model.number="formData.stock"
              type="number"
              min="0"
              required
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <!-- Description -->
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              v-model="formData.description"
              rows="4"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter product description"
            ></textarea>
          </div>

          <!-- Image URL -->
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Product Image URL
            </label>
            <input
              v-model="formData.image"
              type="url"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/image.jpg"
            />
            <div v-if="formData.image" class="mt-3">
              <img :src="formData.image" alt="Preview" class="w-32 h-32 object-cover rounded border" />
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
            {{ loading ? 'Saving...' : (isEditMode ? 'Update Product' : 'Create Product') }}
          </button>
        </div>
      </form>
    </div>

    <!-- Add Category Modal -->
    <div
      v-if="showAddCategory"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="cancelAddCategory"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-bold text-gray-900">Add New Category</h3>
          <button
            @click="cancelAddCategory"
            class="p-1 hover:bg-gray-100 rounded"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Category Name <span class="text-red-500">*</span>
            </label>
            <input
              v-model="newCategoryName"
              type="text"
              required
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter category name"
              @keydown.enter.prevent="handleAddCategory"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              v-model="newCategoryDesc"
              rows="3"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter category description"
            ></textarea>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t">
          <button
            type="button"
            @click="cancelAddCategory"
            class="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
            :disabled="addingCategory"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="handleAddCategory"
            class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
            :disabled="addingCategory || !newCategoryName.trim()"
          >
            <Plus class="w-4 h-4" />
            {{ addingCategory ? 'Adding...' : 'Add Category' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
