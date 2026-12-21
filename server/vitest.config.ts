import { defineProject } from 'vitest/config'

export default defineProject({
  test: {
    name: 'server',
    environment: 'node',
    // Set before any test code runs. NODE_ENV=test also turns the rate limiter off.
    env: { NODE_ENV: 'test', LOG_LEVEL: 'silent' },
    // Once for the whole run: start an in-memory MongoDB.
    globalSetup: ['./src/test/globalSetup.ts'],
    // Before each test file: point the app at that database (with a safety check).
    setupFiles: ['./src/test/setup.ts'],
  },
})
