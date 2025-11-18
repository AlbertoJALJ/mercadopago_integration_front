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
      
      const checkout = mp.checkout({
        preference: {
          id: response.preference_id
        },
        autoOpen: true
      });

      // Cuando se cierra el modal, ir a verificar el pago
      // El usuario puede cerrar el modal después de pagar o cancelar
      checkout.on('close', () => {
        console.log('🚪 Modal cerrado, verificando pago...');
        router.push(`/payment-status?order_id=${response.order_id}`);
      });

      setLoading(false);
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h2>
          <p className="text-gray-600 mb-6">Agrega algunos productos para continuar</p>
          <Link
            href="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Ver Productos
          </Link>
        </div>
      </div>
    );
  }

  const total = getCartTotal(cart);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Carrito de Compras</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Lista de productos */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.product.id}
              className="bg-white rounded-lg shadow-sm p-4 flex gap-4"
            >
              {item.product.image_url && (
                <div className="relative w-24 h-24 flex-shrink-0">
                  <Image
                    src={item.product.image_url}
                    alt={item.product.name}
                    fill
                    className="object-cover rounded"
                  />
                </div>
              )}

              <div className="flex-1">
                <h3 className="font-semibold text-lg">{item.product.name}</h3>
                <p className="text-gray-600 text-sm">${parseFloat(item.product.price).toFixed(2)}</p>
                
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="w-12 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between">
                <button
                  onClick={() => removeItem(item.product.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <p className="font-bold text-lg">
                  ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen y checkout */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Resumen</h2>
            
            <div className="flex justify-between text-lg font-bold mb-6 pt-4 border-t">
              <span>Total:</span>
              <span className="text-blue-600">${total.toFixed(2)}</span>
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
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="juan@email.com"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                {loading ? 'Procesando...' : 'Proceder al Pago'}
              </button>
            </form>

            <p className="text-xs text-gray-500 text-center mt-4">
              Serás redirigido a MercadoPago para completar el pago
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
