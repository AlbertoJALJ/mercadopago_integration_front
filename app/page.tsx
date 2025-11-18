import { getProducts } from '@/lib/api';
import ProductGrid from '@/components/ProductGrid';

export const dynamic = 'force-dynamic'; // Siempre fetch datos frescos

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Productos Disponibles
        </h1>
        <p className="text-gray-600">
          Explora nuestro catálogo y agrega productos a tu carrito
        </p>
      </div>
      
      <ProductGrid products={products} />
    </div>
  );
}
