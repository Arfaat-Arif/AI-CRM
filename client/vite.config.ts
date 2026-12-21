import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// From vitest/config: the same as Vite's defineConfig, plus the `test` settings below.
import { defineConfig } from 'vitest/config'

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
  // Used by `npm test` (the root vitest.config.ts runs this project).
  test: {
    name: 'client',
    environment: 'jsdom', // a fake browser page inside Node, so React can render
    setupFiles: ['./src/test/setup.ts'],
    unstubGlobals: true, // undo vi.stubGlobal (e.g. a fake fetch) after each test
  },
})
