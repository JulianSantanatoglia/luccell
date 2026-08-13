# Luccell — Storefront

Tienda online de Luccell (accesorios para telefonía móvil), construida con React + Vite + TypeScript + Tailwind CSS, conectada a Supabase (base de datos, autenticación y pedidos).

## Stack

- React + Vite + TypeScript
- Tailwind CSS v4
- Supabase (Postgres, Auth, RLS)
- React Router
- Framer Motion + lucide-react

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # completar con tu Project URL y anon key de Supabase
npm run dev
```

## Base de datos

El esquema completo (tablas, políticas RLS, datos de ejemplo) está en [`supabase/schema.sql`](./supabase/schema.sql). Correrlo en el SQL Editor del proyecto de Supabase antes del primer uso. Los demás archivos en `supabase/` son parches puntuales aplicados durante el desarrollo (rol admin, permisos de pedidos, etc.).

## Panel de administración

Disponible en `/admin` para cuentas con `role = 'admin'` en la tabla `customers`.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_SUPABASE_URL` | URL del proyecto de Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clave pública (anon) del proyecto |

Nunca commitear `.env.local` ni la `service_role key` / JWT secret.
