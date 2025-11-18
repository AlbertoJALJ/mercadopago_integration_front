'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Clock, Home, Mail, RefreshCw } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function PendingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order_id');
  const [checking, setChecking] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!orderId) return;

    const checkPaymentStatus = async () => {
      try {
        setChecking(true);
        const response = await fetch(`${API_URL}/api/orders/${orderId}/status`);
        const data = await response.json();

        console.log('🔍 Verificando estado:', data);

        if (data.payment_status === 'approved') {
          console.log('✅ Pago aprobado, redirigiendo...');
          router.push(`/success?order_id=${orderId}`);
        } else if (data.payment_status === 'rejected') {
          console.log('❌ Pago rechazado, redirigiendo...');
          router.push(`/failure?order_id=${orderId}`);
        }

        setChecking(false);
        setAttempts(prev => prev + 1);
      } catch (error) {
        console.error('Error checking payment status:', error);
        setChecking(false);
      }
    };

    // Verificar inmediatamente
    checkPaymentStatus();

    // Luego verificar cada 5 segundos
    const interval = setInterval(checkPaymentStatus, 5000);

    return () => clearInterval(interval);
  }, [orderId, router]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <Clock className="w-20 h-20 text-yellow-500 mx-auto mb-6 animate-pulse" />
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Pago Pendiente
        </h1>
        <p className="text-gray-600 mb-2">
          Tu pago está siendo procesado
        </p>
        
        {checking && (
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Verificando estado...</span>
          </div>
        )}
        
        {orderId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 mt-4">
            <p className="text-sm text-gray-600">Número de orden</p>
            <p className="text-lg font-mono font-semibold">#{orderId}</p>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Mail className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-semibold text-gray-700">
              Te mantendremos informado
            </p>
          </div>
          <p className="text-sm text-gray-600">
            Recibirás una notificación por correo electrónico cuando se confirme tu pago
          </p>
        </div>

        <div className="text-sm text-gray-600 mb-6 space-y-1">
          <p><strong>¿Qué significa "pendiente"?</strong></p>
          <p>Tu pago puede estar esperando confirmación del banco o del medio de pago utilizado</p>
          <p className="text-xs text-gray-500 mt-2">Esto puede tardar hasta 48 horas hábiles</p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Home className="w-5 h-5" />
          Volver a la Tienda
        </Link>
      </div>
    </div>
  );
}

export default function PendingPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Cargando...</div>}>
      <PendingContent />
    </Suspense>
  );
}
