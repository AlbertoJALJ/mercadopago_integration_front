'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, FileText } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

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

function getDeliveryDate(createdAt: string, status: string, paymentStatus: string | null) {
  const date = new Date(createdAt);
  
  if (paymentStatus === 'approved' || status === 'completed') {
    // Agregar 3 días para entrega
    date.setDate(date.getDate() + 3);
    return {
      text: 'Entregado',
      date: date.toLocaleDateString('es-MX', { weekday: 'long' }),
      progress: 100
    };
  }
  
  if (paymentStatus === 'rejected' || status === 'cancelled') {
    return {
      text: 'Pedido cancelado',
      date: '',
      progress: 0
    };
  }
  
  // Pendiente - calcular días restantes
  date.setDate(date.getDate() + 5);
  const dayName = date.toLocaleDateString('es-MX', { weekday: 'long' });
  return {
    text: `Llegando el ${dayName}`,
    date: '',
    progress: 25
  };
}

function getProgressStep(status: string, paymentStatus: string | null) {
  if (paymentStatus === 'approved' || status === 'completed') {
    return 4; // Entregado
  }
  if (paymentStatus === 'rejected' || status === 'cancelled') {
    return 0;
  }
  return 1; // Pedido realizado
}

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refunding, setRefunding] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, []);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`${API_URL}/api/orders/${params.id}`);
      const data = await response.json();
      setOrder(data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async () => {
    if (!order) return;

    const confirmed = confirm(
      `¿Estás seguro de solicitar un reembolso por $${parseFloat(order.total).toFixed(2)}?\n\n` +
      `Esta acción procesará la devolución del dinero y no se puede deshacer.`
    );

    if (!confirmed) return;

    setRefunding(true);

    try {
      const response = await fetch(`${API_URL}/api/orders/${order.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();

      if (data.success) {
        alert(`✅ Reembolso procesado exitosamente!\n\nID: ${data.refund_id}\nMonto: $${data.amount}`);
        fetchOrder(); // Recargar datos
        router.refresh();
      } else {
        alert(`❌ Error: ${data.error || 'No se pudo procesar el reembolso'}`);
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('❌ Error al procesar el reembolso. Por favor intenta de nuevo.');
    } finally {
      setRefunding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando detalles del pedido...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-900 text-xl mb-4">Pedido no encontrado</p>
          <Link href="/orders" className="text-blue-600 hover:text-blue-700">
            Volver a pedidos
          </Link>
        </div>
      </div>
    );
  }

  const delivery = getDeliveryDate(order.created_at, order.status, order.payment_status);
  const currentStep = getProgressStep(order.status, order.payment_status);
  const canRefund = order.payment_status === 'approved' && order.status !== 'refunded';

  const steps = [
    { label: 'Pedido', active: currentStep >= 1 },
    { label: 'Enviado', active: currentStep >= 2 },
    { label: 'En reparto', active: currentStep >= 3 },
    { label: 'Entregado', active: currentStep >= 4 },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-xs text-gray-600">
            <Link href="/" className="hover:text-amber-600">Inicio</Link>
            {' > '}
            <Link href="/orders" className="hover:text-amber-600">Mis pedidos</Link>
            {' > '}
            <span className="text-gray-900">Detalles del pedido</span>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Header con título y link */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-normal text-gray-900">
            {delivery.text}
          </h1>
          <Link
            href="/orders"
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            Ver todos los pedidos
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Columna principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Imagen del primer producto */}
            {order.items[0]?.product_image && (
              <div className="bg-white border border-gray-300 rounded p-4">
                <div className="relative w-32 h-32">
                  <Image
                    src={order.items[0].product_image}
                    alt={order.items[0].product_name}
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            )}

            {/* Progress tracker */}
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Pedido</h2>
              
              {/* Barra de progreso */}
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  {steps.map((step, idx) => (
                    <div key={idx} className="flex flex-col items-center" style={{ width: '25%' }}>
                      <div className={`w-4 h-4 rounded-full ${
                        step.active ? 'bg-blue-600' : 'bg-gray-300'
                      } relative z-10`} />
                      <span className="text-xs text-gray-600 mt-2 text-center">{step.label}</span>
                    </div>
                  ))}
                </div>
                <div className="absolute top-2 left-0 right-0 h-0.5 bg-gray-300 -z-0">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${(currentStep - 1) * 33.33}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Cards de información */}
            <div className="grid md:grid-cols-3 gap-4">
              {/* Información de entrega */}
              <div className="bg-white border border-gray-300 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Información de la entrega</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  Agregar instrucciones de entrega
                </button>
              </div>

              {/* Dirección de envío */}
              <div className="bg-white border border-gray-300 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Dirección de envío</h3>
                <div className="text-sm text-gray-600">
                  <p className="font-medium text-gray-900">{order.customer_name}</p>
                  <p>{order.customer_email}</p>
                </div>
              </div>

              {/* Información del pedido */}
              <div className="bg-white border border-gray-300 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Información del pedido</h3>
                <div className="space-y-2">
                  {canRefund ? (
                    <>
                      <button 
                        onClick={handleRefund}
                        disabled={refunding}
                        className="text-blue-600 hover:text-blue-700 text-sm block disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {refunding ? 'Procesando...' : 'Solicitar reembolso'}
                      </button>
                      <p className="text-xs text-gray-500">
                        Se reembolsará el monto completo
                      </p>
                    </>
                  ) : order.status === 'refunded' ? (
                    <div className="bg-green-50 border border-green-200 rounded p-2">
                      <p className="text-xs text-green-800 font-medium">✓ Pedido reembolsado</p>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">
                      {order.status === 'pending' 
                        ? 'Esperando confirmación de pago'
                        : 'No disponible para reembolso'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar derecho */}
          <div className="space-y-4">
            {/* Productos */}
            <div className="bg-white border border-gray-300 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Resumen del pedido</h3>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b last:border-0">
                    {item.product_image && (
                      <div className="relative w-16 h-16 flex-shrink-0">
                        <Image
                          src={item.product_image}
                          alt={item.product_name}
                          fill
                          className="object-contain"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.product_name}</p>
                      <p className="text-xs text-gray-600 mt-1">Cantidad: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="text-gray-900">${parseFloat(order.total).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-base">
                  <span>Total del pedido:</span>
                  <span className="text-gray-900">${parseFloat(order.total).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
