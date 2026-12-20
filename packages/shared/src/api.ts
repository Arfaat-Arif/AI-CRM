import { z } from 'zod'

// Every error the API can send has one of these codes (see docs/API.md).
// The client can switch on the code instead of reading the message text.
export const errorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHENTICATED',
  'TOKEN_EXPIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'INVALID_TRANSITION',
  'PAYLOAD_TOO_LARGE',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
])
export type ErrorCode = z.infer<typeof errorCodeSchema>

// One problem with one input field, e.g. { path: 'body.email', message: 'Invalid email' }
export const errorDetailSchema = z.object({
  path: z.string(),
  message: z.string(),
})
export type ErrorDetail = z.infer<typeof errorDetailSchema>

// Error envelope: { error: { code, message, details?, requestId } }
export const errorResponseSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    details: z.array(errorDetailSchema).optional(),
    // Same value as the X-Request-Id header, so a user can quote it and we find the log line.
    requestId: z.string(),
  }),
})
export type ErrorResponse = z.infer<typeof errorResponseSchema>

// Success envelope: { data: ... }. Pass the schema of what goes inside "data".
export function dataResponseSchema<T extends z.ZodType>(data: T) {
  return z.object({ data })
}
