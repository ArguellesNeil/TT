<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { DollarSign, AlertTriangle, Package, ShoppingBag } from 'lucide-vue-next';
import VueApexCharts from 'vue3-apexcharts';
import { dashboardApi } from '../../services/api';
import type { ApexOptions } from 'apexcharts';

interface StatCard { title: string; value: string; change: string; icon: any; color: string; }

// Custom Peso Icon Component
const PesoIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8h-6a4 4 0 1 0 0 8h6"/><path d="M8 12h8"/><path d="M8 16h8"/><path d="M12 18V6"/></svg>`
};

const stats = ref<StatCard[]>([
  { title: 'Total Sales', value: '₱0', change: '+12.5%', icon: PesoIcon, color: 'bg-blue-500' },
  { title: 'Low Stock Items', value: '0', change: '', icon: AlertTriangle, color: 'bg-orange-500' },
  { title: 'Total Products', value: '0', change: '+3 this week', icon: Package, color: 'bg-purple-500' },
  { title: 'Orders Today', value: '0', change: '+8.2%', icon: ShoppingBag, color: 'bg-green-500' }
]);

const recentOrders = ref<any[]>([]);
const lowStockItems = ref<any[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

// Placeholder charts; will derive simple sales series from orders
const barChartOptions: ApexOptions = {
  chart: { 
    type: 'bar', 
    toolbar: { show: false }, 
    zoom: { enabled: false },
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800,
      animateGradually: {
        enabled: true,
        delay: 150
      },
      dynamicAnimation: {
        enabled: true,
        speed: 350
      }
    }
  },
  plotOptions: { 
    bar: { 
      borderRadius: 8, 
      columnWidth: '60%',
      dataLabels: { position: 'top' }
    } 
  },
  dataLabels: { enabled: false },
  stroke: { show: true, width: 2, colors: ['transparent'] },
  xaxis: { 
    categories: [],
    labels: { style: { colors: '#64748b', fontSize: '12px' } }
  },
  colors: ['#2563eb', '#8b5cf6'],
  legend: { 
    position: 'bottom', 
    horizontalAlign: 'center',
    labels: { colors: '#475569' },
    markers: { radius: 12 }
  },
  tooltip: {
    theme: 'dark',
    shared: true,
    intersect: false,
    y: {
      formatter: function (val: number, opts?: any) {
        try {
          const seriesName = opts?.seriesName || (opts?.w?.config?.series?.[opts?.seriesIndex]?.name);
          if (String(seriesName).toLowerCase().includes('sales')) {
            return '₱' + Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }
          return String(Number(val).toLocaleString());
        } catch { return String(val); }
      }
    }
  },
  yaxis: {
    labels: {
      formatter: (val: number) => { try { return Number(val).toLocaleString(undefined, { maximumFractionDigits: 0 }); } catch { return String(val); } },
      style: { colors: '#64748b', fontSize: '12px' }
    }
  },
  grid: { 
    borderColor: '#e5e7eb',
    strokeDashArray: 4
  },
  fill: { 
    opacity: 0.9,
    type: 'gradient',
    gradient: {
      shade: 'light',
      type: 'vertical',
      shadeIntensity: 0.25,
      opacityFrom: 0.9,
      opacityTo: 0.85,
      stops: [0, 100]
    }
  }
};
const barChartSeries = ref<any[]>([
  { name: 'Sales', data: [] },
  { name: 'Orders', data: [] }
]);

const chartKey = ref(0);
const pieChartOptions: ApexOptions = {
  chart: { 
    type: 'pie', 
    offsetX: 0,
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800,
      animateGradually: {
        enabled: true,
        delay: 150
      },
      dynamicAnimation: {
        enabled: true,
        speed: 350
      }
    }
  },
  labels: [],
  colors: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#06b6d4', '#a855f7'],
  legend: {
    position: 'right',
    horizontalAlign: 'center',
    offsetY: 0,
    height: 280,
    itemMargin: { 
      horizontal: 10, 
      vertical: 6 
    },
    onItemClick: { toggleDataSeries: true },
    onItemHover: { highlightDataSeries: true },
    labels: {
      colors: '#1f2937',
      useSeriesColors: false
    },
    fontSize: '13px',
    fontWeight: 500,
    markers: {
      width: 12,
      height: 12,
      radius: 6
    },
    formatter: function(seriesName: string, opts?: any) {
      const val = opts?.w?.globals?.series?.[opts?.seriesIndex] || 0;
      return seriesName + ': ₱' + val.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0});
    }
  },
  plotOptions: {
    pie: {
      expandOnClick: true,
      donut: { 
        labels: { show: false } 
      },
      customScale: 0.95
    }
  },
  dataLabels: {
    enabled: true,
    formatter: function (val: number, opts?: any) {
      try { return val.toFixed(1) + '%'; } catch { return String(val); }
    },
    style: { fontSize: '14px', fontWeight: '700', colors: ['#fff'] },
    dropShadow: { 
      enabled: true,
      top: 1,
      left: 1,
      blur: 1,
      opacity: 0.45
    }
  },
  tooltip: {
    theme: 'dark',
    y: {
      formatter: function (val: number, opts?: any) {
        try {
          const categoryName = opts?.w?.config?.labels?.[opts.seriesIndex] || '';
          return `${categoryName}: ₱${val.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
        } catch { 
          return '₱' + val.toLocaleString(); 
        }
      }
    }
  },
  responsive: [
    { 
      breakpoint: 1400, 
      options: { 
        chart: { width: '100%' }, 
        legend: { 
          position: 'bottom',
          horizontalAlign: 'center',
          height: 'auto',
          itemMargin: { horizontal: 8, vertical: 6 }
        } 
      } 
    },
    { 
      breakpoint: 1024, 
      options: { 
        chart: { width: '100%' }, 
        legend: { 
          position: 'bottom',
          horizontalAlign: 'center',
          height: 'auto',
          itemMargin: { horizontal: 8, vertical: 6 }
        } 
      } 
    }
  ]
};
const pieChartSeries = ref<number[]>([]);

function currency(n: number) { return '₱' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

onMounted(async () => {
  loading.value = true; error.value = null;
  try {
    const data = await dashboardApi.getStats();
    stats.value[0].value = currency(data.total_sales);
    stats.value[1].value = String(data.low_stock_count);
    stats.value[2].value = String(data.total_products);
    stats.value[3].value = String(data.orders_today);
    lowStockItems.value = data.low_stock_alerts.map((a: any) => ({ name: a.title.replace('Low stock: ','') || a.message, stock: a.message?.match(/\d+/)?.[0] || '', threshold: '' }));
    recentOrders.value = data.recent_orders.map((o: any) => ({ id: o.order_code || o.id, customer: o.customer_name, amount: currency(o.total), status: o.status }));
    const days = Object.keys(data.weekly_sales);
    if (barChartOptions.xaxis) { (barChartOptions.xaxis as any).categories = days; }
    barChartSeries.value = [
      { name: 'Sales', data: days.map(d => parseFloat(data.weekly_sales[d].toFixed(2))) },
      { name: 'Orders', data: days.map(d => data.weekly_orders[d]) }
    ];
    const categories = Object.keys(data.category_sales);
    const salesValues = categories.map(k => parseFloat(data.category_sales[k]) || 0);
    
    console.log('=== PIE CHART DEBUG ===');
    console.log('Raw category_sales:', data.category_sales);
    console.log('Categories:', categories);
    console.log('Sales values:', salesValues);
    
    // Update chart data
    pieChartOptions.labels = categories;
    pieChartSeries.value = salesValues;
    
    // Force chart re-render
    chartKey.value++;
    
    console.log('Chart updated with', categories.length, 'categories');
    console.log('======================');
  } catch (e: any) {
    error.value = e?.message || 'Failed to load dashboard data';
  } finally { loading.value = false; }
});
const router = useRouter();
function switchToCustomer() { router.push('/'); }
</script>

<template>
  <div class="space-y-6 min-h-full">
    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 mb-1">Dashboard</h1>
        <p class="text-gray-600">Welcome back! Here's what's happening today.</p>
      </div>
      <div class="flex items-center gap-3 w-full sm:w-auto">
        <div class="relative flex-1 sm:flex-initial">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            placeholder="Search products, orders, customers..." 
            class="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm w-full sm:w-80 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
          />
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div 
        v-for="(stat, index) in stats" 
        :key="index" 
        class="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden border border-gray-100"
      >
        <div class="p-6">
          <div class="flex items-center justify-between gap-3">
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-500 mb-2">{{ stat.title }}</p>
              <h3 
                class="font-bold text-gray-900 mb-1"
                :class="stat.title === 'Total Sales' ? 'text-2xl' : 'text-3xl'"
              >
                {{ stat.value }}
              </h3>
              <p 
                v-if="stat.change" 
                class="text-xs font-medium"
                :class="stat.change.startsWith('+') ? 'text-green-600' : 'text-gray-500'"
              >
                {{ stat.change }}
              </p>
            </div>
            <div 
              v-if="stat.title !== 'Total Sales'"
              :class="['w-14 h-14 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0', stat.color]"
            >
              <component :is="stat.icon" class="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
        <div :class="['h-1', stat.color]"></div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-7 gap-6">
      <!-- Sales Overview Chart -->
      <div class="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-white">Sales Overview</h2>
            <p class="text-blue-100 text-sm mt-1">Weekly sales and orders performance</p>
          </div>
        </div>
        <div class="p-6">
          <VueApexCharts
            type="bar"
            height="340"
            :options="barChartOptions"
            :series="barChartSeries"
          />
        </div>
      </div>

      <!-- Sales by Category Chart -->
      <div class="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-white">Sales by Category</h2>
            <p class="text-purple-100 text-sm mt-1">Distribution across product categories</p>
          </div>
        </div>
        <div class="p-6">
          <VueApexCharts
            :key="chartKey"
            type="pie"
            height="380"
            :options="pieChartOptions"
            :series="pieChartSeries"
          />
        </div>
      </div>
    </div>

    <!-- Recent Orders & Low Stock Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      <!-- Recent Orders Card -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
          <h2 class="text-lg font-semibold text-white">Recent Orders</h2>
          <p class="text-emerald-100 text-sm mt-1">Latest customer transactions</p>
        </div>
        <div class="p-6">
          <div v-if="recentOrders.length === 0" class="text-center py-12 text-gray-400">
            <ShoppingBag class="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No recent orders</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="order in recentOrders"
              :key="order.id"
              class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="flex-1">
                <p class="font-semibold text-gray-900 mb-1">{{ order.id }}</p>
                <p class="text-sm text-gray-600">{{ order.customer }}</p>
              </div>
              <div class="text-right">
                <p class="font-bold text-gray-900 mb-1">{{ order.amount }}</p>
                <span 
                  class="inline-block px-3 py-1 rounded-full text-xs font-medium"
                  :class="{
                    'bg-yellow-100 text-yellow-800': order.status === 'pending',
                    'bg-blue-100 text-blue-800': order.status === 'processing',
                    'bg-purple-100 text-purple-800': order.status === 'shipped',
                    'bg-green-100 text-green-800': order.status === 'delivered',
                    'bg-emerald-100 text-emerald-800': order.status === 'completed',
                    'bg-gray-100 text-gray-800': !['pending','processing','shipped','delivered','completed'].includes(order.status)
                  }"
                >
                  {{ order.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Low Stock Alerts Card -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="bg-gradient-to-r from-orange-600 to-red-600 px-6 py-4">
          <h2 class="text-lg font-semibold text-white">Low Stock Alerts</h2>
          <p class="text-orange-100 text-sm mt-1">Products running low on inventory</p>
        </div>
        <div class="p-6">
          <div v-if="!lowStockItems.length" class="text-center py-12 text-gray-400">
            <Package class="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p class="font-medium mb-1">All products are well stocked</p>
            <p class="text-sm">No low stock alerts at the moment</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="(item, index) in lowStockItems"
              :key="index"
              class="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-100"
            >
              <div class="flex-1">
                <p class="font-semibold text-gray-900 mb-1">{{ item.name }}</p>
                <p class="text-xs text-gray-600">Threshold: {{ item.threshold || 'Not set' }}</p>
              </div>
              <div class="flex items-center gap-2">
                <div class="text-right mr-2">
                  <AlertTriangle class="w-5 h-5 text-orange-600 mb-1" />
                </div>
                <div class="text-right">
                  <span class="text-xl font-bold text-orange-600">{{ item.stock }}</span>
                  <p class="text-xs text-orange-700 font-medium">left</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading & Error States -->
    <div v-if="loading" class="flex items-center justify-center py-8">
      <div class="flex items-center gap-3 text-blue-600">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span class="font-medium">Loading dashboard data...</span>
      </div>
    </div>
    <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
      <AlertTriangle class="w-5 h-5 text-red-600 flex-shrink-0" />
      <span class="text-red-700">{{ error }}</span>
    </div>
  </div>
</template>
