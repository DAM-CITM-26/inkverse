import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr(),
       // Configuración PWA
    VitePWA({
      registerType: 'autoUpdate',

      workbox: {
        // Recursos disponibles sin conexión
        globPatterns: [
          '**/*.{js,css,html,json,png,jpg,jpeg,webp,svg,ico,woff,woff2}'
        ],

        // Permitir la navegación sin conexión
        navigateFallback: 'index.html',

        // Limpiar versiones antiguas de la precaché
        cleanupOutdatedCaches: true
      }
    })
  ],
      // Configuración de Vitest
    test: {
        environment: 'node',
    },
      // Ruta base para GitHub Pages
  base: '/inkverse/',
})
