import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { errorResponseSchema } from '@ai-crm/shared'
import { app } from './app'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

describe('app', () => {
  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nope')

    expect(res.status).toBe(404)
    const { error } = errorResponseSchema.parse(res.body)
    expect(error).toMatchObject({ code: 'NOT_FOUND', message: 'Route GET /api/v1/nope not found' })
  })

  it('returns 400 when the body is not valid JSON', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"name": ')

    expect(res.status).toBe(400)
    const { error } = errorResponseSchema.parse(res.body)
    expect(error).toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Request body is not valid JSON',
    })
  })

  it('returns 413 when the body is over 100kb', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .send({ text: 'x'.repeat(101 * 1024) })

    expect(res.status).toBe(413)
    expect(errorResponseSchema.parse(res.body).error.code).toBe('PAYLOAD_TOO_LARGE')
  })

  describe('X-Request-Id', () => {
    it('creates a new id and puts the same id in the error body', async () => {
      const res = await request(app).get('/api/v1/nope')

      const id = res.headers['x-request-id']
      expect(id).toMatch(UUID)
      expect(errorResponseSchema.parse(res.body).error.requestId).toBe(id)
    })

    it('reuses a safe id sent by the caller', async () => {
      const res = await request(app).get('/api/v1/health').set('X-Request-Id', 'trace-123')

      expect(res.headers['x-request-id']).toBe('trace-123')
    })

    it('replaces an unsafe id with a new one', async () => {
      const res = await request(app).get('/api/v1/health').set('X-Request-Id', 'bad id <script>')

      expect(res.headers['x-request-id']).toMatch(UUID)
    })
  })
})
