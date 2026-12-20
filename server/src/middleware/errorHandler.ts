import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { ErrorResponse } from '@ai-crm/shared'
import { env } from '../config/env'
import { AppError } from '../lib/AppError'

// Runs when no route matched the URL.
export const notFound: RequestHandler = (req) => {
  throw new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`)
}

// express.json() marks its errors with a "type" string.
function hasType(err: unknown, type: string): boolean {
  return typeof err === 'object' && err !== null && 'type' in err && err.type === type
}

// Turns errors we understand into an AppError. Returns null for unexpected errors (bugs).
function toAppError(err: unknown): AppError | null {
  if (err instanceof AppError) return err
  if (hasType(err, 'entity.parse.failed')) {
    return new AppError(400, 'VALIDATION_ERROR', 'Request body is not valid JSON')
  }
  if (hasType(err, 'entity.too.large')) {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large')
  }
  return null
}

// The one place that turns any error into our JSON error shape.
// Express knows it is an error handler because it has 4 parameters.
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // The response already started (e.g. while streaming): let Express close the connection.
  if (res.headersSent) return next(err)

  const known = toAppError(err)
  let error: AppError
  if (known) {
    error = known
  } else {
    // A bug: log everything for us, show the user nothing internal.
    req.log.error({ err }, 'Unhandled error')
    const message =
      env.NODE_ENV === 'production' || !(err instanceof Error)
        ? 'Something went wrong'
        : err.message
    error = new AppError(500, 'INTERNAL_ERROR', message)
  }

  const body: ErrorResponse = {
    error: {
      code: error.code,
      message: error.message,
      ...(error.details && { details: error.details }),
      requestId: String(req.id),
    },
  }
  res.status(error.status).json(body)
}
