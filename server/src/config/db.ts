import mongoose from 'mongoose'
import type { HealthResponse } from '@ai-crm/shared'

// Connects our server to MongoDB.
// The address of the database (MONGO_URI) comes from the .env file,
// so the password never goes into our code or onto GitHub.
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI

  if (!uri) {
    console.warn('MONGO_URI is missing. Add it to server/.env (see .env.example).')
    return
  }

  try {
    await mongoose.connect(uri)
    console.log('MongoDB connected')
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('MongoDB connection failed:', message)
  }
}

// Tells us if the database is connected right now (used by /api/health).
export function dbStatus(): HealthResponse['database'] {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected
    ? 'connected'
    : 'disconnected'
}
