# Progress

**Current task:** 0.3 Testing + CI (next)

## Session log

Add one row per finished task. Newest at the bottom.

| Date       | Task         | What changed                                                                                                                                                                                                                                      | Commit                                                                       |
| ---------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 2026-12-14 | Stage 1      | Express server with `/api/health`, MongoDB connection, React (Vite + Tailwind) status page, in JavaScript                                                                                                                                         | (included in the 0.1 commit)                                                 |
| 2026-12-14 | Planning     | PLAN.md, AGENTS.md, CLAUDE.md, docs/, `.claude/` rules and commands                                                                                                                                                                               | `docs: add project plan and agent instructions`                              |
| 2026-12-14 | 0.1          | TypeScript monorepo: npm workspaces (`client`, `server`, `packages/shared`), strict TS, shared zod health schema, tsx + tsdown for the server, ESLint + Prettier, root scripts                                                                    | `chore: convert to TypeScript monorepo with npm workspaces`                  |
| 2026-12-20 | 0.2          | `app.ts`/`server.ts` split, zod env validation, pino + pino-http with request ids, `AppError` + error handler + JSON 404, helmet, CORS, rate limit, `validate()`, `/api/v1/health` (200/503), graceful shutdown, shared error codes and envelopes | `feat(server): env validation, logging, error handling, security middleware` |
| 2026-12-20 | Plan upgrade | Added 2.9 first deploy, 3.6 custom fields, 4.5 signed webhooks, 4.6 workflow automations, 6.3 two-factor + Google sign-in, 6.5 k6 load tests, 6.7 monitoring; branch + Pull Request workflow; Node.js 26 LTS                                      | `docs: upgrade plan with advanced features`                                  |

## Notes and known issues

- MongoDB Atlas: free cluster (AWS Mumbai) connected and verified on 2026-12-20 (`Database: connected`).
- TypeScript is pinned to 6.0 because `typescript-eslint` doesn't support TypeScript 7 yet. Upgrade when it does.
- Task 0.3 must set `NODE_ENV=test` and a `MONGO_URI` (from mongodb-memory-server) before importing `app.ts`, because `config/env.ts` validates on import. Planned tests for 0.3: health 200/503, 404 shape, malformed JSON 400, 413, `validate()` field details, `X-Request-Id`.
- `validate()` types: Express's own types give inline arrow handlers raw types; type controllers explicitly as `RequestHandler<Params, unknown, Body, Query>` (see comment in `middleware/validate.ts`).
- tsdown warns that `noExternal` is deprecated (use `deps.alwaysBundle`). Build still works; fixed in task 0.3.
- Use Node.js 26 LTS everywhere (Node 25 is end-of-life; `npm install` warned `EBADENGINE` for tsdown on Node 25). CI uses `.nvmrc` from task 0.3.
- `client/src/App.tsx` still calls `fetch` inside the component; task 0.4 moves it to `lib/api.ts` + TanStack Query.
- Production logs include all response headers per request (pino-http default). Trim the `res` serializer if log volume matters (task 6.5).
