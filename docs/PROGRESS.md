# Progress

**Current task:** 0.4 Frontend foundation (next)

## Session log

Add one row per finished task. Newest at the bottom.

| Date       | Task         | What changed                                                                                                                                                                                                                                                                                                                                        | Commit                                                                       |
| ---------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 2026-12-14 | Stage 1      | Express server with `/api/health`, MongoDB connection, React (Vite + Tailwind) status page, in JavaScript                                                                                                                                                                                                                                           | (included in the 0.1 commit)                                                 |
| 2026-12-14 | Planning     | PLAN.md, AGENTS.md, CLAUDE.md, docs/, `.claude/` rules and commands                                                                                                                                                                                                                                                                                 | `docs: add project plan and agent instructions`                              |
| 2026-12-14 | 0.1          | TypeScript monorepo: npm workspaces (`client`, `server`, `packages/shared`), strict TS, shared zod health schema, tsx + tsdown for the server, ESLint + Prettier, root scripts                                                                                                                                                                      | `chore: convert to TypeScript monorepo with npm workspaces`                  |
| 2026-12-20 | 0.2          | `app.ts`/`server.ts` split, zod env validation, pino + pino-http with request ids, `AppError` + error handler + JSON 404, helmet, CORS, rate limit, `validate()`, `/api/v1/health` (200/503), graceful shutdown, shared error codes and envelopes                                                                                                   | `feat(server): env validation, logging, error handling, security middleware` |
| 2026-12-20 | Plan upgrade | Added 2.9 first deploy, 3.6 custom fields, 4.5 signed webhooks, 4.6 workflow automations, 6.3 two-factor + Google sign-in, 6.5 k6 load tests, 6.7 monitoring; branch + Pull Request workflow; Node.js 26 LTS                                                                                                                                        | `docs: upgrade plan with advanced features`                                  |
| 2026-12-21 | 0.3          | Vitest (one run, server + client projects), Supertest, in-memory MongoDB replica set (pinned 8.0.40) with a local-only safety guard, 21 tests (health 200/503, 404, bad JSON 400, 413, `validate()` details, `X-Request-Id`, client render), V8 coverage, GitHub Actions CI on Node 26 (`.nvmrc`), Dependabot, tsdown `deps.alwaysBundle`, CI badge | `test: add Vitest, Supertest and GitHub Actions CI`                          |

## Notes and known issues

- MongoDB Atlas: free cluster (AWS Mumbai) connected and verified on 2026-12-20 (`Database: connected`).
- TypeScript is pinned to 6.0 because `typescript-eslint` doesn't support TypeScript 7 yet. Upgrade when it does.
- `validate()` types: Express's own types give inline arrow handlers raw types; type controllers explicitly as `RequestHandler<Params, unknown, Body, Query>` (see comment in `middleware/validate.ts`).
- Use Node.js 26 LTS everywhere (Node 25 is end-of-life; `npm install` warned `EBADENGINE` for tsdown on Node 25). CI reads the version from `.nvmrc`.
- The test MongoDB is pinned to 8.0.40 (`MONGODB_VERSION` in `server/src/test/globalSetup.ts`), the same version the Atlas cluster runs (checked with `buildInfo` on 2026-12-21). When Atlas upgrades the cluster, update that constant.
- The first test run on Windows downloads a 772 MB MongoDB zip (took about 6 minutes); later runs take about 10 seconds. npm 11 skips install scripts that aren't approved, so mongodb-memory-server's own `postinstall` download never runs: the binary downloads on the first test run instead.
- Dependabot ignores TypeScript major updates (`ignore` rule in `.github/dependabot.yml`) because `typescript-eslint` doesn't support TS 7 yet. Remove the rule when it does.
- Not tested yet: `server.ts`, `db.ts` (they start the real server) and the production branch of the 500 handler (generic message). Coverage shows them as uncovered.
- `client/src/App.tsx` still calls `fetch` inside the component; task 0.4 moves it to `lib/api.ts` + TanStack Query.
- Production logs include all response headers per request (pino-http default). Trim the `res` serializer if log volume matters (task 6.5).
