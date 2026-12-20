import { z } from 'zod'
import { dataResponseSchema } from './api'

// What GET /api/v1/health reports inside "data".
// The server uses it to build the response, and the client uses it to read it,
// so both sides always agree on the data.
export const healthSchema = z.object({
  server: z.literal('ok'),
  database: z.enum(['connected', 'disconnected']),
  uptime: z.number(), // seconds since the server process started
})
export type Health = z.infer<typeof healthSchema>

// The full response body: { data: { server, database, uptime } }
export const healthResponseSchema = dataResponseSchema(healthSchema)
export type HealthResponse = z.infer<typeof healthResponseSchema>
