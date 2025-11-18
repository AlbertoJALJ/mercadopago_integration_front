'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Home, Mail, Package } from 'lucide-react';
import { Suspense, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order_id');
  const paymentId = searchParams.get('payment_id');

  useEffect(() => {
    if (!orderId) return;

    // Verificar que el pago realmente esté aprobado
    const verifyStatus = async () => {
      try {
        const response = await fetch(`${API_URL}/api/orders/${orderId}/status`);
        const data = await response.json();

        // Si el pago no está aprobado, redirigir a la página correcta
        if (data.payment_status === 'rejected') {
          router.push(`/failure?order_id=${orderId}`);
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
        {/* Animación de confetti sutil */}
        <div className="relative">
          <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6 animate-bounce" style={{animationIterationCount: '2'}} />
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          ¡Pago Exitoso! 🎉
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Tu orden ha sido procesada correctamente
        </p>
        
        {orderId && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6 mb-6">
            <p className="text-sm text-gray-600 mb-1">Número de orden</p>
            <p className="text-2xl font-mono font-bold text-green-700">#{orderId}</p>
            {paymentId && (
              <>
                <p className="text-xs text-gray-500 mt-3">ID de pago MercadoPago</p>
                <p className="text-sm font-mono text-gray-600">{paymentId}</p>
              </>
            )}
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Mail className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-semibold text-gray-700">
              Confirmación enviada
            </p>
          </div>
          <p className="text-sm text-gray-600">
            Recibirás un correo electrónico con los detalles de tu compra y el seguimiento
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-sm">
          <div className="bg-gray-50 rounded-lg p-4">
            <Package className="w-6 h-6 text-gray-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-700">Preparando envío</p>
            <p className="text-xs text-gray-500 mt-1">Te notificaremos cuando se envíe</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-700">Pago confirmado</p>
            <p className="text-xs text-gray-500 mt-1">Procesado exitosamente</p>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          <Home className="w-5 h-5" />
          Volver a la Tienda
        </Link>

        <p className="text-xs text-gray-500 mt-4">
          Gracias por tu compra ❤️
        </p>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Cargando...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
