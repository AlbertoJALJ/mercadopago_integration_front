'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { CartItem } from '@/types';
import { getCart, saveCart, clearCart, getCartTotal } from '@/lib/cart';
import { createOrder } from '@/lib/api';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCart(getCart());
  }, []);

  const removeItem = (productId: number) => {
    const newCart = cart.filter(item => item.product.id !== productId);
    setCart(newCart);
    saveCart(newCart);
    window.dispatchEvent(new Event('cart-updated'));
  };

  const updateQuantity = (productId: number, newQuantity: number) => {
    const newCart = cart.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.max(1, Math.min(item.product.stock, newQuantity)) };
      }
      return item;
    });
    setCart(newCart);
    saveCart(newCart);
    window.dispatchEvent(new Event('cart-updated'));
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        customer_name: customerName,
        customer_email: customerEmail,
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      };

      const response = await createOrder(orderData);

      // Limpiar carrito
      clearCart();
      window.dispatchEvent(new Event('cart-updated'));

      // Usar SDK de MercadoPago para abrir el checkout
      const mp = new (window as any).MercadoPago(process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY);
      
      mp.checkout({
        preference: {
          id: response.preference_id
        },
        autoOpen: true
      });

      // Redirigir inmediatamente a página de verificación
      // El polling detectará cuando el pago se complete
      router.push(`/payment-status?order_id=${response.order_id}`);
    } catch (error) {
      console.error('Error:', error);
      alert(error instanceof Error ? error.message : 'Error al procesar el pago');
      setLoading(false);
    }
  };

  if (!mounted) {
    return null; // Evitar hydration mismatch
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-lg p-12 text-center">
            <ShoppingBag className="w-20 h-20 mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito de compras está vacío</h2>
            <p className="text-gray-600 mb-6">Explora nuestro catálogo y encuentra productos increíbles</p>
            <Link
              href="/"
              className="inline-block bg-amber-400 hover:bg-amber-500 text-gray-900 px-8 py-3 rounded-lg transition-colors font-medium"
            >
              Continuar Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const total = getCartTotal(cart);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Carrito de Compras</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="bg-white border border-gray-200 rounded-lg p-6 flex gap-6"
              >
                {item.product.image_url && (
                  <div className="relative w-32 h-32 flex-shrink-0 bg-white p-2">
                    <Image
                      src={item.product.image_url}
                      alt={item.product.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="font-medium text-base mb-1 hover:text-amber-600 cursor-pointer">{item.product.name}</h3>
                  <p className="text-green-700 text-sm font-medium mb-2">En stock</p>
                  <p className="text-sm text-gray-600 mb-3">Elegible para envío GRATIS</p>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">Cantidad:</span>
                      <div className="flex items-center border border-gray-300 rounded overflow-hidden bg-white">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="px-3 py-1 hover:bg-gray-100 text-sm"
                        >
                          -
                        </button>
                        <span className="px-4 py-1 text-sm font-medium bg-gray-50">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="px-3 py-1 hover:bg-gray-100 text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-start">
                  <p className="font-bold text-xl text-gray-900">
                    ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen y checkout */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-24">
              <div className="mb-4 pb-4 border-b">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-sm text-gray-600">Subtotal ({cart.reduce((sum, item) => sum + item.quantity, 0)} artículos):</span>
                  <span className="text-xl font-bold text-gray-900">${total.toFixed(2)}</span>
                </div>
              </div>

              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Juan Pérez"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="juan@email.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-400 hover:bg-amber-500 text-gray-900 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm"
                >
                  {loading ? 'Procesando...' : 'Proceder al Pago'}
                </button>
              </form>

              <p className="text-xs text-gray-600 text-center mt-4">
                Pago seguro con MercadoPago
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
