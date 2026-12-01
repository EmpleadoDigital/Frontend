# Empleado Digital Frontend

Aplicacion web SaaS multi-tenant para **Empleado Digital**, construida con **React 19**, **TypeScript**, **Vite 8** y **Tailwind CSS 4**. Centraliza el Copiloto IA con Gemini, agenda inteligente con Google Calendar, bandeja omnicanal WhatsApp Cloud API, cobros con PayPal Sandbox, promociones, reportes y portal global de SuperAdministrador.

## Arquitectura Modular por Capas

El codigo fuente en `src/` sigue una arquitectura modular orientada a dominio:

- `src/core/`: infraestructura transversal
  - `auth/`: sesion JWT, Zustand store (`auth.store.ts`) y tipos de roles (`OWNER`, `STAFF`, `SUPER_ADMIN`).
  - `http/`: cliente Axios (`api-client.ts`) con interceptor de refresh token, manejo de `PLAN_LIMIT_REACHED` y normalizador (`unwrap.ts`).
  - `query/`: configuracion global de `@tanstack/react-query`.
  - `realtime/`: `SocketProvider.tsx` (`socket.io-client`) y `notifications.store.ts` para eventos en tiempo real.
  - `router/`: guardas `ProtectedRoute` y `RoleGuard`.
- `src/shared/`: componentes UI reutilizables (`Badge`, `Button`, `Card`, `Input`, `Modal`) y layout responsivo (`AppLayout`, `SidebarNav`, `MobileNav`, `TenantHeader`, `NotificationCenter`).
- `src/modules/<modulo>/`: modulos funcionales encapsulados (`pages/`, `components/`, `hooks/`, `services/`, `types/`):
  - `admin`, `appointments`, `auth`, `billing`, `copilot`, `customers`, `discounts`, `google-calendar`, `onboarding`, `payments`, `products`, `promotions`, `reports`, `resources`, `sales`, `security`, `services`, `tenant`, `whatsapp`.

## Tokens de Diseno

La interfaz utiliza una paleta sobria de alto contraste definida en `src/index.css`:

| Token | Valor Hex | Uso principal |
| --- | --- | --- |
| `--brand-gray` | `#2B2D31` | Tipografia primaria, sidebar oscuro, headers destacados y botones secundarios |
| `--brand-silver` | `#D9DADC` | Bordes de tarjetas, divisores e inputs |
| `--brand-yellow` | `#FFC93C` | Acento principal, botones CTA primarios y badges destacados |
| `--surface-canvas` | `#F5F6F8` | Fondo general de la aplicacion |
| `--surface-card` | `#FFFFFF` | Tarjetas, modales y tablas |

## Variables de Entorno

Copia `.env.example` a `.env` antes de levantar el servidor local:

```env
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
VITE_GOOGLE_MAPS_API_KEY=
VITE_PAYPAL_CLIENT_ID=
```

| Variable | Descripcion |
| --- | --- |
| `VITE_API_URL` | URL base del backend NestJS (incluyendo prefijo `/api`) |
| `VITE_WS_URL` | Origen WebSocket para `socket.io-client` |
| `VITE_GOOGLE_MAPS_API_KEY` | API Key publica de Google Maps JavaScript / Places |
| `VITE_PAYPAL_CLIENT_ID` | Client ID de PayPal Sandbox para `@paypal/react-paypal-js` |

## Rutas Clave por Rol

- **Publicas**: `/login`, `/register`, `/pay/:paymentId` (Checkout publico PayPal Sandbox + SPEI).
- **Operacion (`OWNER`, `STAFF`)**: `/copilot`, `/onboarding`, `/appointments`, `/customers`, `/services`, `/products`, `/resources`, `/sales`, `/discounts`, `/promotions`, `/inbox`, `/payments`, `/reports`, `/integrations`, `/settings/profile`, `/settings/whatsapp`, `/settings/security`.
- **Facturacion y Diagnostico**:
  - `/settings/billing` (`OWNER`): comparativa de planes (`FREE`, `BASIC`, `PRO`), cuotas en tiempo real y suscripcion PayPal Sandbox.
  - `/settings/system-check` (`OWNER`, `SUPER_ADMIN`): checklist in-app en vivo de Backend API, Socket.IO, Google Maps, Google Calendar, Meta WhatsApp, Gemini AI, PayPal Sandbox y tunel `cloudflared`.
- **Portal SuperAdministrador (`SUPER_ADMIN` con 2FA)**: `/admin` (MRR, negocios activos, consumo Gemini/Meta, override de planes y visor `SecurityAuditLog`).

## Desarrollo y Verificacion Local

```bash
npm install
npm run dev
npm run lint
npm run build
```

1. Asegura que `empleado-digital-backend` este corriendo en `http://localhost:3000`.
2. Para probar webhooks reales de Meta WhatsApp y PayPal Sandbox en local, expone el puerto `3000` con `cloudflared tunnel --url http://localhost:3000`.
3. Ingresa como `OWNER` o `SUPER_ADMIN` y abre `/settings/system-check` para verificar las 8 integraciones y validar el alcance HTTPS del tunel antes de cualquier demo.
