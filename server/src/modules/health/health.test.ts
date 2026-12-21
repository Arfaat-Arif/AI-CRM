import mongoose from 'mongoose'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { healthResponseSchema } from '@ai-crm/shared'
import { app } from '../../app'

describe('GET /api/v1/health', () => {
  it('returns 200 when the database is connected', async () => {
    const res = await request(app).get('/api/v1/health')

    expect(res.status).toBe(200)
    expect(res.headers['cache-control']).toBe('no-store')
    const { data } = healthResponseSchema.parse(res.body)
    expect(data).toMatchObject({ server: 'ok', database: 'connected' })
  })

  it('returns 503 when the database is disconnected', async () => {
    // Pretend the connection dropped, without really closing it.
    const readyState = vi
      .spyOn(mongoose.connection, 'readyState', 'get')
      .mockReturnValue(mongoose.ConnectionStates.disconnected)
    const res = await request(app).get('/api/v1/health')
    readyState.mockRestore()

    expect(res.status).toBe(503)
    const { data } = healthResponseSchema.parse(res.body)
    expect(data).toMatchObject({ server: 'ok', database: 'disconnected' })
  })
})
