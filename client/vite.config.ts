import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Any request that starts with /api is sent to our Express server.
    // So in React we can just call fetch('/api/...').
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
