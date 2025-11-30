import type { Product } from '../types/product';

// User interface for authentication
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'customer' | 'cashier';
  phone?: string;
  avatar?: string;
}

// Mock users for demo authentication
export const mockUsers: User[] = [
  {
    id: 'U001',
    email: 'admin@techtrack.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    phone: '+63 912 345 6789',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'
  },
  {
    id: 'U002',
    email: 'cashier@techtrack.com',
    password: 'cashier123',
    name: 'John Cashier',
    role: 'cashier',
    phone: '+63 912 345 6790',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John'
  },
  {
    id: 'U003',
    email: 'maria@techtrack.com',
    password: 'cashier123',
    name: 'Maria Santos',
    role: 'cashier',
    phone: '+63 912 345 6791',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria'
  },
  {
    id: 'U004',
    email: 'customer@email.com',
    password: 'customer123',
    name: 'Customer User',
    role: 'customer',
    phone: '+63 912 345 6792',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Customer'
  },
  {
    id: 'U005',
    email: 'emma@email.com',
    password: 'customer123',
    name: 'Emma Wilson',
    role: 'customer',
    phone: '+63 912 345 6793',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma'
  }
];

export const mockProducts: Product[] = [
  {
    id: 'P001',
    name: 'Dell XPS 15 Laptop',
    price: 1499.99,
    stock: 8,
    category: 'Laptops',
    supplier: 'Dell Inc.',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400',
    description: 'High-performance laptop with 15.6" 4K display, Intel i7, 16GB RAM, 512GB SSD',
    specs: {
      Processor: 'Intel Core i7-11800H',
      RAM: '16GB DDR4',
      Storage: '512GB NVMe SSD',
      Display: '15.6" 4K UHD',
      Graphics: 'NVIDIA GTX 1650 Ti'
    }
  },
  {
    id: 'P002',
    name: 'iPhone 14 Pro',
    price: 999.99,
    stock: 15,
    category: 'Smartphones',
    supplier: 'Apple Inc.',
    image: 'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=400',
    description: 'Latest iPhone with A16 Bionic chip, 128GB storage, Pro camera system',
    specs: {
      Processor: 'A16 Bionic',
      Storage: '128GB',
      Display: '6.1" Super Retina XDR',
      Camera: '48MP Main + 12MP Ultra Wide',
      Battery: 'All-day battery life'
    }
  },
  {
    id: 'P003',
    name: 'Samsung 27" Monitor',
    price: 349.99,
    stock: 3,
    category: 'Monitors',
    supplier: 'Samsung Electronics',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400',
    description: '27" QHD monitor with 144Hz refresh rate, perfect for gaming and productivity',
    specs: {
      Size: '27 inches',
      Resolution: '2560 x 1440 (QHD)',
      'Refresh Rate': '144Hz',
      'Response Time': '1ms',
      'Panel Type': 'IPS'
    }
  },
  {
    id: 'P004',
    name: 'Logitech MX Master 3',
    price: 99.99,
    stock: 25,
    category: 'Accessories',
    supplier: 'Logitech',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
    description: 'Advanced wireless mouse with precision scrolling and customizable buttons',
    specs: {
      Connectivity: 'Bluetooth + USB Receiver',
      'Battery Life': 'Up to 70 days',
      DPI: 'Up to 4000',
      Buttons: '7 customizable',
      Weight: '141g'
    }
  },
  {
    id: 'P005',
    name: 'Sony WH-1000XM5',
    price: 399.99,
    stock: 12,
    category: 'Audio',
    supplier: 'Sony Corporation',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400',
    description: 'Industry-leading noise canceling headphones with exceptional sound quality',
    specs: {
      Type: 'Over-ear wireless',
      'Noise Cancelling': 'Yes (Advanced)',
      'Battery Life': 'Up to 30 hours',
      Connectivity: 'Bluetooth 5.2',
      'Driver Size': '30mm'
    }
  },
  {
    id: 'P006',
    name: 'iPad Air 5th Gen',
    price: 599.99,
    stock: 2,
    category: 'Tablets',
    supplier: 'Apple Inc.',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400',
    description: 'Powerful tablet with M1 chip, 10.9" Liquid Retina display, 64GB storage',
    specs: {
      Processor: 'Apple M1',
      Display: '10.9" Liquid Retina',
      Storage: '64GB',
      Camera: '12MP Wide',
      Connectivity: 'Wi-Fi 6'
    }
  },
  {
    id: 'P007',
    name: 'Mechanical Keyboard RGB',
    price: 129.99,
    stock: 18,
    category: 'Accessories',
    supplier: 'Corsair',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    description: 'Gaming mechanical keyboard with RGB backlighting and Cherry MX switches',
    specs: {
      'Switch Type': 'Cherry MX Red',
      Backlighting: 'RGB Per-key',
      Connectivity: 'Wired USB-C',
      Layout: 'Full-size (104 keys)',
      Frame: 'Aluminum'
    }
  },
  {
    id: 'P008',
    name: 'Samsung Galaxy Watch 5',
    price: 279.99,
    stock: 10,
    category: 'Wearables',
    supplier: 'Samsung Electronics',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400',
    description: 'Advanced smartwatch with health tracking, GPS, and long battery life',
    specs: {
      Display: '1.4" Super AMOLED',
      Battery: 'Up to 50 hours',
      Sensors: 'Heart rate, SpO2, GPS',
      Connectivity: 'Bluetooth, Wi-Fi',
      'Water Resistance': '5ATM + IP68'
    }
  }
];

export const salesData = [
  { name: 'Mon', sales: 4200, profit: 1260 },
  { name: 'Tue', sales: 3800, profit: 1140 },
  { name: 'Wed', sales: 5100, profit: 1530 },
  { name: 'Thu', sales: 4600, profit: 1380 },
  { name: 'Fri', sales: 6200, profit: 1860 },
  { name: 'Sat', sales: 7500, profit: 2250 },
  { name: 'Sun', sales: 5800, profit: 1740 }
];

export const categoryData = [
  { name: 'Laptops', value: 35, sales: 12450 },
  { name: 'Smartphones', value: 28, sales: 9980 },
  { name: 'Accessories', value: 20, sales: 7120 },
  { name: 'Audio', value: 10, sales: 3560 },
  { name: 'Others', value: 7, sales: 2490 }
];

// Basic order + customer mock data for domain stores
// Normally these would be normalized and generated from a backend.

export interface OrderItem {
  productId: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number; // precalculated for simplicity
  createdAt: string; // ISO date
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  joinedAt: string; // ISO date
}

export const mockCustomers: CustomerRecord[] = [
  {
    id: 'C001',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 (555) 123-4567',
    ordersCount: 5,
    totalSpent: 3299.95,
    joinedAt: '2025-07-14'
  },
  {
    id: 'C002',
    name: 'Emma Wilson',
    email: 'emma.wilson@email.com',
    phone: '+1 (555) 234-5678',
    ordersCount: 3,
    totalSpent: 2149.97,
    joinedAt: '2025-08-02'
  },
  {
    id: 'C003',
    name: 'Carlos Reyes',
    email: 'carlos.reyes@email.com',
    phone: '+63 912 345 6789',
    ordersCount: 4,
    totalSpent: 1899.50,
    joinedAt: '2025-09-10'
  },
  {
    id: 'C004',
    name: 'Alicia Tan',
    email: 'alicia.tan@email.com',
    phone: '+63 917 222 3344',
    ordersCount: 2,
    totalSpent: 999.99,
    joinedAt: '2025-10-01'
  }
];

export const mockOrders: OrderRecord[] = [
  {
    id: 'ORD001',
    customerId: 'C001',
    items: [ { productId: 'P001', quantity: 1 }, { productId: 'P004', quantity: 1 } ],
    status: 'delivered',
    total: 1499.99 + 99.99,
    createdAt: '2025-10-22'
  },
  {
    id: 'ORD002',
    customerId: 'C002',
    items: [ { productId: 'P002', quantity: 1 } ],
    status: 'processing',
    total: 999.99,
    createdAt: '2025-10-22'
  },
  {
    id: 'ORD003',
    customerId: 'C003',
    items: [ { productId: 'P003', quantity: 1 }, { productId: 'P007', quantity: 1 } ],
    status: 'pending',
    total: 349.99 + 129.99,
    createdAt: '2025-10-23'
  },
  {
    id: 'ORD004',
    customerId: 'C004',
    items: [ { productId: 'P008', quantity: 1 } ],
    status: 'shipped',
    total: 279.99,
    createdAt: '2025-10-24'
  }
];
