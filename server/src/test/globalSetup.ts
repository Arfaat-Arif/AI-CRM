import { MongoMemoryReplSet } from 'mongodb-memory-server'
import type { TestProject } from 'vitest/node'

// Same version as our MongoDB Atlas cluster (checked 2026-12-21), so tests behave like production.
// CI caches the downloaded binary; its cache key is this file's hash, so changing
// the version here downloads the new one.
export const MONGODB_VERSION = '8.0.40'

// Runs once before all server tests (in the main Vitest process).
// Starts a throwaway MongoDB on this computer: a replica set with one member,
// because transactions (task 2.6) only work on a replica set, like on Atlas.
export default async function setup(project: TestProject) {
  const replSet = await MongoMemoryReplSet.create({
    binary: { version: MONGODB_VERSION },
    replSet: { count: 1 },
  })
  // Hand the address to the test files (they read it with inject('mongoUri')).
  project.provide('mongoUri', replSet.getUri())

  // Runs after all tests: stop MongoDB and delete its temporary files.
  return async () => {
    await replSet.stop()
  }
}

declare module 'vitest' {
  export interface ProvidedContext {
    mongoUri: string
  }
}
