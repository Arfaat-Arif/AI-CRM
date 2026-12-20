import { randomUUID } from 'node:crypto'
import type { Request, Response } from 'express'
import { pinoHttp } from 'pino-http'
import { logger } from '../config/logger'

// Only accept a caller's request id if it is short and safe to put in logs.
const SAFE_REQUEST_ID = /^[\w-]{1,128}$/

// Gives every request an id, adds it as the X-Request-Id header, sets req.log,
// and writes one log line when the response is finished.
export const requestLogger = pinoHttp<Request, Response>({
  logger,
  genReqId: (req, res) => {
    const incoming = req.headers['x-request-id']
    const id =
      typeof incoming === 'string' && SAFE_REQUEST_ID.test(incoming) ? incoming : randomUUID()
    res.setHeader('X-Request-Id', id)
    return id
  },
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error'
    if (res.statusCode >= 400) return 'warn'
    return 'info'
  },
  customSuccessMessage: (req, res, responseTime) =>
    `${req.method} ${req.originalUrl} ${res.statusCode} ${Math.round(responseTime)}ms`,
  customErrorMessage: (req, res) => `${req.method} ${req.originalUrl} ${res.statusCode}`,
  // For a 5xx with no error attached, pino-http invents one ("failed with status code 500").
  // errorHandler already logged the real error, so leave the invented one out.
  customErrorObject: (_req, res, err, val) =>
    err.message === `failed with status code ${res.statusCode}` ? { ...val, err: undefined } : val,
})
