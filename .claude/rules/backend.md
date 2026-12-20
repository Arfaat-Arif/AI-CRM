---
paths:
  - 'server/**/*'
  - 'packages/shared/**/*'
---

# Backend conventions

## Structure

- One folder per feature in `server/src/modules/<feature>/`: `<name>.model.ts`, `<feature>.routes.ts`, `<feature>.controller.ts`, `<feature>.service.ts`, `<feature>.test.ts`.
- **Routes:** URL + middleware only. **Controller:** read `req`, call one service function, send the response. **Service:** business rules and database work; never touches `req`/`res`; takes a context `{ orgId, userId, role }` as its first argument.
- `app.ts` builds the app (tests import it). `server.ts` only starts listening.

## Tenant safety

- Get `orgId` only from `req.auth`. Never read it from body, query or params.
- Tenant reads: `Model.findOne({ _id, orgId })`. **Never** `findById` on tenant data.
- Updates and deletes include `orgId` in the filter (`updateOne({ _id, orgId }, ...)`).
- When a record references another (e.g. `contactId` on a deal), check that the referenced record belongs to the same `orgId`.
- Aggregations start with `{ $match: { orgId } }`.

## Input and output

- Validate with `validate({ body, query, params })` using zod schemas from `packages/shared`. Unknown keys are stripped or rejected; never pass `req.body` straight into `create`/`update` (mass assignment).
- Success: `res.json({ data })` or `{ data, meta }` for lists. Errors: `throw new AppError(status, code, message, details?)`; the error handler formats them.
- Express 5 catches rejected promises: no `try/catch` just to forward errors.
- Lists: use the shared pagination helper; `limit` max 100; sort only on whitelisted fields.
- Use `.lean()` for reads that don't need document methods; select only needed fields.
- Never return `passwordHash`, token hashes or internal fields.

## Security

- Passwords: bcrypt (cost 12). Tokens (refresh, invite, reset, API key): random bytes, store **SHA-256 hash** only, compare hashes.
- Auth routes have stricter rate limits. Login errors are generic ("Invalid email or password").
- Config only from `config/env.ts`. No `process.env` anywhere else.
- Log with the pino logger (`req.log` or `logger`), never `console.log`. Don't log passwords, tokens or full bodies.

## Side effects

- Write an audit log entry for create/update/delete of core records (from task 2.8).
- Emit socket events **after** the database write succeeds (from task 4.3).
- Slow work (emails, imports, AI) goes to a BullMQ job (from task 4.2). Jobs are idempotent and re-check `orgId`.
- Multi-document writes that must succeed together use a MongoDB transaction (`session.withTransaction`).

## Models

- `timestamps: true`. Tenant models have `orgId: { type: ObjectId, required: true, index: true }`.
- Define indexes in the schema and list them in `docs/DATABASE.md`. Compound indexes start with `orgId`.
- Export the TypeScript type from the schema (`InferSchemaType`) or from the shared zod schema; don't hand-write duplicate types.
