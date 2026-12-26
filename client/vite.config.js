import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, '../server', 'PORT')
  return {
    plugins: [react(), tailwindcss(), VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Krikbuzz Live', short_name: 'Krikbuzz', display: 'standalone',
        start_url: '/match', theme_color: '#113d30', background_color: '#113d30',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: { importScripts: ['/wicket-alerts.js'], globPatterns: ['**/*.{js,css,html,webp,png,webmanifest}'], navigateFallbackDenylist: [/[?&]reopen=1(?:&|$)/, /^\/api/, /^\/ws/] }
    })],
    server: { proxy: {
      '/api': 'http://127.0.0.1:' + (PORT || 3000),
      '/ws': { target: 'ws://127.0.0.1:' + (PORT || 3000), ws: true }
    } }
  }
})
