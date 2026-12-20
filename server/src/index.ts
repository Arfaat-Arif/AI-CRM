import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import type { HealthResponse } from '@ai-crm/shared'
import { connectDB, dbStatus } from './config/db'

// Load the values from server/.env into process.env
dotenv.config({ quiet: true })

const app = express()
const PORT = Number(process.env.PORT) || 5000

// Middleware: code that runs on every request before it reaches a route.
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' })) // which website may call this API
app.use(express.json()) // lets us read JSON sent by the React app

// Route: when someone visits GET /api/health, send back the status.
app.get('/api/health', (_req, res) => {
  const body: HealthResponse = { server: 'ok', database: dbStatus() }
  res.json(body)
})

// Any other /api address that does not exist
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Start: connect to the database, then start listening for requests.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
})
