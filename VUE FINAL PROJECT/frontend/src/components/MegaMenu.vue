<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const emit = defineEmits(['close']);

const menu = [
  { id: 'component', label: 'Component', items: ['Chassis Fan','PC Case','CPU Cooling','Power Supply','Graphics Card','Processor AMD/INTEL','Processor Tray','Hard Disk','Memory','Motherboard','Solid State Drive'] },
  { id: 'peripherals', label: 'Peripherals', items: ['Mouse','Keyboard','Monitor','Speakers','Webcam','Headset'] },
  { id: 'accessories', label: 'Accessories', items: ['Cables','Adapters','Bags','Stands'] },
  { id: 'os_softwares', label: 'OS & Softwares', items: ['Windows','Office','Antivirus'] },
  { id: 'laptops', label: 'Laptops And Mobile Devices', items: ['Laptops','Tablets','Phones'] },
  { id: 'desktop', label: 'Desktop', items: ['Mini PC','All-in-One','Tower'] }
];

const active = ref(menu[0]);

function selectCategory(cat:any) {
  active.value = cat;
}

function navigateTo(item:string) {
  // Navigate to shop with category and query for the clicked item
  router.push({ path: '/products', query: { category: active.value.label, q: item } });
  emit('close');
}
</script>

<template>
  <div class="max-w-7xl mx-auto w-full bg-white shadow-xl border rounded p-4">
    <div class="flex">
      <!-- Left sidebar categories -->
      <div class="w-56 pr-4 border-r">
        <ul>
          <li v-for="c in menu" :key="c.id" class="mb-1">
            <button
              @click="selectCategory(c)"
              :class="['w-full text-left px-3 py-2 rounded transition-colors', active.id === c.id ? 'bg-[#3B82F6] text-white' : 'text-gray-700 hover:bg-gray-100']"
            >
              {{ c.label }}
            </button>
          </li>
        </ul>
      </div>

      <!-- Right content grid -->
      <div class="flex-1 pl-4">
        <div class="mb-2 text-sm text-gray-600">Showing: <span class="font-medium">{{ active.label }}</span></div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <button
            v-for="it in active.items"
            :key="it"
            @click="navigateTo(it)"
            class="text-left p-3 bg-white border rounded hover:shadow-md hover:translate-y-[-1px] transition-transform text-sm"
          >
            {{ it }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.translate-y-\[-1px\] { transform: translateY(-1px); }
</style>
