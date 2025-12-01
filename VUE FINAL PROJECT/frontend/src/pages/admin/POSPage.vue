<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { productsApi, ordersApi } from '../../services/api';
import apiClient from '../../config/api';
import { Search, Scan, ShoppingCart, CreditCard, Banknote, Smartphone, Trash2, Plus, Minus, X, Receipt, User, Percent, Calendar } from 'lucide-vue-next';

const route = useRoute();


// Products
const products = ref<any[]>([]);
const searchQuery = ref('');
const barcodeInput = ref('');
const loading = ref(true);
const error = ref<string | null>(null);
const selectedCategory = ref('all');

// Cart
interface CartItem {
  product: any;
  quantity: number;
  discount: number;
}
const cart = ref<CartItem[]>([]);

// Payment & Checkout
const showPaymentModal = ref(false);
const paymentMethod = ref<'cash' | 'card' | 'gcash'>('cash');
const amountReceived = ref<number>(0);
const customerName = ref('');
const customerPhone = ref('');
const discountPercent = ref(0);
const notes = ref('');

// Transaction History
const recentTransactions = ref<any[]>([]);
const showReceiptModal = ref(false);
const currentReceipt = ref<any>(null);

// Categories
const categories = computed(() => {
  const cats = new Set(['all']);
  products.value.forEach(p => {
    if (p.category) cats.add(p.category);
  });
  return Array.from(cats);
});

// Fetch Products
async function fetchProducts() {
  loading.value = true;
  error.value = null;
  try {
    const data = await productsApi.getAll();
    products.value = Array.isArray(data) ? data : [];
  } catch (e: any) {
    error.value = e?.response?.data?.error || e?.message || 'Failed to load products';
    products.value = [];
  } finally {
    loading.value = false;
  }
}

// Filtered Products
const filteredProducts = computed(() => {
  let filtered = products.value;
  
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(p => p.category === selectedCategory.value);
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) || 
      (p.sku || '').toLowerCase().includes(query) ||
      (p.brand || '').toLowerCase().includes(query)
    );
  }
  
  return filtered;
});

// Cart Functions
function addToCart(product: any) {
  if (product.stock <= 0) {
    (window as any).showToast?.('Product out of stock', 'error');
    return;
  }
  
  const existing = cart.value.find(item => item.product.id === product.id);
  if (existing) {
    if (existing.quantity < product.stock) {
      existing.quantity++;
    } else {
      (window as any).showToast?.('Maximum stock reached', 'warning');
    }
  } else {
    cart.value.push({ product, quantity: 1, discount: 0 });
  }
}

function updateQuantity(productId: number, newQty: number) {
  const item = cart.value.find(i => i.product.id === productId);
  if (!item) return;
  
  if (newQty <= 0) {
    removeFromCart(productId);
  } else if (newQty <= item.product.stock) {
    item.quantity = newQty;
  } else {
    (window as any).showToast?.('Exceeds available stock', 'warning');
  }
}

function removeFromCart(productId: number) {
  cart.value = cart.value.filter(i => i.product.id !== productId);
}

function clearCart() {
  cart.value = [];
  customerName.value = '';
  customerPhone.value = '';
  discountPercent.value = 0;
  notes.value = '';
}

function setItemDiscount(productId: number, percent: number) {
  const item = cart.value.find(i => i.product.id === productId);
  if (item) {
    item.discount = Math.max(0, Math.min(100, percent));
  }
}

// Calculations
const subtotal = computed(() => {
  return cart.value.reduce((sum, item) => {
    const itemTotal = item.product.price * item.quantity;
    const itemDiscount = itemTotal * (item.discount / 100);
    return sum + (itemTotal - itemDiscount);
  }, 0);
});

const globalDiscount = computed(() => subtotal.value * (discountPercent.value / 100));
const tax = computed(() => (subtotal.value - globalDiscount.value) * 0.12);
const total = computed(() => subtotal.value - globalDiscount.value + tax.value);
const changeAmount = computed(() => Math.max(0, amountReceived.value - total.value));

// Barcode Scanning
function handleBarcodeInput() {
  if (!barcodeInput.value.trim()) return;
  
  const product = products.value.find(p => 
    (p.sku || '').toLowerCase() === barcodeInput.value.toLowerCase() ||
    String(p.id) === barcodeInput.value
  );
  
  if (product) {
    addToCart(product);
    (window as any).showToast?.(`${product.name} added to cart`, 'success');
  } else {
    (window as any).showToast?.('Product not found', 'error');
  }
  
  barcodeInput.value = '';
}

// Payment & Checkout
function openPaymentModal() {
  if (cart.value.length === 0) {
    (window as any).showToast?.('Cart is empty', 'warning');
    return;
  }
  showPaymentModal.value = true;
  amountReceived.value = total.value;
}

function closePaymentModal() {
  showPaymentModal.value = false;
  amountReceived.value = 0;
}

async function processPayment() {
  if (paymentMethod.value === 'cash' && amountReceived.value < total.value) {
    (window as any).showToast?.('Insufficient amount received', 'error');
    return;
  }
  
  try {
    // If GCash is selected, redirect to PayMongo
    if (paymentMethod.value === 'gcash') {
      await processOnlinePayment('gcash');
      return;
    }

    // For Cash and Card payments (instant completion)
    // Card payment assumes physical card terminal is used
    const items = cart.value.map(item => ({
      product_id: Number(item.product.id),
      product_name: item.product.name,
      quantity: Number(item.quantity),
      price: Number(item.product.price),
      subtotal: Number((item.product.price * item.quantity) * (1 - item.discount / 100))
    }));
    
    const totalDiscount = globalDiscount.value + cart.value.reduce((sum, item) => 
      sum + (item.product.price * item.quantity * item.discount / 100), 0
    );
    
    const payload = {
      items,
      customer_id: null,
      customer_name: customerName.value || 'Walk-in Customer',
      customer_email: 'pos@techtrack.com',
      customer_phone: customerPhone.value || '',
      subtotal: Number(subtotal.value),
      tax: Number(tax.value),
      shipping: 0,
      shipping_method: null,
      estimated_delivery: null,
      discount: Number(totalDiscount),
      total: Number(total.value),
      payment_method: paymentMethod.value,
      payment_reference: paymentMethod.value === 'card' ? `CARD-${Date.now()}` : null,
      payment_response: null,
      payment_status: 'paid', // Cash/Card orders are paid immediately
      status: 'completed' // Cash/Card orders are immediately completed
    };
    
    console.log(`Creating POS ${paymentMethod.value} order with payload:`, JSON.stringify(payload, null, 2));
    const res = await ordersApi.create(payload as any);
    console.log('Order created successfully:', res);
    
    const transaction = {
      ...payload,
      id: res.id,
      order_code: (res as any).order_code || `POS-${Date.now()}`,
      created_at: new Date().toISOString(),
      amount_received: amountReceived.value,
      change: changeAmount.value
    };
    
    recentTransactions.value.unshift(transaction);
    if (recentTransactions.value.length > 10) {
      recentTransactions.value = recentTransactions.value.slice(0, 10);
    }
    
    currentReceipt.value = transaction;
    showReceiptModal.value = true;
    
    (window as any).showToast?.('Transaction completed! Stock updated.', 'success');
    
    clearCart();
    closePaymentModal();
    
    // Refresh products to show updated stock
    setTimeout(async () => {
      await fetchProducts();
      console.log('Products refreshed after order');
    }, 500);
  } catch (e: any) {
    console.error('POS payment error:', e);
    console.error('Error response:', e?.response);
    console.error('Error data:', e?.response?.data);
    console.error('Error message:', e?.message);
    console.error('Error status:', e?.response?.status);
    
    let errorMsg = 'Failed to process payment';
    if (e?.response?.data?.details) {
      errorMsg += `: ${e.response.data.details}`;
    } else if (e?.response?.data?.error) {
      errorMsg += `: ${e.response.data.error}`;
    } else if (e?.message) {
      errorMsg += `: ${e.message}`;
    }
    
    (window as any).showToast?.(errorMsg, 'error');
  }
}

async function processOnlinePayment(method: 'gcash' | 'card') {
  try {
    console.log(`Starting ${method.toUpperCase()} payment process for POS...`);
    
    const items = cart.value.map(item => ({
      product_id: Number(item.product.id),
      product_name: item.product.name,
      quantity: Number(item.quantity),
      price: Number(item.product.price),
      subtotal: Number((item.product.price * item.quantity) * (1 - item.discount / 100))
    }));

    const totalDiscount = globalDiscount.value + cart.value.reduce((sum, item) => 
      sum + (item.product.price * item.quantity * item.discount / 100), 0
    );

    // Create payment source (GCash uses source, Card can use source too)
    const paymentResponse = await apiClient.post('/api/payments/create-gcash-source', {
      amount: total.value,
      description: `POS Order - ${customerName.value || 'Walk-in Customer'}`,
      redirect_success: `${window.location.origin}/admin/pos?payment=success`,
      redirect_failed: `${window.location.origin}/admin/pos?payment=failed`,
      billing: {
        name: customerName.value || 'Walk-in Customer',
        phone: customerPhone.value || '',
        email: 'pos@techtrack.com'
      },
      // For card payments, we can still use the same endpoint but PayMongo will handle it
      type: method
    });

    console.log('Payment source created:', paymentResponse.data);

    const { source_id, checkout_url } = paymentResponse.data;

    if (!source_id || !checkout_url) {
      throw new Error('Invalid payment response from server');
    }

    // Create order with pending payment
    const payload = {
      items,
      customer_id: null,
      customer_name: customerName.value || 'Walk-in Customer',
      customer_email: 'pos@techtrack.com',
      customer_phone: customerPhone.value || '',
      subtotal: Number(subtotal.value),
      tax: Number(tax.value),
      shipping: 0,
      shipping_method: null,
      estimated_delivery: null,
      discount: Number(totalDiscount),
      total: Number(total.value),
      payment_method: method,
      payment_reference: source_id,
      payment_response: paymentResponse.data,
      payment_status: 'pending',
      status: 'pending' // Will be updated when payment is confirmed
    };

    console.log('Creating POS order...');
    const orderResponse = await ordersApi.create(payload as any);
    console.log('Order created:', orderResponse);

    // Save order info to localStorage for payment callback
    try {
      localStorage.setItem('tt_pos_pending_payment', JSON.stringify({
        orderId: orderResponse.id,
        sourceId: source_id,
        orderData: payload,
        cartData: cart.value,
        paymentMethod: method
      }));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }

    const paymentTypeLabel = method === 'gcash' ? 'GCash' : 'Card';
    (window as any).showToast?.(`Redirecting to ${paymentTypeLabel} payment...`, 'info');
    
    console.log('Redirecting to:', checkout_url);
    
    // Clear cart and close modal before redirect
    clearCart();
    closePaymentModal();
    
    setTimeout(() => {
      window.location.href = checkout_url;
    }, 1000);

  } catch (error: any) {
    console.error(`${method.toUpperCase()} payment error:`, error);
    
    const paymentTypeLabel = method === 'gcash' ? 'GCash' : 'Card';
    let errorMessage = `Failed to process ${paymentTypeLabel} payment. `;
    
    if (error.response?.data?.details) {
      errorMessage += error.response.data.details;
    } else if (error.response?.data?.error) {
      errorMessage += error.response.data.error;
    } else if (error.message) {
      errorMessage += error.message;
    } else {
      errorMessage += 'Please try another payment method.';
    }
    
    (window as any).showToast?.(errorMessage, 'error');
  }
}

function printReceipt(transaction: any) {
  console.log('=== PRINT RECEIPT DEBUG START ===');
  console.log('1. Function called with transaction:', transaction);
  console.log('2. Transaction order_code:', transaction?.order_code);
  console.log('3. Transaction items:', transaction?.items);
  console.log('4. Items length:', transaction?.items?.length);
  console.log('5. Full transaction JSON:', JSON.stringify(transaction, null, 2));
  
  // Validate transaction data
  if (!transaction) {
    console.error('ERROR: Transaction is null or undefined');
    (window as any).showToast?.('Cannot generate receipt: No transaction data', 'error');
    return;
  }
  
  if (!transaction.order_code) {
    console.error('ERROR: Transaction missing order_code');
    console.log('Attempting to use ID as fallback...');
    // Try to use ID as fallback
    if (!transaction.id) {
      (window as any).showToast?.('Cannot generate receipt: Invalid order data', 'error');
      return;
    }
  }
  
  // More lenient item validation - allow empty items for testing
  if (!transaction.items) {
    console.warn('WARNING: Transaction has no items property, initializing empty array');
    transaction.items = [];
  }
  
  if (!Array.isArray(transaction.items)) {
    console.error('ERROR: Transaction items is not an array:', typeof transaction.items);
    (window as any).showToast?.('Cannot generate receipt: Invalid items data', 'error');
    return;
  }
  
  if (transaction.items.length === 0) {
    console.warn('WARNING: Transaction has zero items');
    // Don't block receipt generation, just warn
  }
  
  console.log('6. Validation passed, attempting to open window...');
  
  // Try to open new window
  const printWindow = window.open('', '_blank', 'width=800,height=1000');
  
  if (!printWindow) {
    console.error('ERROR: Window.open() returned null - popup blocked');
    (window as any).showToast?.('⚠️ Popup blocked! Please allow popups for this site, then try again.', 'error');
    return;
  }
  
  console.log('7. Print window opened successfully:', printWindow);
  
  // Generate items HTML - handle case where items might be empty
  const itemsRows = (transaction.items || []).map((item: any, index: number) => {
    console.log(`8.${index} Processing item:`, item);
    const productName = item.product_name || item.name || 'Unknown Product';
    const quantity = Number(item.quantity || 0);
    const price = Number(item.price || 0);
    const subtotal = Number(item.subtotal || (price * quantity) || 0);
    
    return `<tr>
      <td>${productName}</td>
      <td style="text-align:center">${quantity}</td>
      <td style="text-align:right">₱${price.toFixed(2)}</td>
      <td style="text-align:right">₱${subtotal.toFixed(2)}</td>
    </tr>`;
  }).join('');
  
  console.log('9. Items HTML generated, length:', itemsRows.length);
  
  // Safe order code with fallback
  const orderCode = transaction.order_code || `ORD-${transaction.id || Date.now()}`;
  const paymentMethodDisplay = (transaction.payment_method || 'cash').toUpperCase();
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Receipt - ${orderCode}</title>
      <style>
        @media print {
          body { margin: 0; padding: 20px; }
          .no-print { display: none; }
          @page { size: A4; margin: 1cm; }
        }
        body { 
          font-family: 'Arial', sans-serif; 
          max-width: 800px; 
          margin: 0 auto; 
          padding: 40px;
          background: white;
          color: #000;
        }
        .receipt-container {
          border: 2px solid #000;
          padding: 30px;
          background: white;
        }
        .header { 
          text-align: center; 
          margin-bottom: 30px; 
          border-bottom: 3px solid #000; 
          padding-bottom: 20px; 
        }
        .header h1 { 
          margin: 0 0 10px 0; 
          font-size: 36px; 
          color: #2563eb;
          font-weight: bold;
        }
        .header .subtitle {
          font-size: 18px;
          font-weight: bold;
          margin: 5px 0;
        }
        .header .order-code {
          font-size: 16px;
          margin-top: 10px;
          background: #f3f4f6;
          padding: 8px 15px;
          display: inline-block;
          border-radius: 5px;
        }
        .info-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin: 20px 0;
          padding: 15px;
          background: #f9fafb;
          border-radius: 8px;
        }
        .info-section div {
          padding: 5px 0;
        }
        .info-label {
          font-weight: bold;
          color: #374151;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 20px 0; 
        }
        thead {
          background: #2563eb;
          color: white;
        }
        th { 
          padding: 12px 8px; 
          text-align: left;
          font-weight: bold;
        }
        td { 
          padding: 10px 8px; 
          border-bottom: 1px solid #e5e7eb;
        }
        tbody tr:hover {
          background: #f9fafb;
        }
        .total-section { 
          border-top: 3px solid #000; 
          margin-top: 20px; 
          padding-top: 15px; 
        }
        .total-section table {
          width: 100%;
          margin: 0;
        }
        .total-section td {
          padding: 8px 0;
          border: none;
          font-size: 14px;
        }
        .total-row { 
          font-weight: bold; 
          font-size: 18px;
          background: #f3f4f6;
          padding: 12px 0 !important;
        }
        .payment-info {
          background: #dcfce7;
          padding: 15px;
          border-radius: 8px;
          margin: 15px 0;
          border-left: 4px solid #16a34a;
        }
        .footer { 
          text-align: center; 
          margin-top: 30px; 
          border-top: 2px dashed #000; 
          padding-top: 20px; 
        }
        .footer p {
          margin: 8px 0;
          color: #6b7280;
        }
        .footer .thank-you {
          font-size: 18px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 15px;
        }
        .print-button {
          background: #2563eb;
          color: white;
          border: none;
          padding: 12px 30px;
          font-size: 16px;
          border-radius: 8px;
          cursor: pointer;
          margin: 20px auto;
          display: block;
        }
        .print-button:hover {
          background: #1d4ed8;
        }
      </style>
    </head>
    <body>
      <div class="receipt-container">
        <div class="header">
          <h1>🛒 TechTrack</h1>
          <p class="subtitle">Official Sales Receipt</p>
          <p style="margin: 10px 0; color: #6b7280;">${new Date(transaction.created_at || Date.now()).toLocaleString('en-PH', { dateStyle: 'full', timeStyle: 'short' })}</p>
          <div class="order-code"><strong>Order Code:</strong> ${orderCode}</div>
        </div>
        
        <div class="info-section">
          <div>
            <div class="info-label">Customer Information</div>
            <div><strong>Name:</strong> ${transaction.customer_name || 'Walk-in Customer'}</div>
            ${transaction.customer_phone ? `<div><strong>Phone:</strong> ${transaction.customer_phone}</div>` : ''}
          </div>
          <div>
            <div class="info-label">Payment Details</div>
            <div><strong>Method:</strong> ${paymentMethodDisplay}</div>
            <div><strong>Status:</strong> <span style="color: #16a34a;">PAID</span></div>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th style="text-align:center; width: 80px;">Qty</th>
              <th style="text-align:right; width: 120px;">Unit Price</th>
              <th style="text-align:right; width: 120px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>
        
        <div class="total-section">
          <table>
            <tr><td style="width: 70%;">Subtotal:</td><td style="text-align:right; font-weight: 600;">₱${Number(transaction.subtotal || 0).toFixed(2)}</td></tr>
            ${(transaction.discount || 0) > 0 ? `<tr><td>Discount Applied:</td><td style="text-align:right; color: #16a34a; font-weight: 600;">-₱${Number(transaction.discount).toFixed(2)}</td></tr>` : ''}
            <tr><td>Tax (12% VAT):</td><td style="text-align:right; font-weight: 600;">₱${Number(transaction.tax || 0).toFixed(2)}</td></tr>
            <tr class="total-row">
              <td style="padding-left: 8px;"><strong>TOTAL AMOUNT:</strong></td>
              <td style="text-align:right; padding-right: 8px;"><strong>₱${Number(transaction.total || 0).toFixed(2)}</strong></td>
            </tr>
          </table>
        </div>
        
        ${transaction.amount_received ? `
        <div class="payment-info">
          <table style="width: 100%;">
            <tr><td style="width: 70%; padding: 4px 0;"><strong>Amount Received:</strong></td><td style="text-align:right; padding: 4px 0;"><strong>₱${Number(transaction.amount_received).toFixed(2)}</strong></td></tr>
            <tr><td style="padding: 4px 0;"><strong>Change:</strong></td><td style="text-align:right; padding: 4px 0;"><strong>₱${Number(transaction.change || 0).toFixed(2)}</strong></td></tr>
          </table>
        </div>
        ` : ''}
        
        ${transaction.notes ? `<div style="margin: 15px 0; padding: 10px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;"><strong>Notes:</strong> ${transaction.notes}</div>` : ''}
        
        <div class="footer">
          <p class="thank-you">Thank You for Your Purchase!</p>
          <p>This serves as your official receipt</p>
          <p style="font-size: 12px; margin-top: 15px;">TechTrack Electronics Store</p>
          <p style="font-size: 12px;">For inquiries: support@techtrack.com | (02) 1234-5678</p>
        </div>
      </div>
      
      <div class="no-print" style="background: #dbeafe; border: 2px solid #2563eb; border-radius: 8px; padding: 20px; margin: 20px auto; max-width: 600px; text-align: center;">
        <p style="font-size: 18px; font-weight: bold; color: #1e40af; margin: 0 0 10px 0;">📄 Save as PDF Instructions</p>
        <p style="color: #1e3a8a; margin: 5px 0;">1. In the print dialog, select <strong>"Save as PDF"</strong> or <strong>"Microsoft Print to PDF"</strong></p>
        <p style="color: #1e3a8a; margin: 5px 0;">2. Click <strong>"Save"</strong> or <strong>"Print"</strong></p>
        <p style="color: #1e3a8a; margin: 5px 0;">3. Choose location and filename (e.g., Receipt_${orderCode}.pdf)</p>
      </div>
      
      <button class="print-button no-print" onclick="window.print()" style="margin: 10px auto; display: block;">🖨️ Open Print Dialog</button>
      
      <script>
        // Auto-print after short delay
        window.onload = function() {
          setTimeout(function() { 
            window.print(); 
          }, 1000);
        }
      </` + `script>
    </body>
    </html>
  `;
  
  console.log('10. Full HTML generated, length:', html.length);
  
  try {
    console.log('11. Opening document...');
    printWindow.document.open();
    
    console.log('12. Writing HTML to document...');
    printWindow.document.write(html);
    
    console.log('13. Closing document...');
    printWindow.document.close();
    
    console.log('14. Receipt HTML successfully written to print window');
    console.log('15. Setting up onload handler...');
    
    // Wait for content to load, then trigger print dialog
    printWindow.onload = function() {
      console.log('16. Window loaded! Triggering print after 500ms...');
      setTimeout(() => {
        console.log('17. Focusing window...');
        printWindow.focus();
        
        console.log('18. Calling window.print()...');
        printWindow.print();
        
        console.log('19. Print dialog should now be open!');
        console.log('=== PRINT RECEIPT DEBUG END ===');
      }, 500);
    };
    
    // Fallback if onload doesn't fire
    setTimeout(() => {
      if (!printWindow.closed) {
        console.log('FALLBACK: onload may not have fired, attempting print anyway...');
        try {
          printWindow.focus();
          printWindow.print();
        } catch (fallbackError) {
          console.error('FALLBACK ERROR:', fallbackError);
        }
      }
    }, 2000);
    
  } catch (error) {
    console.error('ERROR: Exception while generating receipt:', error);
    console.error('Error stack:', (error as Error).stack);
    try {
      printWindow.close();
    } catch (closeError) {
      console.error('Could not close print window:', closeError);
    }
    (window as any).showToast?.('Error generating receipt. Check console for details.', 'error');
  }
}

// Listen for product updates
function handleStorageChange(e: StorageEvent) {
  if (e.key === 'product_updated' || e.key === 'product_created') {
    fetchProducts();
  }
}

onMounted(async () => {
  await fetchProducts();
  window.addEventListener('storage', handleStorageChange);
  
  // Check for payment callback
  const paymentStatus = route.query.payment;
  if (paymentStatus === 'success') {
    handleOnlinePaymentSuccess();
  } else if (paymentStatus === 'failed') {
    (window as any).showToast?.('Payment was cancelled or failed', 'error');
    // Clean up localStorage
    localStorage.removeItem('tt_pos_pending_payment');
  }
});

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange);
});

async function handleOnlinePaymentSuccess() {
  try {
    const pendingData = localStorage.getItem('tt_pos_pending_payment');
    if (!pendingData) {
      (window as any).showToast?.('Payment successful!', 'success');
      return;
    }

    const { orderId, sourceId, paymentMethod, orderData } = JSON.parse(pendingData);
    const paymentTypeLabel = paymentMethod === 'gcash' ? 'GCash' : paymentMethod === 'card' ? 'Card' : 'Online';
    
    // Check payment status
    const statusResponse = await apiClient.get(`/api/payments/check-source/${sourceId}`);
    console.log('Payment status:', statusResponse.data);

    if (statusResponse.data.paid || statusResponse.data.status === 'chargeable') {
      // Payment successful - update order status
      await apiClient.put(`/api/orders/${orderId}`, {
        payment_status: 'paid',
        status: 'completed'
      });

      // Fetch the complete order details
      const orderResponse = await apiClient.get(`/api/orders/${orderId}`);
      console.log('Order details:', orderResponse.data);

      // Ensure items have the correct field names for receipt printing
      const items = (orderResponse.data.items || orderData.items || []).map((item: any) => ({
        ...item,
        product_name: item.product_name || item.name || 'Unknown Product',
        quantity: item.quantity || 0,
        price: item.price || 0,
        subtotal: item.subtotal || 0
      }));

      // Prepare receipt data
      currentReceipt.value = {
        ...orderResponse.data,
        items: items,
        amount_received: orderResponse.data.total,
        change: 0,
        payment_method: paymentMethod
      };

      console.log('Receipt data prepared:', currentReceipt.value);
      console.log('Receipt items:', currentReceipt.value.items);

      (window as any).showToast?.(`${paymentTypeLabel} payment successful! Order completed.`, 'success');
      
      // Show receipt modal
      showReceiptModal.value = true;
      
      // Clear pending payment data
      localStorage.removeItem('tt_pos_pending_payment');
      
      // Refresh products to show updated stock
      await fetchProducts();
      
      // Show receipt modal
      showReceiptModal.value = true;
      
      // Clear URL query parameters
      window.history.replaceState({}, '', '/admin/pos');
    } else {
      (window as any).showToast?.('Payment verification pending...', 'warning');
    }
  } catch (error) {
    console.error('Error handling payment success:', error);
    (window as any).showToast?.('Payment processed, but verification failed', 'warning');
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
    <!-- Header -->
    <div class="mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl shadow-2xl p-8 text-white">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-4xl font-extrabold mb-2 flex items-center gap-3">
            <ShoppingCart class="w-10 h-10" />
            Point of Sale System
          </h1>
          <p class="text-blue-100 text-lg">Fast & secure in-store transaction processing</p>
        </div>
        <div class="text-right">
          <div class="text-sm text-blue-200 mb-1">Current Session</div>
          <div class="text-2xl font-bold">{{ new Date().toLocaleTimeString() }}</div>
          <div class="text-sm text-blue-200">{{ new Date().toLocaleDateString() }}</div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-600 mt-6 text-lg font-medium">Loading products...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="max-w-2xl mx-auto">
      <div class="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 rounded-2xl p-8 shadow-lg">
        <div class="flex items-center gap-4 mb-4">
          <div class="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
            <X class="w-6 h-6 text-white" />
          </div>
          <h2 class="text-2xl font-bold text-red-800">Failed to Load Products</h2>
        </div>
        <p class="text-red-700 mb-6">{{ error }}</p>
        <button @click="fetchProducts" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all">
          🔄 Retry Loading
        </button>
      </div>
    </div>

    <!-- Main POS Interface -->
    <div v-else class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <!-- Left: Products Section -->
      <div class="xl:col-span-2 space-y-6">
        <!-- Search & Barcode -->
        <div class="bg-white rounded-3xl shadow-xl p-6 border-2 border-gray-100">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Search -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Search class="w-4 h-4 text-blue-600" />
                Search Products
              </label>
              <div class="relative">
                <input 
                  v-model="searchQuery" 
                  placeholder="Name, SKU, or Brand..." 
                  class="w-full px-4 py-3 pl-11 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                />
                <Search class="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </div>
            
            <!-- Barcode Scanner -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Scan class="w-4 h-4 text-blue-600" />
                Barcode Scanner
              </label>
              <div class="relative">
                <input 
                  v-model="barcodeInput"
                  @keyup.enter="handleBarcodeInput"
                  placeholder="Scan or enter barcode..."
                  class="w-full px-4 py-3 pl-11 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                />
                <Scan class="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          </div>
          
          <!-- Category Filter -->
          <div class="mt-4">
            <div class="flex flex-wrap gap-2">
              <button 
                v-for="cat in categories" 
                :key="cat"
                @click="selectedCategory = cat"
                :class="[
                  'px-4 py-2 rounded-xl font-medium transition-all',
                  selectedCategory === cat 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                ]"
              >
                {{ cat === 'all' ? 'All Products' : cat }}
              </button>
            </div>
          </div>
        </div>

        <!-- Products Grid -->
        <div class="bg-white rounded-3xl shadow-xl p-6 border-2 border-gray-100">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-xl font-bold text-gray-900">Available Products</h2>
            <span class="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
              {{ filteredProducts.length }} items
            </span>
          </div>
          
          <div v-if="filteredProducts.length === 0" class="text-center py-12">
            <div class="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Search class="w-10 h-10 text-gray-400" />
            </div>
            <p class="text-gray-600 text-lg">No products found</p>
          </div>
          
          <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[600px] overflow-y-auto pr-2">
            <div 
              v-for="product in filteredProducts" 
              :key="product.id"
              @click="addToCart(product)"
              :class="[
                'bg-gradient-to-br from-white to-gray-50 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer',
                product.stock > 0 
                  ? 'border-gray-200 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1' 
                  : 'border-gray-100 opacity-50 cursor-not-allowed'
              ]"
            >
              <div class="relative h-32 bg-gradient-to-br from-gray-100 to-gray-200">
                <img 
                  :src="product.image || 'https://via.placeholder.com/150'" 
                  :alt="product.name"
                  class="w-full h-full object-cover"
                />
                <div :class="[
                  'absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold',
                  product.stock > 10 ? 'bg-green-500 text-white' : 
                  product.stock > 0 ? 'bg-orange-500 text-white' : 
                  'bg-red-500 text-white'
                ]">
                  {{ product.stock > 0 ? `Stock: ${product.stock}` : 'Out of Stock' }}
                </div>
              </div>
              <div class="p-3">
                <p class="text-xs text-gray-500 mb-1">{{ product.category }}</p>
                <h4 class="font-bold text-sm text-gray-900 line-clamp-2 mb-2">{{ product.name }}</h4>
                <div class="flex items-center justify-between">
                  <span class="text-lg font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    ₱{{ Number(product.price).toLocaleString() }}
                  </span>
                  <Plus :class="['w-6 h-6 p-1 rounded-full', product.stock > 0 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-500']" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Cart & Checkout -->
      <div class="xl:col-span-1">
        <div class="bg-white rounded-3xl shadow-2xl border-2 border-gray-100 sticky top-6">
          <!-- Cart Header -->
          <div class="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-t-3xl text-white">
            <div class="flex items-center justify-between mb-2">
              <h2 class="text-2xl font-bold flex items-center gap-2">
                <ShoppingCart class="w-6 h-6" />
                Cart
              </h2>
              <span class="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-bold">
                {{ cart.length }} items
              </span>
            </div>
          </div>

          <!-- Cart Items -->
          <div class="p-6 max-h-[400px] overflow-y-auto">
            <div v-if="cart.length === 0" class="text-center py-12">
              <ShoppingCart class="w-16 h-16 mx-auto text-gray-300 mb-3" />
              <p class="text-gray-500">Cart is empty</p>
              <p class="text-sm text-gray-400 mt-1">Add products to begin</p>
            </div>
            
            <div v-else class="space-y-3">
              <div 
                v-for="item in cart" 
                :key="item.product.id"
                class="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-4 border-2 border-gray-200"
              >
                <div class="flex items-start gap-3 mb-3">
                  <img :src="item.product.image" class="w-16 h-16 object-cover rounded-xl" :alt="item.product.name" />
                  <div class="flex-1 min-w-0">
                    <h4 class="font-bold text-gray-900 text-sm mb-1 line-clamp-2">{{ item.product.name }}</h4>
                    <p class="text-sm font-semibold text-blue-600">₱{{ Number(item.product.price).toLocaleString() }}</p>
                  </div>
                  <button @click="removeFromCart(item.product.id)" class="text-red-500 hover:text-red-700 p-1">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
                
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <button 
                      @click="updateQuantity(item.product.id, item.quantity - 1)"
                      class="w-8 h-8 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-all"
                    >
                      <Minus class="w-4 h-4" />
                    </button>
                    <input 
                      :value="item.quantity"
                      @input="(e) => updateQuantity(item.product.id, Number((e.target as HTMLInputElement).value))"
                      type="number"
                      min="1"
                      :max="item.product.stock"
                      class="w-16 px-2 py-1 text-center border-2 border-gray-300 rounded-lg font-bold"
                    />
                    <button 
                      @click="updateQuantity(item.product.id, item.quantity + 1)"
                      class="w-8 h-8 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-all"
                    >
                      <Plus class="w-4 h-4" />
                    </button>
                  </div>
                  <div class="text-right">
                    <p class="text-xs text-gray-500">Subtotal</p>
                    <p class="text-lg font-extrabold text-gray-900">
                      ₱{{ ((item.product.price * item.quantity) * (1 - item.discount / 100)).toLocaleString(undefined, {minimumFractionDigits: 2}) }}
                    </p>
                  </div>
                </div>
                
                <!-- Item Discount -->
                <div class="mt-3 pt-3 border-t border-gray-200">
                  <label class="flex items-center gap-2 text-xs font-semibold text-gray-700 mb-2">
                    <Percent class="w-3 h-3" />
                    Item Discount
                  </label>
                  <input 
                    :value="item.discount"
                    @input="(e) => setItemDiscount(item.product.id, Number((e.target as HTMLInputElement).value))"
                    type="number"
                    min="0"
                    max="100"
                    class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm"
                    placeholder="0%"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Customer Info -->
          <div v-if="cart.length > 0" class="px-6 pb-4 space-y-3">
            <div>
              <label class="flex items-center gap-2 text-xs font-semibold text-gray-700 mb-2">
                <User class="w-3 h-3" />
                Customer Name (Optional)
              </label>
              <input 
                v-model="customerName"
                placeholder="Walk-in Customer"
                class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm"
              />
            </div>
            
            <div>
              <label class="flex items-center gap-2 text-xs font-semibold text-gray-700 mb-2">
                <Percent class="w-3 h-3" />
                Global Discount (%)
              </label>
              <input 
                v-model.number="discountPercent"
                type="number"
                min="0"
                max="100"
                class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm"
                placeholder="0%"
              />
            </div>
          </div>

          <!-- Total Summary -->
          <div v-if="cart.length > 0" class="px-6 pb-6">
            <div class="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Subtotal</span>
                <span class="font-semibold">₱{{ subtotal.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div v-if="globalDiscount > 0" class="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span class="font-semibold">-₱{{ globalDiscount.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Tax (12%)</span>
                <span class="font-semibold">₱{{ tax.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
              <div class="border-t-2 border-blue-200 pt-2 flex justify-between">
                <span class="text-lg font-bold text-gray-900">TOTAL</span>
                <span class="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  ₱{{ total.toLocaleString(undefined, {minimumFractionDigits: 2}) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div v-if="cart.length > 0" class="px-6 pb-6 space-y-3">
            <button 
              @click="openPaymentModal"
              class="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <CreditCard class="w-5 h-5" />
              Process Payment
            </button>
            <button 
              @click="clearCart"
              class="w-full py-3 bg-white border-2 border-gray-300 hover:border-red-500 text-gray-700 hover:text-red-600 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Trash2 class="w-4 h-4" />
              Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Payment Modal -->
    <div v-if="showPaymentModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="bg-gradient-to-r from-green-600 to-emerald-600 p-6 rounded-t-3xl text-white">
          <div class="flex items-center justify-between">
            <h2 class="text-3xl font-bold flex items-center gap-3">
              <CreditCard class="w-8 h-8" />
              Process Payment
            </h2>
            <button @click="closePaymentModal" class="p-2 hover:bg-white/20 rounded-full transition-all">
              <X class="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <div class="p-8 space-y-6">
          <!-- Payment Method -->
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-3">Payment Method</label>
            <div class="grid grid-cols-3 gap-3">
              <button 
                @click="paymentMethod = 'cash'"
                :class="[
                  'p-4 rounded-xl border-2 transition-all',
                  paymentMethod === 'cash' 
                    ? 'border-green-500 bg-green-50 text-green-700' 
                    : 'border-gray-300 hover:border-green-300'
                ]"
              >
                <Banknote class="w-8 h-8 mx-auto mb-2" />
                <p class="font-bold text-sm">Cash</p>
              </button>
              <button 
                @click="paymentMethod = 'card'"
                :class="[
                  'p-4 rounded-xl border-2 transition-all',
                  paymentMethod === 'card' 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-gray-300 hover:border-blue-300'
                ]"
              >
                <CreditCard class="w-8 h-8 mx-auto mb-2" />
                <p class="font-bold text-sm">Card</p>
              </button>
              <button 
                @click="paymentMethod = 'gcash'"
                :class="[
                  'p-4 rounded-xl border-2 transition-all',
                  paymentMethod === 'gcash' 
                    ? 'border-purple-500 bg-purple-50 text-purple-700' 
                    : 'border-gray-300 hover:border-purple-300'
                ]"
              >
                <Smartphone class="w-8 h-8 mx-auto mb-2" />
                <p class="font-bold text-sm">GCash</p>
              </button>
            </div>
          </div>

          <!-- Amount Summary -->
          <div class="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-6">
            <div class="space-y-3">
              <div class="flex justify-between text-lg">
                <span class="font-semibold text-gray-700">Total Amount</span>
                <span class="text-2xl font-extrabold text-blue-600">₱{{ total.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
            </div>
          </div>

          <!-- Cash Payment Fields -->
          <div v-if="paymentMethod === 'cash'">
            <label class="block text-sm font-bold text-gray-700 mb-2">Amount Received</label>
            <input 
              v-model.number="amountReceived"
              type="number"
              step="0.01"
              :min="total"
              class="w-full px-4 py-4 border-2 border-gray-300 rounded-xl text-xl font-bold focus:border-green-500 focus:ring-4 focus:ring-green-100"
              placeholder="0.00"
            />
            <div v-if="amountReceived >= total" class="mt-4 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
              <div class="flex justify-between items-center">
                <span class="text-lg font-bold text-green-700">Change</span>
                <span class="text-2xl font-extrabold text-green-600">₱{{ changeAmount.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</span>
              </div>
            </div>
          </div>
          
          <!-- Card Payment Info -->
          <div v-if="paymentMethod === 'card'" class="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
            <div class="flex items-start gap-3">
              <CreditCard class="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <p class="font-bold text-blue-900 mb-1">Card Terminal Payment</p>
                <p class="text-sm text-blue-700">Please process the card payment using your physical card terminal. Once approved, click "Complete Transaction" below.</p>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Notes (Optional)</label>
            <textarea 
              v-model="notes"
              rows="3"
              class="w-full px-4 py-3 border-2 border-gray-300 rounded-xl resize-none"
              placeholder="Add any notes for this transaction..."
            ></textarea>
          </div>

          <!-- Actions -->
          <div class="flex gap-3">
            <button 
              @click="processPayment"
              :disabled="paymentMethod === 'cash' && amountReceived < total"
              class="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
            >
              {{ paymentMethod === 'gcash' ? 'Pay with GCash' : 'Complete Transaction' }}
            </button>
            <button 
              @click="closePaymentModal"
              class="px-6 py-4 bg-white border-2 border-gray-300 hover:border-red-500 text-gray-700 hover:text-red-600 font-bold rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Modal -->
    <div v-if="showReceiptModal && currentReceipt" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl shadow-2xl max-w-md w-full">
        <div class="bg-gradient-to-r from-green-600 to-emerald-600 p-6 rounded-t-3xl text-white text-center">
          <div class="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
            <Receipt class="w-10 h-10" />
          </div>
          <h2 class="text-3xl font-bold mb-2">Payment Successful!</h2>
          <p class="text-green-100">Transaction completed</p>
        </div>
        
        <div class="p-8 text-center space-y-4">
          <div class="bg-gray-50 rounded-2xl p-4">
            <p class="text-sm text-gray-600 mb-1">Order Number</p>
            <p class="text-2xl font-bold text-gray-900">{{ currentReceipt.order_code }}</p>
          </div>
          
          <div class="bg-blue-50 rounded-2xl p-4">
            <p class="text-sm text-gray-600 mb-1">Total Amount</p>
            <p class="text-3xl font-extrabold text-blue-600">₱{{ currentReceipt.total.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</p>
          </div>
          
          <div v-if="currentReceipt.change > 0" class="bg-green-50 rounded-2xl p-4">
            <p class="text-sm text-gray-600 mb-1">Change</p>
            <p class="text-2xl font-bold text-green-600">₱{{ currentReceipt.change.toLocaleString(undefined, {minimumFractionDigits: 2}) }}</p>
          </div>
          
          <div class="flex gap-3">
            <button 
              @click="printReceipt(currentReceipt)"
              class="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Receipt class="w-5 h-5" />
              Print Receipt
            </button>
            <button 
              @click="showReceiptModal = false"
              class="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
