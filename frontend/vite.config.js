import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  appType: 'spa',
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '^/(health|api/(estate|metadata|severity|dashboard|alerts|forecast|observations|image))(/|\\?|$)': {
        target: 'http://127.0.0.1:8015',
        changeOrigin: true,
      },
      '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/component02': { target: 'http://127.0.0.1:8000', changeOrigin: true },
    },
  },
})
