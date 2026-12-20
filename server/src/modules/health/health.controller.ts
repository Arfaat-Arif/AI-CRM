import type { RequestHandler } from 'express'
import type { HealthResponse } from '@ai-crm/shared'
import { dbStatus } from '../../config/db'

// 200 when everything works, 503 (Service Unavailable) when the database is down,
// so hosting platforms and uptime monitors can tell the server is not healthy.
export const getHealth: RequestHandler = (_req, res) => {
  const database = dbStatus()
  const body: HealthResponse = {
    data: { server: 'ok', database, uptime: Math.round(process.uptime()) },
  }
  // no-store: a health answer must always be fresh, never a cached copy.
  res.set('Cache-Control', 'no-store')
  res.status(database === 'connected' ? 200 : 503).json(body)
}
