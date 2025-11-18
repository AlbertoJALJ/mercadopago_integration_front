'use client';

import Link from 'next/link';
import { ShoppingCart, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCartCount, getCart } from '@/lib/cart';

export default function Header() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Actualizar count inicial
    setCartCount(getCartCount(getCart()));

    // Escuchar cambios en el carrito
    const handleStorage = () => {
      setCartCount(getCartCount(getCart()));
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('cart-updated', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('cart-updated', handleStorage);
    };
  }, []);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            🛍️ Tienda Online
          </Link>
          
          <div className="flex items-center gap-6">
            <Link
              href="/orders"
              className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors"
            >
              <Package className="w-6 h-6" />
              <span className="hidden sm:inline">Pedidos</span>
            </Link>

            <Link
              href="/cart"
              className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors relative"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
              <span className="hidden sm:inline">Carrito</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
