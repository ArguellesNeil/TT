export interface Product {
  id: string;
  name: string;
  sku?: string;
  price: number;
  stock: number;
  category: string;
  brand?: string;
  supplier: string;
  image: string;
  description: string;
  specs: Record<string, string>;
}
