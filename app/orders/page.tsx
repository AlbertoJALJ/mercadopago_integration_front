import { getOrders } from '@/lib/api';
import Link from 'next/link';
import { Search, ChevronDown } from 'lucide-react';

interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  total: string;
  status: string;
  payment_status: string | null;
  created_at: string;
}

function getStatusText(status: string, paymentStatus: string | null) {
  if (paymentStatus === 'approved' || status === 'completed') {
    return 'Entregado';
  }
  
  if (paymentStatus === 'rejected' || status === 'cancelled') {
    return 'Cancelado';
  }
  
  return 'Llegando pronto';
}

export default async function OrdersPage() {
  const orders: Order[] = await getOrders();

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-xs text-gray-600">
            <Link href="/" className="hover:text-amber-600">Inicio</Link>
            {' > '}
            <span className="text-gray-900">Mis pedidos</span>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-normal text-gray-900 mb-6">
            Mis pedidos
          </h1>

          {/* Tabs y búsqueda */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="flex gap-6 border-b border-gray-200">
              <button className="pb-2 border-b-2 border-amber-500 text-sm font-medium text-gray-900">
                Pedidos
              </button>
              <button className="pb-2 text-sm text-gray-600 hover:text-gray-900">
                Comprar de nuevo
              </button>
              <button className="pb-2 text-sm text-gray-600 hover:text-gray-900">
                Pendiente de envío
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:flex-none">
                <input
                  type="text"
                  placeholder="Buscar todos los pedidos"
                  className="w-full md:w-64 px-4 py-2 pr-10 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                  readOnly
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              <button className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded text-sm font-medium whitespace-nowrap">
                Buscar pedidos
              </button>
            </div>
          </div>

          {/* Filtro de tiempo */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-700">{orders.length} pedidos realizados en</span>
            <button className="flex items-center gap-1 text-gray-900 hover:text-amber-600">
              últimos 3 meses
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lista de pedidos */}
        {orders.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No tienes pedidos aún
            </h2>
            <p className="text-gray-600 mb-6">
              Explora nuestro catálogo y realiza tu primera compra
            </p>
            <Link
              href="/"
              className="inline-block bg-amber-400 hover:bg-amber-500 text-gray-900 px-6 py-2 rounded font-medium"
            >
              Ver Productos
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-gray-300 rounded-lg overflow-hidden"
              >
                {/* Header del pedido */}
                <div className="bg-gray-100 px-6 py-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-600 uppercase mb-1">Pedido realizado</p>
                    <p className="text-gray-900">
                      {new Date(order.created_at).toLocaleDateString('es-MX', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase mb-1">Total</p>
                    <p className="text-gray-900 font-semibold">
                      ${parseFloat(order.total).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase mb-1">Enviar a</p>
                    <button className="text-gray-900 hover:text-amber-600 flex items-center gap-1">
                      {order.customer_name}
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600 mb-2">
                      PEDIDO N.° {order.id.toString().padStart(8, '0')}
                    </p>
                    <div className="flex gap-2 justify-end">
                      <Link
                        href={`/orders/${order.id}`}
                        className="text-blue-600 hover:text-blue-700 text-xs"
                      >
                        Ver detalles del pedido
                      </Link>
                      <span className="text-gray-300">|</span>
                      <button className="text-blue-600 hover:text-blue-700 text-xs">
                        Factura
                        <ChevronDown className="inline w-3 h-3 ml-0.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Contenido del pedido */}
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    {getStatusText(order.status, order.payment_status)}
                  </h3>
                  
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-sm text-gray-600 hover:text-gray-900"
                    >
                      Ver detalles de los productos →
                    </Link>
                    <div className="flex gap-3">
                      <button className="px-4 py-2 border border-gray-300 rounded text-sm font-medium hover:bg-gray-50">
                        Comprar nuevamente
                      </button>
                      <Link
                        href={`/orders/${order.id}`}
                        className="px-4 py-2 border border-gray-300 rounded text-sm font-medium hover:bg-gray-50"
                      >
                        Ver o editar pedido
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
