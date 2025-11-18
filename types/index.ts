export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CreateOrderRequest {
  customer_name: string;
  customer_email: string;
  items: {
    product_id: number;
    quantity: number;
  }[];
}

export interface CreateOrderResponse {
  order_id: number;
  preference_id: string;
  init_point: string;
}
