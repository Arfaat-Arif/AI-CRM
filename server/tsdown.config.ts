import { defineConfig } from 'tsdown'

// Builds the server into one JavaScript file (dist/server.js) for production.
export default defineConfig({
  entry: ['src/server.ts'],
  format: 'esm',
  platform: 'node',
  target: 'node22',
  // Output dist/server.js (not .mjs), matching "start": "node dist/server.js"
  fixedExtension: false,
  // Our shared package is TypeScript source, so bundle it into the output.
  // Normal npm packages (express, mongoose...) stay external and load from node_modules.
  deps: { alwaysBundle: ['@ai-crm/shared'] },
})
