'use client';

import Link from 'next/link';
import { ShoppingCart, Package, Search, Menu } from 'lucide-react';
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
    <header className="sticky top-0 z-50">
      {/* Barra superior - estilo Amazon */}
      <div className="bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
              <div className="bg-white rounded px-2 py-1">
                <span className="text-slate-900 font-black text-xl">TECH</span>
              </div>
              <span className="font-semibold hidden sm:inline">Store</span>
            </Link>

            {/* Barra de búsqueda - placeholder */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="w-full relative">
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  className="w-full px-4 py-2 rounded-l-md border-0 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  readOnly
                />
                <button className="absolute right-0 top-0 h-full px-4 bg-amber-500 hover:bg-amber-600 rounded-r-md transition-colors">
                  <Search className="w-5 h-5 text-slate-900" />
                </button>
              </div>
            </div>

            {/* Navegación */}
            <div className="flex items-center gap-4">
              <Link
                href="/orders"
                className="flex flex-col items-center text-white hover:opacity-80 transition-opacity group"
              >
                <span className="text-xs">Devoluciones</span>
                <span className="text-sm font-bold group-hover:underline">y Pedidos</span>
              </Link>

              <Link
                href="/cart"
                className="flex items-center gap-1 text-white hover:opacity-80 transition-opacity relative"
              >
                <div className="relative">
                  <ShoppingCart className="w-8 h-8" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="text-sm font-bold hidden sm:inline">Carrito</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Barra secundaria con categorías */}
      <div className="bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-10 text-sm">
            <button className="flex items-center gap-1 text-white hover:opacity-80 px-2 py-1">
              <Menu className="w-4 h-4" />
              <span className="font-bold">Todo</span>
            </button>
            <div className="flex items-center gap-6 ml-6 text-white">
              <Link href="/" className="hover:underline">Ofertas del Día</Link>
              <Link href="/" className="hover:underline hidden sm:inline">Lo Más Vendido</Link>
              <Link href="/orders" className="hover:underline hidden md:inline">Mis Pedidos</Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
