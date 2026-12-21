import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import { afterAll, afterEach, beforeAll, inject } from 'vitest'
import { assertLocalMongoUri } from './localMongo'

// Runs before EACH server test file, before that file imports app.ts.

// 1. Point the app at the in-memory database. env.ts reads MONGO_URI when it is first
//    imported, and dotenv never overwrites a variable that is already set, so a
//    MONGO_URI in server/.env (Atlas) can't win. (Proved in safety.test.ts.)
process.env.MONGO_URI = inject('mongoUri')
// A dynamic import, so it runs after the line above (static imports run first).
const { env } = await import('../config/env')

// 2. Safety guard: stop here, before connecting, unless the database is on this computer.
assertLocalMongoUri(env.MONGO_URI)

beforeAll(async () => {
  // Each test file gets its own empty database, so files running in parallel don't clash.
  await mongoose.connect(env.MONGO_URI, { dbName: `test-${randomUUID()}` })
})

// Every test starts with empty collections, so tests never depend on each other's data.
afterEach(async () => {
  const collections = Object.values(mongoose.connection.collections)
  await Promise.all(collections.map((collection) => collection.deleteMany({})))
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
})
