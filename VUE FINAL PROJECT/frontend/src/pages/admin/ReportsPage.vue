<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { ordersApi, productsApi } from '../../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const sales = ref<any[]>([]);
const inventory = ref<any[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function loadReports() {
  loading.value = true; error.value = null;
  try {
    sales.value = await ordersApi.getAll();
    inventory.value = await productsApi.getAll();
  } catch (e: any) { error.value = e?.message || 'Failed to load reports'; } finally { loading.value = false; }
}

const totalRevenue = computed(() => sales.value.reduce((s, o) => s + (Number(o.total || 0)), 0));
const totalOrders = computed(() => sales.value.length);
const avgOrderValue = computed(() => totalOrders.value ? (totalRevenue.value / totalOrders.value) : 0);

// Build weekly series (Mon..Sun) from sales.created_at
const weekDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function buildWeeklySeries() {
  const map: Record<string, number> = { Mon:0,Tue:0,Wed:0,Thu:0,Fri:0,Sat:0,Sun:0 };
  sales.value.forEach((o:any) => {
    const d = o.created_at ? new Date(o.created_at) : null;
    if (!d) return;
    const day = d.getDay(); // 0 Sun, 1 Mon
    const label = day === 0 ? 'Sun' : weekDays[day-1];
    map[label] = (map[label] || 0) + Number(o.total || 0);
  });
  return weekDays.map(k => Number(map[k] || 0));
}

const salesSeries = ref<any[]>([{ name: 'Revenue', data: buildWeeklySeries() }]);
const salesChartOptions: ApexOptions = {
  chart: { type: 'line', toolbar: { show: false } },
  stroke: { curve: 'smooth', width: 3 },
  markers: { size: 4 },
  xaxis: { categories: weekDays },
  yaxis: { labels: { formatter: (v:number) => '₱' + Number(v).toLocaleString(undefined, { maximumFractionDigits:0 }) } },
  grid: { borderColor: '#eef2f7' },
  colors: ['#2563eb'],
  tooltip: { y: { formatter: (v:number) => '₱' + Number(v).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) } }
};

// Update series when sales change
onMounted(async () => { await loadReports(); salesSeries.value = [{ name: 'Revenue', data: buildWeeklySeries() }]; });

function toCSV(rows: any[], columns: string[]) {
  const header = columns.join(',') + '\n';
  const lines = rows.map(r => columns.map(c => '"' + ((r[c] === undefined || r[c] === null) ? '' : String(r[c]).replace(/"/g,'""')) + '"').join(',')).join('\n');
  return header + lines;
}

function downloadCSV(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

function exportComprehensivePDF() {
  try {
    console.log('Starting PDF export...');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let yPos = 40;
  
  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('TechTrack Business Reports & Analytics', 40, yPos);
  yPos += 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 40, yPos);
  yPos += 30;
  
  // Summary Cards Section
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Summary', 40, yPos);
  yPos += 20;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const summaryData = [
    ['Total Revenue', 'PHP ' + totalRevenue.value.toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })],
    ['Total Orders', totalOrders.value.toString()],
    ['Average Order Value', 'PHP ' + avgOrderValue.value.toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })],
  ];
  
  autoTable(doc, {
    startY: yPos,
    head: [['Metric', 'Value']],
    body: summaryData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    margin: { left: 40, right: 40 },
  });
  
  yPos = (doc as any).lastAutoTable.finalY + 30;
  
  // Weekly Sales Performance
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Weekly Sales Performance', 40, yPos);
  yPos += 20;
  
  const weeklyData = buildWeeklySeries();
  const weeklyTableData = weekDays.map((day, idx) => [
    day,
    'PHP ' + weeklyData[idx].toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
  ]);
  
  autoTable(doc, {
    startY: yPos,
    head: [['Day', 'Revenue']],
    body: weeklyTableData,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
    margin: { left: 40, right: 40 },
  });
  
  yPos = (doc as any).lastAutoTable.finalY + 30;
  
  // Add new page for sales details
  doc.addPage();
  yPos = 40;
  
  // Sales Details
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Sales Details', 40, yPos);
  yPos += 20;
  
  if (sales.value.length > 0) {
    const salesCols = ['Order Code', 'Customer', 'Total', 'Status', 'Date'];
    const salesBody = sales.value.slice(0, 50).map((r:any) => [
      r.order_code ?? r.id ?? '',
      (r.customer_name ?? r.customer ?? '').substring(0, 20),
      'PHP ' + Number(r.total || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }),
      r.status ?? '',
      r.created_at ? new Date(r.created_at).toLocaleDateString() : ''
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [salesCols],
      body: salesBody,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      margin: { left: 40, right: 40 },
    });
  }
  
  // Add page for inventory
  doc.addPage();
  yPos = 40;
  
  // Inventory Summary
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Inventory Summary', 40, yPos);
  yPos += 20;
  
  if (inventory.value.length > 0) {
    const invCols = ['Name', 'SKU', 'Category', 'Price', 'Stock'];
    const invBody = inventory.value.slice(0, 50).map((r:any) => [
      (r.name ?? '').substring(0, 30),
      r.sku ?? '',
      r.category ?? '',
      'PHP ' + Number(r.price || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }),
      r.stock ?? '0'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [invCols],
      body: invBody,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      margin: { left: 40, right: 40 },
    });
  }
  
  // Footer on each page
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 20, { align: 'center' });
    doc.text('TechTrack - Business Analytics Report', 40, doc.internal.pageSize.height - 20);
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  console.log('PDF generated successfully, downloading...');
  doc.save(`TechTrack_Report_${timestamp}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Failed to generate PDF: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}

function exportSales() {
  if (sales.value.length === 0) { alert('No sales to export'); return; }
  const cols = ['ID','Order Code','Customer','Total','Status','Date'];
  const body = sales.value.map((r:any) => [
    r.id ?? '',
    r.order_code ?? '',
    r.customer_name ?? r.customer ?? '',
    'PHP ' + Number(r.total || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }),
    r.status ?? '',
    r.created_at ? new Date(r.created_at).toLocaleString() : ''
  ]);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  autoTable(doc, { head: [cols], body, startY: 40, styles: { fontSize: 10 } });
  doc.text('Sales Report', 40, 24);
  doc.save('sales_report.pdf');
}

function exportInventory() {
  if (inventory.value.length === 0) { alert('No inventory to export'); return; }
  const cols = ['ID','Name','SKU','Category','Price','Stock'];
  const body = inventory.value.map((r:any) => [
    r.id ?? '',
    r.name ?? '',
    r.sku ?? '',
    r.category ?? (r.category_name || ''),
    'PHP ' + Number(r.price || 0).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }),
    r.stock ?? ''
  ]);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  autoTable(doc, { head: [cols], body, startY: 40, styles: { fontSize: 10 } });
  doc.text('Inventory Report', 40, 24);
  doc.save('inventory_report.pdf');
}

onMounted(() => { loadReports(); });
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold">Reports & Analytics</h1>
        <p class="text-gray-600">Comprehensive business insights and analytics</p>
      </div>
      <div class="flex gap-2">
        <button class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors" @click="exportComprehensivePDF">Export as PDF</button>
      </div>
    </div>

    <div v-if="loading" class="text-sm text-gray-600">Loading reports...</div>
    <div v-if="error" class="text-sm text-red-600">{{ error }}</div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white rounded-lg p-6 shadow-sm">
        <p class="text-sm text-gray-500">Total Revenue</p>
        <div class="mt-2 text-2xl font-bold">₱{{ Number(totalRevenue).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) }}</div>
        <div class="text-sm text-green-600 mt-1">+0.0% from last month</div>
      </div>

      <div class="bg-white rounded-lg p-6 shadow-sm">
        <p class="text-sm text-gray-500">Total Orders</p>
        <div class="mt-2 text-2xl font-bold">{{ totalOrders }}</div>
        <div class="text-sm text-green-600 mt-1">+8.7% from last month</div>
      </div>

      <div class="bg-white rounded-lg p-6 shadow-sm">
        <p class="text-sm text-gray-500">Average Order Value</p>
        <div class="mt-2 text-2xl font-bold">₱{{ Number(avgOrderValue).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) }}</div>
        <div class="text-sm text-green-600 mt-1">+3.2% from last month</div>
      </div>
    </div>

    <!-- Weekly Sales Chart -->
    <div class="bg-white rounded-lg p-4">
      <h3 class="font-semibold mb-4">Weekly Sales Performance</h3>
      <VueApexCharts type="line" :options="salesChartOptions" :series="salesSeries" height="300" />
    </div>
  </div>
</template>
