import { z } from 'zod'

// The shape of the GET /api/health response.
// The server uses it to build the response, and the client uses it to read it,
// so both sides always agree on the data.
export const healthResponseSchema = z.object({
  server: z.literal('ok'),
  database: z.enum(['connected', 'disconnected']),
})

// TypeScript type created from the schema (no need to write it twice).
export type HealthResponse = z.infer<typeof healthResponseSchema>
