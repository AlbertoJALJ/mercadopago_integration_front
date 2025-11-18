'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function PaymentStatusPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order_id');
  const [status, setStatus] = useState<'checking' | 'approved' | 'rejected' | 'pending'>('checking');
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 30; // 30 intentos = 1 minuto

  useEffect(() => {
    if (!orderId) {
      router.push('/');
      return;
    }

    const checkPaymentStatus = async () => {
      try {
        const response = await fetch(`${API_URL}/api/orders/${orderId}/status`);
        const data = await response.json();

        console.log('🔍 Estado actual:', data);

        if (data.payment_status === 'approved') {
          setStatus('approved');
          setTimeout(() => {
            router.push(`/success?order_id=${orderId}`);
          }, 2000);
        } else if (data.payment_status === 'rejected') {
          setStatus('rejected');
          setTimeout(() => {
            router.push(`/failure?order_id=${orderId}`);
          }, 2000);
        } else if (data.payment_status === 'pending') {
          setStatus('pending');
          setTimeout(() => {
            router.push(`/pending?order_id=${orderId}`);
          }, 2000);
        } else if (attempts >= maxAttempts) {
          // Después de 1 minuto sin respuesta, redirigir a pending
          setStatus('pending');
          setTimeout(() => {
            router.push(`/pending?order_id=${orderId}`);
          }, 2000);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }

      setAttempts(prev => prev + 1);
    };

    // Verificar inmediatamente
    checkPaymentStatus();

    // Luego verificar cada 2 segundos
    const interval = setInterval(checkPaymentStatus, 2000);

    return () => clearInterval(interval);
  }, [orderId, router, attempts]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {status === 'checking' && (
          <>
            <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Verificando tu pago
            </h1>
            <p className="text-gray-600 mb-4">
              Estamos confirmando tu pago con MercadoPago...
            </p>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                Esto puede tomar unos segundos. Por favor no cierres esta ventana.
              </p>
            </div>
          </>
        )}

        {status === 'approved' && (
          <>
            <CheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              ¡Pago confirmado!
            </h1>
            <p className="text-gray-600">
              Redirigiendo...
            </p>
          </>
        )}

        {status === 'rejected' && (
          <>
            <XCircle className="w-16 h-16 mx-auto text-red-600 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Pago rechazado
            </h1>
            <p className="text-gray-600">
              Redirigiendo...
            </p>
          </>
        )}

        {status === 'pending' && (
          <>
            <Clock className="w-16 h-16 mx-auto text-yellow-600 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Pago pendiente
            </h1>
            <p className="text-gray-600">
              Redirigiendo...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
