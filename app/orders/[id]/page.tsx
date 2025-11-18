import { getOrder } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Package, Calendar, DollarSign, CheckCircle, Clock, XCircle, User, Mail } from 'lucide-react';

interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  quantity: number;
  price: string;
}

interface OrderDetails {
  id: number;
  customer_name: string;
  customer_email: string;
  total: string;
  status: string;
  payment_status: string | null;
  payment_id: string | null;
  created_at: string;
  items: OrderItem[];
}

function getStatusInfo(status: string, paymentStatus: string | null) {
  if (paymentStatus === 'approved' || status === 'completed') {
    return {
      icon: <CheckCircle className="w-12 h-12" />,
      color: 'green',
      text: 'Pago Completado',
      bgClass: 'bg-green-50',
      textClass: 'text-green-800',
      iconClass: 'text-green-600',
    };
  }
  
  if (paymentStatus === 'rejected' || status === 'cancelled') {
    return {
      icon: <XCircle className="w-12 h-12" />,
      color: 'red',
      text: 'Pago Rechazado',
      bgClass: 'bg-red-50',
      textClass: 'text-red-800',
      iconClass: 'text-red-600',
    };
  }
  
  return {
    icon: <Clock className="w-12 h-12" />,
    color: 'yellow',
    text: 'Pago Pendiente',
    bgClass: 'bg-yellow-50',
    textClass: 'text-yellow-800',
    iconClass: 'text-yellow-600',
  };
}

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const order: OrderDetails = await getOrder(parseInt(params.id));
  const statusInfo = getStatusInfo(order.status, order.payment_status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a Pedidos
      </Link>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className={`${statusInfo.bgClass} p-6 border-b`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={statusInfo.iconClass}>
                {statusInfo.icon}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Pedido #{order.id}
                </h1>
                <p className={`text-lg font-semibold ${statusInfo.textClass}`}>
                  {statusInfo.text}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Fecha</p>
              <p className="font-semibold text-gray-900">
                {new Date(order.created_at).toLocaleDateString('es-MX', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Información del Cliente */}
        <div className="p-6 border-b bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Información del Cliente
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Nombre</p>
                <p className="font-medium text-gray-900">{order.customer_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium text-gray-900">{order.customer_email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Productos */}
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Productos ({order.items.length})
          </h2>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
              >
                {item.product_image && (
                  <div className="relative w-20 h-20 flex-shrink-0">
                    <Image
                      src={item.product_image}
                      alt={item.product_name}
                      fill
                      className="object-cover rounded"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.product_name}</h3>
                  <p className="text-sm text-gray-600">
                    Cantidad: {item.quantity} × ${parseFloat(item.price).toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-gray-900">
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total */}
        <div className="p-6 border-t bg-gray-50">
          <div className="flex items-center justify-between text-xl font-bold">
            <span className="text-gray-900">Total</span>
            <span className="text-blue-600">${parseFloat(order.total).toFixed(2)} MXN</span>
          </div>
          {order.payment_id && (
            <p className="text-sm text-gray-600 mt-2">
              ID de Pago: <span className="font-mono">{order.payment_id}</span>
            </p>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="mt-6 flex gap-4">
        <Link
          href="/"
          className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors text-center font-semibold"
        >
          Seguir Comprando
        </Link>
      </div>
    </div>
  );
}
