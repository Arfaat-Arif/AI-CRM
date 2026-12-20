import type { Request, RequestHandler } from 'express'
import type { z } from 'zod'
import type { ErrorDetail } from '@ai-crm/shared'
import { AppError } from '../lib/AppError'

interface Schemas<P extends z.ZodType, B extends z.ZodType, Q extends z.ZodType> {
  params?: P
  body?: B
  query?: Q
}

// Checks req.params, req.body and req.query against zod schemas (from packages/shared).
// Bad input → 400 VALIDATION_ERROR listing every wrong field.
// Good input → the parsed (cleaned, converted) values replace the raw ones,
// and the next handlers get correct TypeScript types for them.
//
// Usage: router.post('/', validate({ body: createContactSchema }), controller.create)
//
// Type the controller explicitly: RequestHandler<Params, unknown, Body, Query>.
// Express's own types give inline arrow functions the raw types (any body, string query),
// but if a typed controller doesn't match the schemas, TypeScript reports an error here.
export function validate<
  P extends z.ZodType = z.ZodType<Request['params']>,
  B extends z.ZodType = z.ZodType<unknown>,
  Q extends z.ZodType = z.ZodType<Request['query']>,
>(schemas: Schemas<P, B, Q>): RequestHandler<z.output<P>, unknown, z.output<B>, z.output<Q>> {
  return (req, _res, next) => {
    const details: ErrorDetail[] = []

    // Parse one part of the request. Returns the parsed value, or undefined when there is
    // no schema for this part or it is invalid (its errors are collected, not thrown yet).
    function check(part: 'params' | 'body' | 'query', schema: z.ZodType | undefined) {
      if (!schema) return undefined
      const result = schema.safeParse(req[part])
      if (result.success) return { value: result.data }
      for (const issue of result.error.issues) {
        details.push({ path: [part, ...issue.path].join('.'), message: issue.message })
      }
      return undefined
    }

    const params = check('params', schemas.params)
    const body = check('body', schemas.body)
    const query = check('query', schemas.query)

    if (details.length > 0) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid input', details)

    if (params) req.params = params.value as z.output<P>
    if (body) req.body = body.value as z.output<B>
    // Express 5: req.query is a getter with no setter, so `req.query = ...` throws.
    // Instead we put an own "query" property on this request, which hides the getter.
    if (query) {
      Object.defineProperty(req, 'query', {
        value: query.value,
        enumerable: true,
        configurable: true,
      })
    }
    next()
  }
}
