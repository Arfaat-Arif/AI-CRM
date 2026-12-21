# AI CRM: Build Plan

A multi-tenant SaaS CRM built with MERN + TypeScript. This file is the single list of work, done **one task at a time**, in order.

- Each task = one Claude Code session = one branch (`task/<id>-<short-name>`) = one Pull Request.
- A task is done only when its **Done when** items are verified and `/check` passes.
- After each task: tick the box here, add a row to `docs/PROGRESS.md`, add new concepts to `docs/CONCEPTS.md`.

## How we work (for Arfat)

1. Open the `ai-crm` folder in Claude Code.
2. Type `/next-task`. Claude reads this plan and explains what it will build, in simple words.
3. Read the plan. Ask questions. Say **go**.
4. Claude builds it, tests it, and shows you how to see it working.
5. Try it yourself in the browser.
6. Read the concepts Claude explains. Ask `/explain <topic>` for anything unclear.
7. Commit on the task branch with the suggested message, push it, and open a **Pull Request** on GitHub.
8. When the CI checks are green (from task 0.3), merge the Pull Request, then run `git switch main` and `git pull`.
9. Repeat.

Useful commands: `/next-task`, `/next-task 2.3` (a specific task), `/check`, `/explain <topic>`, `/status`.

---

## Phase 0: Foundation

#### [x] 0.1 Monorepo + TypeScript

- **Build:** Convert to npm workspaces: `client/`, `server/`, `packages/shared/`. Convert all Stage 1 code to TypeScript (strict). Root scripts: `dev` (client + server together via `concurrently`), `build`, `lint`, `typecheck`, `test`, `format`. ESLint + Prettier for the whole repo. Update README run steps.
- **Done when:** `npm install` and `npm run dev` from the root start both apps; the health page still shows Server/Database status; `npm run lint` and `npm run typecheck` pass.
- **Learn:** monorepo, npm workspaces, TypeScript types and `strict`, linting vs formatting.
- **Commit:** `chore: convert to TypeScript monorepo with npm workspaces`

#### [x] 0.2 Server foundation

- **Build:** Split `app.ts` (Express app) from `server.ts` (starts listening). `config/env.ts` validates env vars with zod and crashes with a clear message if one is missing. Logger (pino + pino-http with request id). `AppError` class + central error handler + JSON 404. `helmet`, `cors` (credentials), `cookie-parser`, basic rate limit. All routes under `/api/v1`. `validate()` middleware using zod schemas from `packages/shared`. `/api/v1/health` reports db status.
- **Done when:** a missing `MONGO_URI` stops the server with a readable message; unknown routes and thrown errors return `{ error: { code, message } }`; logs show method, url, status, time.
- **Learn:** middleware order, env validation, structured logging, centralized error handling, API versioning.
- **Commit:** `feat(server): env validation, logging, error handling, security middleware`

#### [ ] 0.3 Testing + CI

- **Build:** Vitest + Supertest + mongodb-memory-server for the server (test against `app`, no real port). Vitest + Testing Library for the client. Server tests: health 200/503, 404 shape, malformed JSON 400, 413, `validate()` field details, `X-Request-Id`. One client render test. Coverage report. GitHub Actions workflow on every push and Pull Request: install (`npm ci`), lint, typecheck, test, build, on **Node.js 26** (add `.nvmrc` with `26`). Replace tsdown's deprecated `noExternal` with the option its warning recommends (`deps.alwaysBundle`).
- **Arfat does:** on GitHub → Settings → Branches, protect `main`: require a Pull Request and the CI check to pass before merging.
- **Done when:** `npm test` passes locally; the first Pull Request shows a green CI check; the build has no tsdown warning; README shows a CI badge.
- **Learn:** unit vs integration tests, test database, CI pipeline, branch protection, Pull Requests.
- **Commit:** `test: add Vitest, Supertest and GitHub Actions CI`

#### [ ] 0.4 Frontend foundation

- **Build:** React Router (lazy-loaded routes), TanStack Query provider, shadcn/ui setup (button, input, card, dialog, sheet, dropdown, toast/sonner, skeleton, avatar, badge), light/dark theme with toggle, `AppShell` (collapsible sidebar, topbar, content area), placeholder pages for every main route in `docs/UI.md`, `lib/api.ts` axios client, error boundary, 404 page.
- **Done when:** you can click through all sidebar pages; dark mode works and is remembered; layout works on mobile width (375px).
- **Learn:** client-side routing, code splitting, server state vs client state, component libraries, CSS variables for theming.
- **Commit:** `feat(client): app shell, routing, theming and UI kit`

## Phase 1: Auth, teams and multi-tenancy

#### [ ] 1.1 Sign-up and login API

- **Build:** `Organization`, `User`, `Session` models (see `docs/DATABASE.md`). `POST /auth/register` creates an organization and its owner. `login`, `refresh`, `logout`, `me`. Passwords hashed with bcrypt. Short-lived access token (JWT, 15 min) + refresh token in an httpOnly cookie (7 days) stored hashed in `sessions`, rotated on every refresh, with reuse detection.
- **Done when:** tests cover register, login, wrong password, refresh rotation, reused refresh token revokes the sessions, logout. `passwordHash` never appears in any response.
- **Learn:** hashing vs encryption, JWT, access vs refresh tokens, httpOnly cookies, token rotation.
- **Commit:** `feat(auth): register, login, refresh token rotation, logout`

#### [ ] 1.2 Tenant isolation + roles (RBAC)

- **Build:** `authenticate` middleware sets `req.auth = { userId, orgId, role }`. Permissions map + `requirePermission()` middleware (roles: owner, admin, member; see `docs/ARCHITECTURE.md`). Tenant helpers so every tenant query includes `orgId`. Test helpers: `createTestOrg()`, `loginAs()`.
- **Done when:** a test proves a user from Org A gets **404** when reading Org B's record, and a member gets **403** on an admin-only route.
- **Learn:** authentication vs authorization, multi-tenancy, RBAC, why 404 (not 403) for other tenants' data.
- **Commit:** `feat(auth): tenant context and role-based permissions`

#### [ ] 1.3 Auth screens

- **Build:** Login and Register pages (React Hook Form + zod from `packages/shared`). Auth store (Zustand) keeps the access token in memory. Axios interceptor: on 401, call `/auth/refresh` once, then retry (queue parallel requests). Protected routes, redirect after login, user menu with logout. Restore the session on page reload.
- **Done when:** register → land on dashboard; reload keeps you logged in; logout returns to login; protected pages redirect when logged out.
- **Learn:** controlled forms, client-side validation, interceptors, protected routes, where to store tokens and why.
- **Commit:** `feat(client): login, register and session handling`

#### [ ] 1.4 Team invitations

- **Build:** Email service (Nodemailer; in development use Ethereal or log the link). Invitations API (create, list, revoke, preview by token, accept). Accept-invite page (set name + password). Settings → Team page: members list, change role, remove member, pending invites.
- **Done when:** owner invites an email → opens the link → new user joins the same organization with the chosen role; members can't open team settings.
- **Learn:** one-time tokens, token expiry, email sending, TTL indexes.
- **Commit:** `feat(team): invitations and member management`

#### [ ] 1.5 Password reset + email verification

- **Build:** Forgot/reset password flow, email verification, stricter rate limits on auth routes, "verify your email" banner.
- **Done when:** reset link works once and expires; wrong/expired tokens show a clear error; too many login attempts return 429.
- **Learn:** rate limiting, account enumeration (why "if this email exists..." wording).
- **Commit:** `feat(auth): password reset, email verification, auth rate limits`

## Phase 2: Core CRM

#### [ ] 2.1 Contacts API

- **Build:** A typed route helper, so controllers get their request types from the zod schemas automatically (no hand-written `RequestHandler<...>` types). `Contact` model with indexes. CRUD, list with pagination, sorting, filters (owner, tags, created date), text search, bulk actions (assign owner, add tag, delete). Members can only delete their own contacts.
- **Done when:** tests cover CRUD, pagination meta, filters, search, validation errors, tenant isolation, permission rules.
- **Learn:** REST, CRUD, pagination, MongoDB indexes, text search, bulk operations.
- **Commit:** `feat(contacts): contacts API with search, filters and bulk actions`

#### [ ] 2.2 DataTable + Contacts pages

- **Build:** Reusable `DataTable` (TanStack Table): server-side pagination, sorting, filters, column visibility, row selection + bulk action bar, state kept in the URL. Contacts list page, create/edit form in a side sheet, contact detail page.
- **Done when:** you can create, edit, search, filter, sort, paginate, bulk-tag and delete contacts; refreshing the page keeps filters; loading, empty and error states all look right.
- **Learn:** reusable components, URL state, query keys and cache invalidation, optimistic UI.
- **Commit:** `feat(client): DataTable component and contacts pages`

#### [ ] 2.3 Activities timeline

- **Build:** `Activity` model (note, call, email, meeting, system) linked to a contact, lead or deal. API + `ActivityTimeline` component with an "add activity" composer. Update `lastActivityAt` on the record.
- **Done when:** adding a note or call shows it at the top of the contact's timeline instantly.
- **Learn:** polymorphic relations, compound indexes for timelines, denormalization.
- **Commit:** `feat(activities): activity timeline for records`

#### [ ] 2.4 Pipelines + Deals API

- **Build:** `Pipeline` (custom stages per organization, default pipeline created at sign-up) and `Deal` models. Deals CRUD, filter by pipeline/owner/status, `PATCH /deals/:id/move` with stage + position, mark won/lost with reason.
- **Done when:** tests cover moving a deal between stages, ordering inside a stage, and won/lost.
- **Learn:** ordering items (fractional positions), embedded vs referenced documents.
- **Commit:** `feat(deals): pipelines and deals API`

#### [ ] 2.5 Kanban board

- **Build:** Deals board with drag and drop (dnd-kit), optimistic updates with rollback on error, column totals, quick-add deal, deal detail page (timeline, contact, value, stage history), won/lost actions. Keyboard accessible.
- **Done when:** dragging a card saves its new stage and order; a failed save moves the card back and shows a toast.
- **Learn:** drag and drop, optimistic updates, rollback, accessibility for drag and drop.
- **Commit:** `feat(client): deals Kanban board with drag and drop`

#### [ ] 2.6 Leads

- **Build:** `Lead` model. API + UI: list (DataTable), statuses (new, contacted, qualified, unqualified, converted), assign to a teammate, lead detail with timeline. **Convert lead** → creates a contact and a deal in one step.
- **Done when:** converting a lead creates both records, links them, and marks the lead converted; converting twice is blocked.
- **Learn:** state machines (allowed status changes), transactions, idempotency.
- **Commit:** `feat(leads): leads management and lead conversion`

#### [ ] 2.7 Tasks and follow-ups

- **Build:** `Task` model linked to records. API + "My tasks" page (today, upcoming, overdue), tasks panel on record pages, complete/reopen, priority.
- **Done when:** overdue tasks are highlighted; completing a task logs a system activity on the linked record.
- **Learn:** date handling and time zones, derived views.
- **Commit:** `feat(tasks): tasks and follow-ups`

#### [ ] 2.8 Audit log

- **Build:** Audit service called on create/update/delete of core records (who, what, changed fields, when, IP). Settings → Audit log page for admins with filters.
- **Done when:** editing a contact's email shows the old and new value in the audit log.
- **Learn:** audit trails, diffs, why logs must be append-only.
- **Commit:** `feat(audit): audit log for core records`

#### [ ] 2.9 First deployment (live demo v1)

- **Build:** Deploy what exists so far: API on Render (or Railway / Fly.io), client on Vercel, a separate production database on Atlas. Production env vars on each host. Vercel rewrites `/api/*` to the API, so the refresh cookie stays first-party (same site). Host health check on `/api/v1/health`. Auto-deploy from `main`.
- **Done when:** the live URL works: sign up, log in, contacts, deals board. README shows the live demo link.
- **Learn:** environments, build-time vs runtime config, first-party vs third-party cookies, cold starts on free hosting.
- **Commit:** `chore: first production deployment`

## Phase 3: Power features

#### [ ] 3.1 Dashboard

- **Build:** MongoDB aggregation endpoints: totals, pipeline value by stage, won vs lost, leads by source, team leaderboard, activity over time. Dashboard page with stat cards, charts (Recharts) and a date-range picker.
- **Done when:** numbers match the data (checked with a seed script); charts work in dark mode.
- **Learn:** aggregation pipelines, `$group`, `$match`, `$facet`.
- **Commit:** `feat(dashboard): analytics dashboard with charts`

#### [ ] 3.2 Global search + command palette

- **Build:** `GET /search?q=` across contacts, leads and deals. Command palette (cmdk) on **Ctrl+K**: search records, jump to pages, quick actions (new contact, new deal).
- **Done when:** Ctrl+K → type a name → Enter opens the record.
- **Learn:** debouncing, keyboard shortcuts, search relevance.
- **Commit:** `feat: global search and command palette`

#### [ ] 3.3 CSV import and export

- **Build:** Export contacts/leads to CSV (streamed). Import wizard: upload → map columns → preview with validation errors → import → summary report.
- **Done when:** a 1,000-row CSV imports with a clear report of skipped rows and why.
- **Learn:** streams, file parsing, batch inserts, partial failures.
- **Commit:** `feat: CSV import wizard and export`

#### [ ] 3.4 File attachments

- **Build:** Upload files to Cloudinary (signed uploads), attach to contacts/deals, list and delete. Size/type limits.
- **Done when:** a PDF attached to a deal can be opened and deleted; oversized files are rejected.
- **Learn:** multipart uploads, signed URLs, why files don't go in MongoDB.
- **Commit:** `feat: file attachments`

#### [ ] 3.5 Settings

- **Build:** Organization profile (name, logo, currency, time zone), user profile (name, avatar, password change), pipeline stage editor (add, rename, reorder, delete with deal reassignment).
- **Done when:** changing currency updates all money values in the app.
- **Learn:** settings design, formatting money and dates with `Intl`.
- **Commit:** `feat(settings): organization, profile and pipeline settings`

#### [ ] 3.6 Custom fields

- **Build:** Admins add their own fields to contacts, leads and deals (text, number, date, dropdown, checkbox, URL). Definitions are stored per organization; values live in a `customFields` object on each record. The server builds a zod validator from the definitions at runtime. Fields appear automatically in forms, detail pages, table columns (sortable) and filters.
- **Done when:** an admin adds a "Budget" (number) field to deals → it shows in the deal form, the deals table and the filters; a wrong type is rejected with 400; deleting a field definition never deletes data silently.
- **Learn:** dynamic schemas, building validators at runtime, wildcard indexes, trade-offs of flexible data.
- **Commit:** `feat: custom fields per organization`

## Phase 4: Scale and real-time

#### [ ] 4.1 Redis caching + rate limiting

- **Build:** Redis connection (Upstash free tier or Docker). Cache-aside for dashboard queries with invalidation when deals/leads change. Move rate limiting to a Redis store. Health check reports Redis.
- **Done when:** second dashboard load is served from cache (visible in logs); cache clears after a deal changes.
- **Learn:** caching strategies, TTL, cache invalidation, why rate limits need shared storage.
- **Commit:** `feat: Redis caching and distributed rate limiting`

#### [ ] 4.2 Background jobs

- **Build:** BullMQ queues (email, import, reminders) and a separate worker process (`npm run worker`). Move emails and CSV import to jobs with progress. Schedule task reminders. Retries with backoff.
- **Done when:** a big import runs in the background while the UI shows progress; a failing email job retries.
- **Learn:** queues, workers, retries, idempotent jobs, why slow work leaves the request.
- **Commit:** `feat: background jobs with BullMQ`

#### [ ] 4.3 Real-time updates

- **Build:** Socket.io with token auth at connection, rooms per organization and per user, Redis adapter. Live updates on the Kanban board and lead assignment.
- **Done when:** two browser windows: moving a deal in one moves it in the other within a second.
- **Learn:** WebSockets vs HTTP, rooms, scaling sockets across servers.
- **Commit:** `feat: real-time updates with Socket.io`

#### [ ] 4.4 Notification center

- **Build:** `Notification` model, created for assignments, mentions in notes, task reminders, import done. Bell icon with unread count, dropdown list, mark read / mark all read, live via sockets.
- **Done when:** assigning a lead to a teammate shows a notification on their screen instantly.
- **Learn:** fan-out, read/unread state, TTL cleanup.
- **Commit:** `feat: notification center`

#### [ ] 4.5 Outgoing webhooks

- **Build:** Settings → Webhooks: register URLs for events (`contact.created`, `lead.converted`, `deal.won`, ...). Services publish **domain events**; a queue job delivers them with an HMAC-SHA256 signature and timestamp header, retries with exponential backoff, and a delivery log (status code, time, error). "Send test event" and "Redeliver" buttons. Auto-disable an endpoint after repeated failures. Block private and internal IP addresses (SSRF protection).
- **Done when:** a signed `deal.won` event arrives at a test URL (e.g. webhook.site) and the signature verifies; a failing endpoint is retried and every attempt shows in the delivery log.
- **Learn:** webhooks, domain events, HMAC signatures, replay protection, SSRF, at-least-once delivery.
- **Commit:** `feat: signed outgoing webhooks`

#### [ ] 4.6 Workflow automations

- **Build:** A rules engine on top of domain events. **Trigger** (record created, field changed, stage changed, task overdue) → **conditions** (equals, greater than, contains, is empty) → **actions** (create task, assign owner round-robin, add tag, send notification, send email, call webhook). Settings → Automations page with a visual rule builder, on/off switch and run history. Runs in the job queue. Loop protection (an automation can't trigger itself forever).
- **Done when:** the rule "when a lead becomes _qualified_ and its value is over 100,000 → assign it round-robin to the sales team and create a follow-up task due tomorrow" works, and each run (with its result) appears in the run history.
- **Learn:** event-driven architecture, rule engines, idempotency, preventing infinite loops.
- **Commit:** `feat: workflow automations`

## Phase 5: AI features

#### [ ] 5.1 AI service layer

- **Build:** `ai` module with a provider interface (`generateText`, `generateObject(schema)`, `streamChat`) and one adapter (Claude, Gemini or OpenAI: whichever key you have). Prompts in their own files. All structured output validated with zod. Per-organization daily limit + usage logging.
- **Done when:** a test with a fake provider passes; the app works normally when no AI key is set (AI buttons hidden).
- **Learn:** LLM APIs, prompts, structured output, adapters (design pattern), cost control.
- **Commit:** `feat(ai): provider-agnostic AI service`

#### [ ] 5.2 AI summaries

- **Build:** "Summarize" on contact and deal pages: reads the timeline and returns a short summary + next best action. Cached until new activity.
- **Done when:** summary appears in a card with "generated at" time and a regenerate button.
- **Learn:** context building, caching AI results, prompt injection (CRM text is data, not instructions).
- **Commit:** `feat(ai): contact and deal summaries`

#### [ ] 5.3 AI lead scoring

- **Build:** Background job scores leads 0–100 with a one-line reason. Score badge in the leads table; sort by score.
- **Done when:** new leads get a score automatically within a minute.
- **Learn:** async AI processing, structured output, explainability.
- **Commit:** `feat(ai): lead scoring`

#### [ ] 5.4 AI email drafts

- **Build:** "Draft follow-up email" on contacts/deals: choose tone and goal → editable draft → copy or log as an email activity.
- **Done when:** the draft uses real details from the record and is never saved without the user clicking.
- **Learn:** human-in-the-loop AI, prompt templates.
- **Commit:** `feat(ai): follow-up email drafts`

#### [ ] 5.5 Natural-language search

- **Build:** Type "qualified leads from Lahore worth over 50k" → AI returns filters (validated with zod) → the normal list API runs them. Show the filters as editable chips.
- **Done when:** invalid or unsafe AI output is rejected; filters are shown, not hidden.
- **Learn:** why the AI makes filters instead of database queries (security).
- **Commit:** `feat(ai): natural-language search`

#### [ ] 5.6 AI assistant chat

- **Build:** Side panel assistant with streaming answers (Server-Sent Events). Read-only tools scoped to the user's organization: search contacts, get deal, pipeline summary, my tasks. Markdown rendering, conversation history in the session.
- **Done when:** "Which deals are closing this month?" returns a correct, streamed answer with links to records.
- **Learn:** streaming, SSE, tool use / function calling, least privilege for AI.
- **Commit:** `feat(ai): CRM assistant chat with tools`

## Phase 6: Production and launch

#### [ ] 6.1 API keys

- **Build:** Settings → API keys: create (shown once), list, revoke. Keys stored hashed with scopes (read, write). Auth middleware accepts `Authorization: Bearer <api-key>` for integrations. Needed for the MCP server project.
- **Done when:** a key can call `GET /contacts` from Postman; a revoked key gets 401.
- **Learn:** API key design, hashing, scopes.
- **Commit:** `feat: API keys for integrations`

#### [ ] 6.2 API documentation

- **Build:** OpenAPI spec generated from zod schemas; Swagger UI at `/api/docs`.
- **Done when:** every endpoint is listed with request/response examples.
- **Learn:** OpenAPI, API contracts.
- **Commit:** `docs: OpenAPI spec and Swagger UI`

#### [ ] 6.3 Two-factor login + Google sign-in

- **Build:** Two-factor authentication with an authenticator app (TOTP): setup with a QR code, confirm with a code, 10 one-time backup codes (stored hashed), code required at login when enabled. Owners can require 2FA for the whole organization. "Sign in with Google" (OAuth 2.0 / OpenID Connect with PKCE): links to an existing account only by verified email, otherwise creates a new organization.
- **Done when:** with 2FA on, login asks for the 6-digit code; a backup code works exactly once; Google sign-in creates or links the account correctly.
- **Learn:** TOTP, OAuth 2.0 vs OpenID Connect, PKCE, account-linking risks.
- **Commit:** `feat(auth): two-factor login and Google sign-in`

#### [ ] 6.4 Security hardening

- **Build:** Go through the OWASP Top 10 checklist in `docs/ARCHITECTURE.md`: headers, CORS, cookie flags, NoSQL injection, mass assignment, rate limits, body size limits, dependency audit. Fix and document findings.
- **Done when:** a security section in the README lists what is protected and how.
- **Learn:** OWASP Top 10, defense in depth.
- **Commit:** `security: hardening pass`

#### [ ] 6.5 Performance + load testing

- **Build:** Check slow queries with `explain()`, add missing indexes, lean queries, route-level code splitting, bundle analysis, Lighthouse run. Load test with **k6** (login, list contacts, move a deal) against a production build; record requests per second and p95 latency before and after the optimizations.
- **Done when:** Lighthouse scores and k6 results (requests per second, p95 latency) are in the README.
- **Learn:** query plans, bundle size, Core Web Vitals, load testing, percentiles (p95).
- **Commit:** `perf: optimizations and k6 load tests`

#### [ ] 6.6 End-to-end tests

- **Build:** Playwright tests: sign up, invite teammate, create contact, move a deal, convert a lead. Run in CI.
- **Done when:** the E2E suite passes in GitHub Actions.
- **Learn:** E2E vs integration tests, test stability.
- **Commit:** `test: Playwright end-to-end tests`

#### [ ] 6.7 Monitoring

- **Build:** Sentry for server and client errors (tagged with request id and organization id, no personal data), source maps uploaded at build time, an uptime monitor on `/api/v1/health` with email alerts, slow-query logging for MongoDB.
- **Done when:** a test error in production shows up in Sentry with its request id; the uptime monitor shows the API as up.
- **Learn:** observability (logs, metrics, traces), error tracking, alerting.
- **Commit:** `chore: error tracking and uptime monitoring`

#### [ ] 6.8 Docker

- **Build:** Dockerfiles for server, worker and client (multi-stage). `docker-compose.yml` with MongoDB and Redis for one-command local setup.
- **Done when:** `docker compose up` runs the full app.
- **Learn:** containers, images, multi-stage builds, compose.
- **Commit:** `chore: Docker and docker-compose`

#### [ ] 6.9 Seed data + demo account

- **Build:** `npm run seed` creates a realistic demo organization (contacts, leads, deals, activities, tasks). Read-only demo login for recruiters, reset nightly.
- **Done when:** the demo account shows a full, realistic dashboard.
- **Learn:** fake data generation, demo safety.
- **Commit:** `feat: seed script and demo account`

#### [ ] 6.10 Production deployment

- **Build:** Upgrade the deployment from task 2.9: Redis (Upstash) and the worker process, production CORS and cookie settings, deploy only after CI passes, preview deployments for Pull Requests, rollback steps written in the README.
- **Done when:** the live URL works with the demo account, including real-time updates and background jobs.
- **Learn:** CI/CD, preview environments, zero-downtime deploys, rollbacks.
- **Commit:** `chore: production deployment with worker and Redis`

#### [ ] 6.11 Portfolio polish

- **Build:** README with screenshots and a GIF, architecture diagram, feature list, tech stack, live demo link and demo login, "what I learned". Resume bullet points for this project.
- **Done when:** a recruiter can understand the project in 30 seconds from the README.
- **Commit:** `docs: portfolio-ready README`

## Phase 7: Next projects (separate repos, planned later)

- [ ] **7.1 `ai-crm-mcp`**: MCP server for this CRM (uses API keys from 6.1). Tools: search contacts, get deal, create lead, add note, list tasks, pipeline summary. Published to npm.
- [ ] **7.2 Project 3**: real-time chat app or URL shortener with analytics.
