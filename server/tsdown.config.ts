import { defineConfig } from 'tsdown'

// Builds the server into one JavaScript file (dist/index.js) for production.
export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'node',
  target: 'node22',
  // Output dist/index.js (not .mjs), matching "start": "node dist/index.js"
  fixedExtension: false,
  // Our shared package is TypeScript source, so bundle it into the output.
  // Normal npm packages (express, mongoose...) stay external and load from node_modules.
  noExternal: ['@ai-crm/shared'],
})
