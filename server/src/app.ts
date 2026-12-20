import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env'
import { requestLogger } from './middleware/requestLogger'
import { apiRateLimit } from './middleware/rateLimit'
import { errorHandler, notFound } from './middleware/errorHandler'
import { healthRouter } from './modules/health/health.routes'

// Builds the Express app but does not start it (server.ts does that).
// Tests import this app and send requests to it without opening a real port.
export const app = express()

// Number of proxies in front of us, so req.ip is the real client IP.
app.set('trust proxy', env.TRUST_PROXY)

// Middleware runs in this order for every request.
app.use(requestLogger) // 1. request id + one log line per request (first, so errors below are logged too)
app.use(helmet()) // 2. safe HTTP headers
app.use(
  cors({
    origin: env.CLIENT_URL, // 3. only our React app may call the API from a browser
    credentials: true, // allow cookies (the refresh token in task 1.1)
    exposedHeaders: ['X-Request-Id'], // let the browser code read the request id
  }),
)
app.use(apiRateLimit) // 4. too many requests from one IP → 429
app.use(express.json({ limit: '100kb' })) // 5. read JSON bodies; bigger → 413
app.use(cookieParser()) // 6. read cookies into req.cookies

// All routes live under /api/v1. A future v2 can live next to it without breaking v1 clients.
const api = express.Router()
api.use('/health', healthRouter)
app.use('/api/v1', api)

// Last: unknown routes, then the error handler (must be after everything else).
app.use(notFound)
app.use(errorHandler)
