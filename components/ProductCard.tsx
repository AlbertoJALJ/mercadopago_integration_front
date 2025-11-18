'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import { Product } from '@/types';
import { getCart, saveCart } from '@/lib/cart';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const handleAddToCart = () => {
    setAdding(true);
    
    const cart = getCart();
    const existingItem = cart.find(item => item.product.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ product, quantity });
    }
    
    saveCart(cart);
    
    // Disparar evento para actualizar el header
    window.dispatchEvent(new Event('cart-updated'));
    
    setTimeout(() => {
      setAdding(false);
      setQuantity(1);
    }, 500);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-all overflow-hidden group">
      {product.image_url && (
        <div className="relative h-56 w-full bg-white p-4">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-contain group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {product.stock < 5 && product.stock > 0 && (
            <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
              ¡Últimas unidades!
            </div>
          )}
        </div>
      )}
      
      <div className="p-4">
        <h3 className="font-medium text-sm text-gray-900 mb-2 line-clamp-2 hover:text-amber-600 cursor-pointer">
          {product.name}
        </h3>
        
        {product.description && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>
        )}
        
        {/* Rating stars - placeholder */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex text-amber-400 text-sm">
            {'★★★★☆'}
          </div>
          <span className="text-xs text-gray-500">(127)</span>
        </div>
        
        <div className="mb-3">
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-gray-500">$</span>
            <span className="text-2xl font-bold text-gray-900">
              {parseFloat(product.price).toFixed(2).split('.')[0]}
            </span>
            <span className="text-sm text-gray-500">
              .{parseFloat(product.price).toFixed(2).split('.')[1]}
            </span>
          </div>
          {product.stock > 0 && product.stock < 10 && (
            <p className="text-xs text-red-700 font-medium mt-1">
              Solo quedan {product.stock} en stock
            </p>
          )}
          {product.stock >= 10 && (
            <p className="text-xs text-green-700 font-medium mt-1">
              En stock
            </p>
          )}
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center border border-gray-300 rounded overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-1 hover:bg-gray-100 transition-colors text-sm"
                aria-label="Disminuir cantidad"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-3 py-1 text-sm font-medium bg-gray-50">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="px-3 py-1 hover:bg-gray-100 transition-colors text-sm"
                disabled={quantity >= product.stock}
                aria-label="Aumentar cantidad"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
          
          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
            className="w-full bg-amber-400 hover:bg-amber-500 text-gray-900 py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium text-sm shadow-sm"
          >
            <ShoppingCart className="w-4 h-4" />
            {adding ? '¡Agregado!' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  );
}
