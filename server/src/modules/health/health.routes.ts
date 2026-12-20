import { Router } from 'express'
import { getHealth } from './health.controller'

// Public route (no login needed). Mounted at /api/v1/health.
export const healthRouter = Router()

healthRouter.get('/', getHealth)
