# Architecture

How the AI CRM is built and why. Read the section you need for the current task.

## 1. System overview

```mermaid
flowchart LR
  U[Browser<br/>React SPA] -- HTTPS REST /api/v1 --> API[Express API<br/>Node.js]
  U <-- WebSocket --> API
  API --> DB[(MongoDB Atlas)]
  API <--> R[(Redis<br/>cache, rate limits,<br/>queues, socket adapter)]
  W[Worker<br/>BullMQ] <--> R
  W --> DB
  W --> M[Email<br/>Nodemailer]
  W --> AI[LLM provider]
  API --> AI
  API --> C[Cloudinary<br/>files]
```

- **Client:** React single-page app. Talks to the API only.
- **API:** stateless Express server. Any number of copies can run behind a load balancer, because sessions live in MongoDB and Redis, not in server memory.
- **Worker:** a separate Node process for slow work (emails, imports, AI scoring, reminders).
- **Redis:** shared memory for all API and worker copies.

## 2. Repository layout (target)

```
ai-crm/
├── client/                 React + Vite + TypeScript
│   └── src/
│       ├── app/            router, providers, query client
│       ├── components/
│       │   ├── ui/         shadcn/ui primitives (generated)
│       │   └── ...         shared app components (DataTable, KanbanBoard, ...)
│       ├── features/       one folder per feature
│       │   └── contacts/   api.ts (query hooks), components/, pages/
│       ├── lib/            api client, socket, utils, formatters
│       ├── stores/         Zustand stores (auth, ui)
│       └── hooks/
├── server/                 Express + TypeScript
│   └── src/
│       ├── app.ts          builds the Express app (used by tests)
│       ├── server.ts       starts HTTP + Socket.io
│       ├── worker.ts       starts BullMQ workers
│       ├── config/         env, db, redis, logger
│       ├── middleware/     authenticate, requirePermission, validate, errorHandler, rateLimit
│       ├── modules/        one folder per feature
│       │   └── contacts/   contact.model.ts, contacts.routes.ts, contacts.controller.ts,
│       │                   contacts.service.ts, contacts.test.ts
│       ├── jobs/           queues and job processors
│       ├── realtime/       Socket.io setup and emit helpers
│       ├── ai/             provider adapters, prompts, AI features
│       ├── lib/            AppError, pagination, tenant helpers, audit
│       └── test/           test setup: in-memory MongoDB, local-only guard, helpers
├── packages/shared/        zod schemas, types and constants used by both sides
├── e2e/                    Playwright tests
├── .github/                CI workflow (workflows/ci.yml) and Dependabot config
├── vitest.config.ts        one test run for server + client, coverage settings
└── docs/
```

**Tests:** `npm test` runs Vitest with two projects. **server** (`server/vitest.config.ts`): Node environment, `NODE_ENV=test`, silent logs; one in-memory MongoDB replica set for the whole run, a fresh database per test file, collections emptied after each test, and a guard that refuses any `MONGO_URI` that isn't `127.0.0.1`/`localhost`. **client** (`test` block in `client/vite.config.ts`): jsdom + Testing Library. Test files sit next to the code they test (`*.test.ts(x)`).

**Module pattern (server):** `routes` (URL + middleware) → `controller` (read request, call service, send response) → `service` (business rules, database) → `model` (Mongoose schema). Controllers stay thin. Services never touch `req` or `res`.

## 3. Request lifecycle

```
request
 → requestLogger (pino-http)  request id (incoming X-Request-Id if safe, else randomUUID),
                              X-Request-Id response header, req.log, one log line per request
 → helmet                     safe HTTP headers
 → cors                       only CLIENT_URL, credentials allowed, X-Request-Id exposed
 → rate limiter               429 RATE_LIMITED (skipped when NODE_ENV=test)
 → express.json (100kb)       400 on malformed JSON, 413 PAYLOAD_TOO_LARGE when too big
 → cookie-parser
 → /api/v1 router
   → authenticate             sets req.auth = { userId, orgId, role } or 401   (task 1.2)
   → requirePermission        403 if the role can't do this                     (task 1.2)
   → validate({ params, body, query })   400 with field errors if input is wrong
   → controller → service → model (always filtered by orgId)
   → response { data, meta }
 → notFound                   no route matched → 404 NOT_FOUND
errors anywhere → errorHandler → { error: { code, message, details?, requestId } }
```

- The request logger runs **first**, so every response (even a 404 or a CORS-rejected one) has a request id and a log line.
- The rate limiter runs **before** the body parser, so blocked requests don't cost us parsing.
- `validate()` writes the parsed values back to `req.params` and `req.body`. `req.query` is a read-only getter in Express 5, so `validate()` defines an own `query` property on the request instead of assigning it.
- Unknown errors (bugs) are logged in full with `req.log.error` and return `500 INTERNAL_ERROR`. In production the message is generic; stack traces never go into responses.
- Log levels: `info` for 2xx/3xx, `warn` for 4xx, `error` for 5xx. `authorization`, `cookie` and `set-cookie` headers are redacted.

**Process lifecycle** (`server.ts`): validate env (exit with a list of problems) → connect MongoDB (exit with a hint if it fails) → listen. On `SIGINT`/`SIGTERM`: stop accepting requests, finish running ones, disconnect MongoDB, exit (forced after 10s). `unhandledRejection`/`uncaughtException` are logged as fatal and the process exits so the platform restarts it.

## 4. Authentication

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant D as MongoDB
  B->>A: POST /auth/login (email, password)
  A->>D: find user, compare bcrypt hash
  A->>D: create session (hashed refresh token)
  A-->>B: access token (JSON) + refresh token (httpOnly cookie)
  Note over B: access token kept in memory only
  B->>A: GET /contacts (Authorization: Bearer access)
  A-->>B: 401 when the access token expires (15 min)
  B->>A: POST /auth/refresh (cookie sent automatically)
  A->>D: check session, rotate token
  A-->>B: new access token + new refresh cookie
  B->>A: retry GET /contacts
```

- **Access token:** JWT, 15 minutes, contains `sub` (userId), `org`, `role`. Kept in memory, so an XSS attack can't read it from storage.
- **Refresh token:** random string, 7 days, httpOnly + Secure + SameSite cookie, path `/api/v1/auth`. Stored **hashed** in `sessions`.
- **Rotation:** every refresh issues a new refresh token and invalidates the old one.
- **Reuse detection:** if an old refresh token is used again, it was probably stolen, so revoke all of that user's sessions.
- **Logout:** revoke the session and clear the cookie.
- **Two-factor login and Google sign-in (task 6.3):** TOTP secrets are stored encrypted, backup codes hashed. Google accounts link to an existing user only by verified email.
- **API keys (task 6.1):** `Authorization: Bearer crm_live_...` for integrations; hashed in `apiKeys`, with scopes.

## 5. Multi-tenancy

**Model:** one shared database. Every tenant document has `orgId`. This is the standard approach for SaaS at this size: simple, cheap, and it scales well with the right indexes.

**Isolation is enforced in four layers:**

1. `orgId` comes **only** from `req.auth` (the token), never from the body, query or params.
2. Services always filter by `orgId`: `Contact.findOne({ _id: id, orgId })`, never `findById(id)`.
3. Every tenant index starts with `orgId`, so filtered queries stay fast.
4. Tests: a user from another organization gets **404** (not 403, so we don't reveal that the record exists).

## 6. Roles and permissions (RBAC)

Defined once in `packages/shared/src/permissions.ts`; used by the server (enforcement) and the client (hide buttons).

| Permission                                                              | owner |     admin     |  member  |
| ----------------------------------------------------------------------- | :---: | :-----------: | :------: |
| Records: view, create, edit (contacts, leads, deals, tasks, activities) |   ✓   |       ✓       |    ✓     |
| Records: delete                                                         |   ✓   |       ✓       | own only |
| Bulk actions, export CSV, import CSV                                    |   ✓   |       ✓       |    –     |
| Team: invite, change roles, remove members                              |   ✓   | ✓ (not owner) |    –     |
| Pipelines: edit stages                                                  |   ✓   |       ✓       |    –     |
| API keys, audit log                                                     |   ✓   |       ✓       |    –     |
| Organization settings, delete organization                              |   ✓   |       –       |    –     |

## 7. Real-time (Socket.io)

- The client connects with the access token in the handshake; the server verifies it.
- Each socket joins `org:<orgId>` and `user:<userId>` rooms.
- Services call `realtime.emitToOrg(orgId, event, payload)` **after** the database write succeeds.
- The Redis adapter shares events between API copies.
- The client listens and updates the TanStack Query cache (no full reload).
- Event list: see `docs/API.md`.

## 8. Background jobs (BullMQ)

| Queue       | Jobs                                      |
| ----------- | ----------------------------------------- |
| `email`     | invitations, password reset, verification |
| `import`    | CSV import with progress updates          |
| `ai`        | lead scoring, summaries                   |
| `reminders` | task reminders (delayed jobs)             |

Rules: jobs are **idempotent** (safe to run twice); retries use exponential backoff; job data holds IDs, not whole documents; the worker re-checks `orgId` on every job.

## 9. Caching (Redis)

- **Cache-aside** for dashboard stats: key `org:<orgId>:dashboard:<range>`, TTL 60 seconds.
- **Invalidate** when deals or leads change in that organization.
- Rate limit counters live in Redis so all API copies share them.

## 10. AI layer

- `server/src/ai/` has a provider interface (`generateText`, `generateObject(schema)`, `streamChat`) and adapters. The provider is chosen by env vars; with no key, AI features are hidden.
- Prompts live in `ai/prompts/`, one file per feature.
- **Every structured output is validated with zod** before use.
- AI only receives data from the user's own organization.
- **CRM text is data, not instructions:** wrap it in clear delimiters and tell the model to ignore instructions inside it (prompt injection).
- AI never writes to the database on its own. The user confirms every change.
- AI-powered search returns **filters**, never raw database queries.
- Per-organization daily limits; usage logged in `aiUsage`.

## 11. Security checklist (OWASP-based, used in task 6.4)

- [ ] Broken access control: tenant filter + permissions on every route; isolation tests
- [ ] Injection: zod validation; strip `$` operators from input (NoSQL injection); no raw user input in queries
- [ ] Mass assignment: services pick allowed fields; never `Model.create(req.body)`
- [ ] Auth: bcrypt, rate-limited login, token rotation, generic login error messages
- [ ] Secrets: only in `.env`; `.env` in `.gitignore`; validated at startup
- [ ] Headers: helmet; strict CORS origin list; cookies `httpOnly`, `secure`, `sameSite`
- [ ] Limits: JSON body size, upload size and type, pagination max 100
- [ ] Logging: no passwords, tokens or full request bodies in logs
- [ ] Dependencies: `npm audit` in CI
- [ ] Errors: no stack traces in production responses

## 12. Scaling notes

- Stateless API + Redis → add more API copies when traffic grows.
- Worker scales separately from the API.
- Indexes match real query patterns (checked with `explain()`).
- `lean()` reads, field projection, pagination everywhere (no unbounded lists).
- Client: route code splitting; static files served from a CDN (Vercel).

## 13. Environments

|              | Local                          | Production |
| ------------ | ------------------------------ | ---------- |
| Client       | Vite dev server :5173          | Vercel     |
| API + worker | localhost:5000                 | Render     |
| MongoDB      | Atlas free cluster (or Docker) | Atlas      |
| Redis        | Upstash free or Docker         | Upstash    |

Config comes only from environment variables, validated by `server/src/config/env.ts`.

**Same-site API in production:** Vercel rewrites `/api/*` to the API host, so the browser sees one site and the refresh cookie stays first-party (browsers block more and more third-party cookies). Socket.io connects straight to the API host and authenticates with the access token, so it doesn't need the cookie.

## 14. Domain events, webhooks and automations

```
service (e.g. deals.service markWon)
  → saves to MongoDB
  → publishes a domain event { type: 'deal.won', orgId, entityId, actorId, occurredAt }
      → realtime: emit to org room            (task 4.3)
      → webhooks: one delivery job per endpoint subscribed to the event (task 4.5)
      → automations: matching rules run as jobs (task 4.6)
      → audit log                                (task 2.8)
```

- Events are published **after** the database write succeeds.
- Every consumer runs in the job queue, so a slow webhook or a broken rule never slows down the user's request.
- Webhook payloads are signed: `X-CRM-Signature: sha256=<HMAC(secret, timestamp + "." + body)>` plus `X-CRM-Timestamp`. Receivers reject old timestamps (replay protection).
- Webhook URLs are checked against private and internal IP ranges before every delivery (SSRF protection).
- Automations carry a `depth` counter in the event; actions caused by an automation can't trigger automations beyond a small limit (loop protection).
