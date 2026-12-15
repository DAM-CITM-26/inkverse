import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr()],
      // Configuración de Vitest
    test: {
        environment: 'node',
    },
      // Ruta base para GitHub Pages
  base: '/inkverse/',
})
