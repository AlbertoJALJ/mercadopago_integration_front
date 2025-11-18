import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Tienda Online - E-commerce con MercadoPago',
  description: 'Tienda online construida con Next.js y MercadoPago',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <script src="https://sdk.mercadopago.com/js/v2" async></script>
      </head>
      <body className={`${inter.className} bg-gray-100`}>
        <Header />
        <main>
          {children}
        </main>
        <footer className="bg-slate-900 text-gray-300 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h3 className="text-white font-bold mb-4">Conócenos</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white">Sobre nosotros</a></li>
                  <li><a href="#" className="hover:text-white">Trabaja con nosotros</a></li>
                  <li><a href="#" className="hover:text-white">Blog</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-bold mb-4">Ayuda</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white">Servicio al cliente</a></li>
                  <li><a href="#" className="hover:text-white">Devoluciones</a></li>
                  <li><a href="#" className="hover:text-white">Rastreo de pedido</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-bold mb-4">Legal</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white">Términos y condiciones</a></li>
                  <li><a href="#" className="hover:text-white">Política de privacidad</a></li>
                  <li><a href="#" className="hover:text-white">Cookies</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-bold mb-4">Síguenos</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white">Facebook</a></li>
                  <li><a href="#" className="hover:text-white">Twitter</a></li>
                  <li><a href="#" className="hover:text-white">Instagram</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-700 pt-6 text-center text-sm">
              <p> 2024 Tienda Online. Todos los derechos reservados.</p>
              <p className="mt-2 text-gray-400">Powered by MercadoPago & Next.js</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
