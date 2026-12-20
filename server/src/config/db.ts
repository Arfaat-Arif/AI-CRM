import mongoose from 'mongoose'
import type { Health } from '@ai-crm/shared'
import { env } from './env'
import { logger } from './logger'

// Filters on fields that are not in the schema are dropped, not silently ignored as "match all".
mongoose.set('strictQuery', true)

// Connects to MongoDB. If the first connection fails, the server can't work, so we stop.
export async function connectDB(): Promise<void> {
  try {
    // Give up after 10 seconds instead of hanging for 30.
    await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 10_000 })
    logger.info('MongoDB connected')
  } catch (err) {
    // Only the message: the full Mongo error object is hundreds of lines of topology details.
    logger.fatal(
      { reason: err instanceof Error ? err.message : String(err) },
      'Could not connect to MongoDB. Check: (1) the username and password in MONGO_URI, ' +
        '(2) your IP is in Atlas > Network Access, (3) your internet connection.',
    )
    process.exit(1)
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect()
}

// Is the database connected right now? (used by /api/v1/health)
export function dbStatus(): Health['database'] {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected
    ? 'connected'
    : 'disconnected'
}
