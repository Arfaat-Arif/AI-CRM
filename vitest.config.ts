import { defineConfig } from 'vitest/config'

// One test runner for the whole repo: `npm test` runs every project below.
// Each project has its own settings: server/vitest.config.ts (Node + test database)
// and client/vite.config.ts (React in a fake browser page).
export default defineConfig({
  test: {
    projects: ['server', 'client'],
    coverage: {
      provider: 'v8',
      // List all source files, so files no test touches show up as 0%.
      include: ['server/src/**/*.ts', 'client/src/**/*.{ts,tsx}', 'packages/shared/src/**/*.ts'],
      exclude: ['**/*.test.{ts,tsx}', '**/src/test/**'],
      reporter: ['text', 'html'],
    },
  },
})
