# API

Base URL: `/api/v1`. JSON in, JSON out. Update this file whenever an endpoint changes.

## Conventions

**Auth:** `Authorization: Bearer <access token>` (or an API key from task 6.1). Public routes are marked 🌐.

**Success:**

```json
{ "data": { ... } }
{ "data": [ ... ], "meta": { "page": 1, "limit": 20, "total": 134, "totalPages": 7 } }
```

**Error:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [{ "path": "body.email", "message": "Invalid email address" }],
    "requestId": "0b6f0c9e-3f6c-4a51-9a59-6a1f2f3c8d21"
  }
}
```

- `details` is only present for validation errors. `path` starts with the part of the request: `body.`, `query.` or `params.`.
- `requestId` is in every error body. Every response (success or error) also has an `X-Request-Id` header with the same value. If the caller sends a safe `X-Request-Id` (letters, digits, `_`, `-`, max 128), it is reused; otherwise the server creates one.
- The envelope schemas and error codes live in `packages/shared/src/api.ts` (`errorResponseSchema`, `errorCodeSchema`, `dataResponseSchema`).
- Every response has the rate-limit headers `RateLimit` and `RateLimit-Policy` (IETF draft 8); a 429 also has `Retry-After`. Limit: 300 requests per IP per 15 minutes.

| Status | When                                             | `code` examples                             |
| ------ | ------------------------------------------------ | ------------------------------------------- |
| 400    | invalid input or malformed JSON body             | `VALIDATION_ERROR`                          |
| 401    | not logged in / token expired                    | `UNAUTHENTICATED`, `TOKEN_EXPIRED`          |
| 403    | logged in but not allowed                        | `FORBIDDEN`                                 |
| 404    | not found **or belongs to another organization** | `NOT_FOUND`                                 |
| 409    | duplicate / invalid state change                 | `CONFLICT`, `INVALID_TRANSITION`            |
| 413    | JSON body larger than 100kb                      | `PAYLOAD_TOO_LARGE`                         |
| 429    | rate limited                                     | `RATE_LIMITED`                              |
| 500    | unexpected                                       | `INTERNAL_ERROR` (no details in production) |

**Lists:** `?page=1&limit=20&sort=-createdAt&q=ali&ownerId=...&tags=vip,lahore`

- `limit` max 100. `sort` = field name, `-` prefix for descending; only whitelisted fields.
- Unknown query params are rejected (400).

## Endpoints

### Health

| Method | Path         | Notes                                                                                                                                                                                                                                |
| ------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/health` 🌐 | `{ data: { server: "ok", database: "connected" \| "disconnected", uptime } }` (`uptime` in seconds). **200** when the database is connected, **503** otherwise (same body). `Cache-Control: no-store`. `redis` is added in task 4.1. |

### Auth

| Method | Path                       | Notes                                                               |
| ------ | -------------------------- | ------------------------------------------------------------------- |
| POST   | `/auth/register` 🌐        | `{ orgName, name, email, password }` → creates org + owner, logs in |
| POST   | `/auth/login` 🌐           | `{ email, password }` → `{ accessToken, user }` + refresh cookie    |
| POST   | `/auth/refresh` 🌐         | uses cookie → new access token + rotated cookie                     |
| POST   | `/auth/logout`             | revokes session, clears cookie                                      |
| GET    | `/auth/me`                 | current user + organization + permissions                           |
| POST   | `/auth/forgot-password` 🌐 | always returns 200 (no account enumeration)                         |
| POST   | `/auth/reset-password` 🌐  | `{ token, password }`                                               |
| POST   | `/auth/verify-email` 🌐    | `{ token }`                                                         |

### Organization and team

| Method      | Path                                  | Permission                |
| ----------- | ------------------------------------- | ------------------------- |
| GET / PATCH | `/org`                                | read: all · update: owner |
| GET         | `/members`                            | all                       |
| PATCH       | `/members/:id`                        | admin+ (role change)      |
| DELETE      | `/members/:id`                        | admin+                    |
| GET / POST  | `/invitations`                        | admin+                    |
| DELETE      | `/invitations/:id`                    | admin+                    |
| GET         | `/invitations/token/:token` 🌐        | preview (org name, role)  |
| POST        | `/invitations/token/:token/accept` 🌐 | `{ name, password }`      |

### Contacts

| Method               | Path               | Notes                                                             |
| -------------------- | ------------------ | ----------------------------------------------------------------- |
| GET                  | `/contacts`        | list; filters: `q, ownerId, tags, source, createdFrom, createdTo` |
| POST                 | `/contacts`        |                                                                   |
| GET / PATCH / DELETE | `/contacts/:id`    | delete: own records for members                                   |
| POST                 | `/contacts/bulk`   | `{ ids, action: assign \| tag \| delete, value }` (admin+)        |
| GET                  | `/contacts/export` | CSV stream (admin+)                                               |
| POST                 | `/contacts/import` | multipart CSV + column mapping → `{ importJobId }` (admin+)       |

### Leads

| Method               | Path                 | Notes                                                           |
| -------------------- | -------------------- | --------------------------------------------------------------- |
| GET / POST           | `/leads`             | filters: `q, status, assignedTo, source, minScore`              |
| GET / PATCH / DELETE | `/leads/:id`         | status changes follow the allowed transitions                   |
| POST                 | `/leads/:id/convert` | `{ pipelineId?, dealTitle?, dealValue? }` → `{ contact, deal }` |
| POST                 | `/leads/bulk`        | assign / tag / delete                                           |

### Pipelines and deals

| Method               | Path                                 | Notes                                                                         |
| -------------------- | ------------------------------------ | ----------------------------------------------------------------------------- |
| GET / POST           | `/pipelines`                         | create: admin+                                                                |
| PATCH / DELETE       | `/pipelines/:id`                     | edit stages; delete needs `{ moveDealsToStageId }`                            |
| GET                  | `/deals`                             | `pipelineId, ownerId, status, q`; `view=board` returns deals grouped by stage |
| POST                 | `/deals`                             |                                                                               |
| GET / PATCH / DELETE | `/deals/:id`                         |                                                                               |
| PATCH                | `/deals/:id/move`                    | `{ stageId, beforeId?, afterId? }` → server computes `position`               |
| POST                 | `/deals/:id/won` · `/deals/:id/lost` | lost needs `{ reason }`                                                       |

### Activities and tasks

| Method                | Path                             | Notes                                                                                 |
| --------------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| GET                   | `/activities`                    | `relatedKind, relatedId` (required), cursor pagination                                |
| POST / PATCH / DELETE | `/activities`, `/activities/:id` |                                                                                       |
| GET / POST            | `/tasks`                         | `assignee=me`, `status`, `due=today \| overdue \| upcoming`, `relatedKind, relatedId` |
| PATCH / DELETE        | `/tasks/:id`                     |                                                                                       |

### Dashboard, search, notifications

| Method | Path                      | Notes                                           |
| ------ | ------------------------- | ----------------------------------------------- |
| GET    | `/dashboard/summary`      | `from, to` → totals, won/lost, conversion rate  |
| GET    | `/dashboard/pipeline`     | value by stage                                  |
| GET    | `/dashboard/leaderboard`  | per user                                        |
| GET    | `/dashboard/trends`       | activity and deals over time                    |
| GET    | `/search`                 | `q` → `{ contacts, leads, deals }` (top 5 each) |
| GET    | `/notifications`          | `unread=true`                                   |
| PATCH  | `/notifications/:id/read` |                                                 |
| POST   | `/notifications/read-all` |                                                 |

### Files, audit, imports, API keys

| Method        | Path                   | Notes                                   |
| ------------- | ---------------------- | --------------------------------------- |
| POST          | `/files/sign`          | get a signed Cloudinary upload          |
| POST / DELETE | `/files`, `/files/:id` | save metadata after upload / delete     |
| GET           | `/audit-logs`          | admin+; `actorId, entityKind, from, to` |
| GET           | `/imports/:id`         | import job status and errors            |
| GET / POST    | `/api-keys`            | admin+; key returned **once** on create |
| DELETE        | `/api-keys/:id`        | revoke                                  |

### AI (task 5.x)

| Method | Path                       | Notes                                    |
| ------ | -------------------------- | ---------------------------------------- |
| POST   | `/ai/contacts/:id/summary` | summary + next action                    |
| POST   | `/ai/deals/:id/summary`    |                                          |
| POST   | `/ai/leads/:id/score`      | queues scoring                           |
| POST   | `/ai/email-draft`          | `{ relatedKind, relatedId, tone, goal }` |
| POST   | `/ai/search`               | `{ query, entity }` → `{ filters }`      |
| POST   | `/ai/chat`                 | Server-Sent Events stream                |

### Advanced features

| Method         | Path                                                         | Notes                                                              |
| -------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ |
| GET / POST     | `/custom-fields`                                             | `?entity=deal`; create: admin+ (task 3.6)                          |
| PATCH / DELETE | `/custom-fields/:id`                                         | admin+; delete deactivates the definition, values stay             |
| GET / POST     | `/webhooks`                                                  | admin+; secret returned **once** on create (task 4.5)              |
| PATCH / DELETE | `/webhooks/:id`                                              | admin+                                                             |
| POST           | `/webhooks/:id/test`                                         | sends a signed `ping` event                                        |
| GET            | `/webhooks/:id/deliveries`                                   | delivery log, newest first                                         |
| POST           | `/webhook-deliveries/:id/redeliver`                          | admin+                                                             |
| GET / POST     | `/automations`                                               | admin+ (task 4.6)                                                  |
| PATCH / DELETE | `/automations/:id`                                           | admin+; `isActive` toggles a rule                                  |
| GET            | `/automations/:id/runs`                                      | run history                                                        |
| POST           | `/auth/2fa/setup` · `/auth/2fa/enable` · `/auth/2fa/disable` | QR code / confirm with a code / turn off (needs a code) (task 6.3) |
| POST           | `/auth/2fa/verify` 🌐                                        | second login step: `{ challengeToken, code }`                      |
| POST           | `/auth/2fa/backup-codes`                                     | new set of backup codes (shown once)                               |
| GET            | `/auth/google` 🌐 · `/auth/google/callback` 🌐               | Google sign-in (OAuth 2.0 + PKCE)                                  |

### Docs

`GET /api/docs` 🌐: Swagger UI (task 6.2).

## Socket.io events (server → client)

| Event                                                           | Room        | Payload                             |
| --------------------------------------------------------------- | ----------- | ----------------------------------- |
| `deal:created` · `deal:updated` · `deal:moved` · `deal:deleted` | `org:<id>`  | deal (or `{ id }`)                  |
| `lead:assigned`                                                 | `user:<id>` | lead                                |
| `notification:new`                                              | `user:<id>` | notification                        |
| `import:progress`                                               | `user:<id>` | `{ importJobId, processed, total }` |
| `dashboard:stale`                                               | `org:<id>`  | `{}`: refetch dashboard             |
