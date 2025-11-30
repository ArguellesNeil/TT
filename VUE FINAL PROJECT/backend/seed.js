require('dotenv').config();
const pool = require('./db');

const products = [
  // Desktop PCs
  {
    name: 'Gaming Desktop RTX 4060',
    sku: 'DESK-001',
    category: 'Desktop',
    brand: 'TechBuild',
    description: 'High-performance gaming desktop with RTX 4060, Intel i5-13400F, 16GB RAM, 512GB NVMe SSD',
    price: 65999,
    stock: 12,
    featured: 1,
    is_new: 1,
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400'
  },
  {
    name: 'Workstation Pro i9',
    sku: 'DESK-002',
    category: 'Desktop',
    brand: 'ProTech',
    description: 'Professional workstation with Intel i9-13900K, 32GB RAM, RTX 4070, 1TB NVMe SSD',
    price: 89999,
    stock: 5,
    featured: 1,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400'
  },
  
  // Laptops
  {
    name: 'Gaming Laptop ROG',
    sku: 'LAP-001',
    category: 'Laptop',
    brand: 'ASUS',
    description: 'ASUS ROG Strix G16 - Intel i7-13650HX, RTX 4060, 16GB RAM, 512GB SSD, 16" 165Hz',
    price: 85999,
    stock: 8,
    featured: 1,
    is_new: 1,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400'
  },
  {
    name: 'Business Ultrabook',
    sku: 'LAP-002',
    category: 'Laptop',
    brand: 'Dell',
    description: 'Dell XPS 13 - Intel i7-1355U, 16GB RAM, 512GB SSD, 13.4" FHD+',
    price: 45999,
    stock: 15,
    featured: 1,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400'
  },
  
  // Accessories - Top Sellers
  {
    name: 'Mechanical RGB Keyboard',
    sku: 'ACC-001',
    category: 'Accessories',
    brand: 'Corsair',
    description: 'Corsair K70 RGB - Cherry MX Red switches, RGB lighting, aluminum frame',
    price: 3499,
    stock: 45,
    featured: 1,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400'
  },
  {
    name: 'Gaming Mouse Pro',
    sku: 'ACC-002',
    category: 'Accessories',
    brand: 'Logitech',
    description: 'Logitech G502 HERO - 25K DPI sensor, 11 programmable buttons, RGB',
    price: 2199,
    stock: 62,
    featured: 1,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'
  },
  {
    name: '27" Gaming Monitor',
    sku: 'MON-001',
    category: 'Monitors',
    brand: 'Samsung',
    description: 'Samsung Odyssey G5 - 27" WQHD, 144Hz, 1ms response, HDR10',
    price: 12999,
    stock: 18,
    featured: 1,
    is_new: 1,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400'
  },
  {
    name: 'Gaming Headset RGB',
    sku: 'ACC-003',
    category: 'Audio',
    brand: 'HyperX',
    description: 'HyperX Cloud II - 7.1 surround sound, memory foam, RGB lighting',
    price: 4299,
    stock: 34,
    featured: 1,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1677086813101-496781a0f327?w=400'
  },
  
  // Additional Products
  {
    name: 'Wireless Gaming Mouse',
    sku: 'ACC-004',
    category: 'Accessories',
    brand: 'Razer',
    description: 'Razer DeathAdder V3 Pro - Wireless, 30K DPI, 90-hour battery',
    price: 5499,
    stock: 28,
    featured: 0,
    is_new: 1,
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400'
  },
  {
    name: 'RGB Mousepad Extended',
    sku: 'ACC-005',
    category: 'Accessories',
    brand: 'SteelSeries',
    description: 'SteelSeries QcK Prism XL - RGB lighting, micro-textured surface',
    price: 1899,
    stock: 52,
    featured: 0,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400'
  },
  {
    name: 'Webcam 1080p',
    sku: 'ACC-006',
    category: 'Accessories',
    brand: 'Logitech',
    description: 'Logitech C920 HD Pro - 1080p video, stereo audio, auto-focus',
    price: 3799,
    stock: 36,
    featured: 0,
    is_new: 0,
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400'
  },
  {
    name: 'Gaming Chair Ergonomic',
    sku: 'FUR-001',
    category: 'Furniture',
    brand: 'SecretLab',
    description: 'SecretLab Titan Evo - Ergonomic design, lumbar support, 4D armrests',
    price: 22999,
    stock: 8,
    featured: 0,
    is_new: 1,
    image: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=400'
  }
];

async function seedDatabase() {
  console.log('🌱 Starting database seed...');
  
  try {
    // Clear existing products and images
    console.log('Clearing existing data...');
    await pool.execute('DELETE FROM product_images WHERE product_id >= 104');
    await pool.execute('DELETE FROM products WHERE id >= 104');
    
    // Insert products
    console.log('Inserting products...');
    for (const product of products) {
      const [result] = await pool.execute(
        `INSERT INTO products (name, sku, category, brand, description, price, stock, featured, is_new, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          product.name,
          product.sku,
          product.category,
          product.brand,
          product.description,
          product.price,
          product.stock,
          product.featured,
          product.is_new
        ]
      );
      
      // Insert product image
      await pool.execute(
        'INSERT INTO product_images (product_id, image_url, is_main) VALUES (?, ?, 1)',
        [result.insertId, product.image]
      );
      
      console.log(`✅ Added: ${product.name}`);
    }
    
    console.log('\n✨ Database seeded successfully!');
    console.log(`📦 Total products added: ${products.length}`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await pool.end();
  }
}

seedDatabase();
