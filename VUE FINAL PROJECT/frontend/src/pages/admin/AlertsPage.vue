<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { AlertTriangle } from 'lucide-vue-next';
import { dashboardApi } from '../../services/api';

const alerts = ref<any[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function loadAlerts() {
  loading.value = true; error.value = null;
  try {
    const data = await dashboardApi.getStats();
    // dashboardApi returns low_stock_alerts and low_stock_count
    alerts.value = (data?.low_stock_alerts || []).map((a: any) => ({
      title: a.title?.replace('Low stock: ', '') || a.message || a.name || 'Item',
      stock: a.stock || Number(a.message?.match(/\d+/)?.[0]) || 0,
      threshold: a.threshold || a.threshold_value || Number(a.message?.match(/\d+/)?.[0]) || 0,
      severity: (a.severity || a.level || (a.stock <= (a.threshold || 0) ? 'high' : 'medium')).toString().toLowerCase()
    }));
  } catch (e: any) { error.value = e?.message || 'Failed to load alerts'; } finally { loading.value = false; }
}

const lowStockCount = computed(() => alerts.value.length);
const criticalCount = computed(() => alerts.value.filter(a => a.severity === 'high').length);
const totalAlerts = computed(() => alerts.value.length);

onMounted(() => { loadAlerts(); });
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold">Alerts & Notifications</h1>
        <p class="text-gray-600">Monitor inventory alerts and configure notifications</p>
      </div>
    </div>

    <!-- KPI row -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="rounded-lg p-6" style="background: linear-gradient(90deg, rgba(254,226,226,0.6), rgba(255,243,244,0.6)); border:1px solid rgba(248,113,113,0.15)">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-red-700">Critical Alerts</p>
            <div class="mt-2 text-2xl font-bold text-red-600">{{ criticalCount }} Items</div>
          </div>
          <div class="w-12 h-12 bg-red-600 text-white rounded flex items-center justify-center">
            <AlertTriangle class="w-5 h-5" />
          </div>
        </div>
      </div>

      <div class="rounded-lg p-6" style="background: linear-gradient(90deg, rgba(254,243,199,0.6), rgba(255,249,231,0.6)); border:1px solid rgba(245,158,11,0.08)">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-yellow-800">Low Stock</p>
            <div class="mt-2 text-2xl font-bold text-yellow-700">{{ lowStockCount }} Items</div>
          </div>
          <div class="w-12 h-12 bg-yellow-500 text-white rounded flex items-center justify-center">📦</div>
        </div>
      </div>

      <div class="rounded-lg p-6" style="background: linear-gradient(90deg, rgba(219,234,254,0.6), rgba(239,246,255,0.6)); border:1px solid rgba(59,130,246,0.08)">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-blue-800">Total Alerts</p>
            <div class="mt-2 text-2xl font-bold text-blue-600">{{ totalAlerts }} Items</div>
          </div>
          <div class="w-12 h-12 bg-blue-600 text-white rounded flex items-center justify-center">🔔</div>
        </div>
      </div>
    </div>

    <!-- Alerts list -->
    <div class="bg-white rounded-lg shadow-sm p-4">
      <h3 class="font-semibold mb-4">Low Stock Alerts</h3>
      <div v-if="loading" class="text-sm text-gray-600">Loading alerts...</div>
      <div v-if="error" class="text-sm text-red-600">{{ error }}</div>
      <div v-if="!loading && alerts.length === 0" class="text-sm text-gray-500 p-6">No alerts.</div>

      <div class="space-y-4">
        <div v-for="(a, idx) in alerts" :key="idx" class="flex items-center justify-between p-4 border rounded-lg" :class="{'border-yellow-100': a.severity==='medium','border-orange-100': a.severity==='high'}">
          <div class="flex items-center gap-4">
            <div class="w-1 h-16" :style="{ background: a.severity === 'high' ? '#fb923c' : '#f59e0b', borderRadius: '4px' }"></div>
            <div class="pl-3">
              <div class="flex items-center gap-2">
                <AlertTriangle class="w-5 h-5 text-orange-500" />
                <div class="font-medium">{{ a.title }}</div>
              </div>
              <div class="text-xs text-gray-500 mt-1">Current stock: {{ a.stock }} | Threshold: {{ a.threshold }}</div>
            </div>
          </div>
          <div>
            <span v-if="a.severity === 'high'" class="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm">High</span>
            <span v-else-if="a.severity === 'medium'" class="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm">Medium</span>
            <span v-else class="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">Info</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
