# Frontend Next.js - Tienda Online

Frontend moderno construido con Next.js 14 (App Router) para la tienda online.

## 🚀 Stack Tecnológico

- **Next.js 14** - App Router con Server Components
- **React 18** - Biblioteca UI
- **TypeScript** - Tipado estático
- **TailwindCSS** - Estilos
- **Lucide React** - Iconos

## 📦 Instalación

```bash
cd frontend-nextjs
pnpm install
```

## 🔧 Configuración

1. Copiar el archivo de ejemplo:
```bash
cp .env.local.example .env.local
```

2. Editar `.env.local` con tus credenciales:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-tu-public-key
```

## 🏃 Ejecución

### Modo desarrollo
```bash
pnpm dev
```

La aplicación estará disponible en http://localhost:4321

### Build de producción
```bash
pnpm build
pnpm start
```

## 📁 Estructura

```
frontend-nextjs/
├── app/                    # App Router de Next.js
│   ├── layout.tsx         # Layout principal
│   ├── page.tsx           # Homepage
│   ├── cart/              # Página del carrito
│   ├── success/           # Página de pago exitoso
│   ├── failure/           # Página de pago fallido
│   └── pending/           # Página de pago pendiente
├── components/            # Componentes React
│   ├── Header.tsx         # Navegación
│   ├── ProductGrid.tsx    # Grid de productos
│   └── ProductCard.tsx    # Card de producto
├── lib/                   # Utilidades
│   ├── api.ts            # Cliente API
│   └── cart.ts           # Gestión del carrito
└── types/                 # Definiciones TypeScript
    └── index.ts          # Tipos e interfaces
```

## 🎯 Características

### Server Components
- Páginas renderizan en el servidor por defecto
- Fetch de datos optimizado
- SEO mejorado

### Client Components
- Interactividad con `'use client'`
- Gestión de estado local
- Carrito en localStorage

### Optimizaciones
- **Image Optimization**: `next/image` automático
- **Font Optimization**: Google Fonts optimizadas
- **Code Splitting**: Automático por ruta
- **Dynamic Imports**: Para componentes pesados

## 🔄 Flujo de Compra

1. Usuario navega productos (Server Component)
2. Agrega al carrito (Client Component + localStorage)
3. Va al checkout y completa datos
4. Backend crea orden y preferencia MercadoPago
5. Redirige a MercadoPago (init_point)
6. Usuario paga
7. MercadoPago redirige a success/failure/pending
8. Webhook actualiza estado en DB

## 📊 Comparación con Astro

### Ventajas de Next.js

| Feature | Next.js | Astro |
|---------|---------|-------|
| **Server Components** | ✅ Nativo | ❌ No disponible |
| **ISR** | ✅ Revalidación automática | ⚠️ Manual rebuild |
| **Interactividad** | ✅ Seamless | ⚠️ Islas complejas |
| **Ecosistema e-commerce** | ✅ Maduro | ❌ Limitado |
| **DX** | ✅ Excelente | ⚠️ Confuso para apps |

### Por qué Next.js es mejor para este caso

1. **No rebuild necesario**: Productos se fetch en cada request
2. **Server Components**: Renderizado eficiente sin JS en cliente
3. **Routing integrado**: Sistema de archivos simple
4. **Optimizaciones**: Image, Font, Code splitting automático
5. **Ecosistema**: Más librerías y ejemplos de e-commerce

## 🐛 Troubleshooting

### Error: Cannot connect to backend
- Verificar que el backend esté corriendo en http://localhost:3001
- Revisar variable `NEXT_PUBLIC_API_URL` en `.env.local`

### Productos no cargan
- Verificar que la base de datos tenga productos
- Check logs del backend

### Carrito no persiste
- Verificar que localStorage esté habilitado
- Check consola del navegador por errores

## 📝 Scripts

- `pnpm dev` - Servidor de desarrollo
- `pnpm build` - Build de producción
- `pnpm start` - Servidor de producción
- `pnpm lint` - Linter ESLint

## 🔗 Enlaces

- [Documentación Next.js](https://nextjs.org/docs)
- [App Router](https://nextjs.org/docs/app)
- [Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
