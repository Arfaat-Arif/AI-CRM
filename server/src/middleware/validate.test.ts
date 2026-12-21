import express, { type Request, type RequestHandler } from 'express'
import request from 'supertest'
import { z } from 'zod'
import { describe, expect, it } from 'vitest'
import { errorResponseSchema } from '@ai-crm/shared'
import { errorHandler } from './errorHandler'
import { requestLogger } from './requestLogger'
import { validate } from './validate'

const body = z.object({ name: z.string().min(1), email: z.email() })
const query = z.object({ page: z.coerce.number().int().min(1).default(1) })

// Sends back exactly what the handler received after validate() ran.
const echo: RequestHandler<
  Request['params'],
  unknown,
  z.output<typeof body>,
  z.output<typeof query>
> = (req, res) => {
  res.json({ data: { body: req.body, query: req.query } })
}

// A tiny app with one route, so validate() is tested on its own.
const app = express()
app.use(requestLogger)
app.use(express.json())
app.post('/signup', validate({ body, query }), echo)
app.use(errorHandler)

describe('validate()', () => {
  it('returns 400 with a detail for every invalid field', async () => {
    const res = await request(app).post('/signup?page=0').send({ name: '', email: 'not-an-email' })

    expect(res.status).toBe(400)
    const { error } = errorResponseSchema.parse(res.body)
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.details?.map((detail) => detail.path)).toEqual([
      'body.name',
      'body.email',
      'query.page',
    ])
  })

  it('gives the handler clean values: unknown keys removed, text converted to numbers', async () => {
    const res = await request(app)
      .post('/signup?page=2')
      .send({ name: 'Ada', email: 'ada@example.com', isAdmin: true })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      data: { body: { name: 'Ada', email: 'ada@example.com' }, query: { page: 2 } },
    })
  })
})
