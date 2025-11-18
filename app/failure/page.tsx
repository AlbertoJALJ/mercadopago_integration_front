'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { XCircle, Home, ShoppingCart } from 'lucide-react';
import { Suspense, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function FailureContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    if (!orderId) return;

    // Verificar que el pago realmente esté rechazado
    const verifyStatus = async () => {
      try {
        const response = await fetch(`${API_URL}/api/orders/${orderId}/status`);
        const data = await response.json();

        // Si el pago fue aprobado o está pendiente, redirigir
        if (data.payment_status === 'approved') {
          router.push(`/success?order_id=${orderId}`);
        } else if (data.payment_status === 'pending' || !data.payment_status) {
          router.push(`/pending?order_id=${orderId}`);
        }
      } catch (error) {
        console.error('Error verifying payment status:', error);
      }
    };

    verifyStatus();
  }, [orderId, router]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Pago Rechazado
        </h1>
        <p className="text-gray-600 mb-2">
          No se pudo procesar tu pago
        </p>
        
        {orderId && (
          <p className="text-sm text-gray-500 mb-6">
            Orden #{orderId}
          </p>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700">
            <strong>Posibles causas:</strong>
          </p>
          <ul className="text-sm text-gray-600 mt-2 space-y-1">
            <li>• Fondos insuficientes</li>
            <li>• Datos de tarjeta incorrectos</li>
            <li>• Tarjeta vencida o bloqueada</li>
          </ul>
        </div>

        <p className="text-gray-600 mb-6">
          Puedes intentar nuevamente con otra tarjeta o método de pago
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ShoppingCart className="w-5 h-5" />
            Reintentar Compra
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
          >
            <Home className="w-5 h-5" />
            Volver a la Tienda
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function FailurePage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Cargando...</div>}>
      <FailureContent />
    </Suspense>
  );
}
