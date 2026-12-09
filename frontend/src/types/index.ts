export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  category: string;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface ProductPayload {
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock: number;
}

export interface CategorySummary {
  name: string;
  count: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_category: string | null;
  product_image: string | null;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string | null;
  shipping_address: string | null;
  notes: string | null;
  total_items: number;
  total_amount: number;
  status: string;
  items_count?: number;
  items?: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CheckoutPayload {
  customer_name: string;
  customer_email?: string;
  shipping_address?: string;
  notes?: string;
  items: {
    product_id: number;
    quantity: number;
  }[];
}

export interface ApiErrorData {
  message: string;
  errors?: Record<string, string[]>;
}
