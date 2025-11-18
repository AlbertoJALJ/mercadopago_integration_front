import { getProducts } from '@/lib/api';
import ProductGrid from '@/components/ProductGrid';
import { Tag, Truck, Shield } from 'lucide-react';

export const dynamic = 'force-dynamic'; // Siempre fetch datos frescos

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Banner promocional */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Tag className="w-8 h-8 text-amber-500" />
              <div>
                <h2 className="text-xl font-bold">Ofertas Especiales</h2>
                <p className="text-sm text-gray-300">Hasta 50% de descuento en productos seleccionados</p>
              </div>
            </div>
            <div className="flex gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-500" />
                <span>Envío gratis</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-500" />
                <span>Compra segura</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de productos */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Productos Destacados
          </h1>
        </div>
        
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
