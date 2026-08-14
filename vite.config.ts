import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },
      includeAssets: ['favicon.svg'],
      // El service worker solo precachea el shell de la app (JS/CSS/HTML/íconos).
      // Las llamadas a Supabase NO pasan por acá a propósito: la resiliencia offline
      // del TPV se maneja a mano con la cola local (ver src/lib/offlineQueue.ts),
      // para no servir datos de catálogo/stock obsoletos desde una caché de red.
      manifest: {
        name: 'Luccell — Accesorios para tu móvil',
        short_name: 'Luccell',
        description: 'Tienda y panel de gestión de Luccell',
        theme_color: '#5b21ff',
        background_color: '#f7f7f9',
        display: 'standalone',
        start_url: '/admin/tpv',
        scope: '/',
        icons: [
          { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
