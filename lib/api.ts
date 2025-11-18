import { Product, CreateOrderRequest, CreateOrderResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/api/products`, {
    cache: 'no-store', // Siempre obtener datos frescos
  });
  
  if (!res.ok) {
    throw new Error('Error al obtener productos');
  }
  
  return res.json();
}

export async function getProduct(id: number): Promise<Product> {
  const res = await fetch(`${API_URL}/api/products/${id}`, {
    cache: 'no-store',
  });
  
  if (!res.ok) {
    throw new Error('Error al obtener producto');
  }
  
  return res.json();
}

export async function createOrder(data: CreateOrderRequest): Promise<CreateOrderResponse> {
  const res = await fetch(`${API_URL}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Error al crear la orden');
  }
  
  return res.json();
}

export async function getOrders() {
  const res = await fetch(`${API_URL}/api/orders`, {
    cache: 'no-store',
  });
  
  if (!res.ok) {
    throw new Error('Error al obtener pedidos');
  }
  
  return res.json();
}

export async function getOrder(id: number) {
  const res = await fetch(`${API_URL}/api/orders/${id}`, {
    cache: 'no-store',
  });
  
  if (!res.ok) {
    throw new Error('Error al obtener pedido');
  }
  
  return res.json();
}
