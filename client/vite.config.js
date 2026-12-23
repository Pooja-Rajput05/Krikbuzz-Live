import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, '../server', 'PORT')
  return {
    plugins: [react(), tailwindcss()],
    server: { proxy: {
      '/api': 'http://127.0.0.1:' + (PORT || 3000),
      '/ws': { target: 'ws://127.0.0.1:' + (PORT || 3000), ws: true }
    } }
  }
})
