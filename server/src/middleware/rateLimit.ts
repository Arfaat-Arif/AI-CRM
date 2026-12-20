import { rateLimit } from 'express-rate-limit'
import { env } from '../config/env'
import { AppError } from '../lib/AppError'

// Basic protection for the whole API: each IP gets 300 requests per 15 minutes.
// Stricter limits for login and sign-up come in task 1.5.
// shortcut: counts live in this process's memory, so they reset on restart and aren't
// shared between servers; move to a Redis store in task 4.1.
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8', // RateLimit and RateLimit-Policy headers
  legacyHeaders: false, // no old X-RateLimit-* headers
  skip: () => env.NODE_ENV === 'test',
  // Send our normal error shape (with requestId) instead of the library's plain text.
  handler: (_req, _res, next) => {
    next(new AppError(429, 'RATE_LIMITED', 'Too many requests. Please try again later.'))
  },
})
