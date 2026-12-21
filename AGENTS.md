# AGENTS.md: AI CRM

Instructions for any AI coding agent working in this repo (Claude Code, Cursor, Codex, ...).

## About the project

- Multi-tenant SaaS CRM: organizations, team roles, contacts, leads, deals pipeline (Kanban), activities, tasks, dashboard, real-time updates, background jobs, and AI features.
- Portfolio project for **Arfat**, a computer science student learning full-stack development. AI agents write the code; **Arfat must understand every concept**. The quality bar is production-grade: clean, tested, secure, documented.

## Where things are

| File                   | Read it when                                                                |
| ---------------------- | --------------------------------------------------------------------------- |
| `PLAN.md`              | always first: the ordered task list. Work on **one task at a time**.        |
| `docs/PROGRESS.md`     | to see what is done and the current task                                    |
| `docs/ARCHITECTURE.md` | system design, folder structure, auth, tenancy, permissions, jobs, AI rules |
| `docs/DATABASE.md`     | models, fields, indexes                                                     |
| `docs/API.md`          | endpoints, response and error formats, socket events                        |
| `docs/UI.md`           | pages, shared components, UX rules                                          |
| `docs/DECISIONS.md`    | why each tool was chosen                                                    |
| `docs/CONCEPTS.md`     | Arfat's learning notes                                                      |
| `.claude/rules/`       | detailed backend, frontend and testing conventions                          |

Read only the sections the current task needs.

## Stack

- **Client:** React 19, Vite, TypeScript 6, Tailwind CSS v4, shadcn/ui, React Router, TanStack Query, TanStack Table, Zustand, React Hook Form, zod, dnd-kit, Recharts, cmdk, Socket.io client.
- **Server:** Node.js 22+, Express 5, TypeScript 6 (dev: tsx, build: tsdown), Mongoose (MongoDB Atlas), zod, JWT, bcrypt, pino, Redis, BullMQ, Socket.io.
- **Shared:** `packages/shared` holds zod schemas, types, constants and the permissions map.
- **Tests:** Vitest, Supertest, mongodb-memory-server, Testing Library, Playwright.

## Commands (run from the repo root)

```
npm install          # install everything
npm run dev          # client :5173 + server :5000
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit for all workspaces
npm test             # all tests
npm run build        # production build
```

## Non-negotiable rules

1. **Tenant isolation.** `orgId` comes only from `req.auth`. Every query on tenant data filters by `orgId`. Another organization's record returns 404.
2. **Validate every input** (body, query, params) with zod schemas from `packages/shared`.
3. **Every route is protected** by `authenticate` + `requirePermission`, except the public routes listed in `docs/API.md`.
4. **No secrets in code.** Config only through `server/src/config/env.ts`. Never commit `.env`.
5. **TypeScript strict.** No `any`, no `@ts-ignore` without a comment explaining why.
6. **Tests are part of the task.** New endpoints get tests for success, 400, 401, 403 and cross-tenant 404. Never skip or delete a failing test to get green.
7. **Stay in scope.** Do only the current task. No unrelated refactors. Note other problems in `docs/PROGRESS.md` under "Notes".
8. **New dependency?** Say why, prefer well-maintained popular packages, and add a row to `docs/DECISIONS.md`.
9. **Keep docs true.** If a model, endpoint or page changes, update `docs/DATABASE.md`, `docs/API.md` or `docs/UI.md` in the same task.
10. **Git:** one branch per task, named `task/<id>-<short-name>` (e.g. `task/0.3-testing-ci`). Commit only when Arfat asks. Push and open a Pull Request only when he asks (use `gh` if it is installed, otherwise give him the GitHub link). Never push to `main` directly. Commit messages use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`).
11. **Cross-platform:** Arfat develops on Windows with Node.js 26 LTS. npm scripts must work in PowerShell (use `cross-env`, `rimraf`, no `rm -rf` or `export`).

## Teaching mode (always on)

Arfat learns concepts, not by typing code. So:

- **Before coding:** explain the plan in simple English (5–8 bullets): what we build, which files change, which packages are added and why. Wait for his OK.
- **After coding:** explain each new concept: a real-life analogy → where it is in our code (file path) → why we did it this way → one interview question with a model answer. Add these to `docs/CONCEPTS.md`.
- **Language:** short sentences, simple words. Explain a technical term the first time you use it.
- **Show, don't just tell:** give the exact URL or steps so Arfat can see the feature working.

## Definition of done (for every task)

- [ ] Every "Done when" item in `PLAN.md` is verified
- [ ] lint, typecheck, tests and build pass
- [ ] Loading, empty and error states exist for new UI
- [ ] Docs updated (`PLAN.md` ticked, `docs/PROGRESS.md` row, `docs/CONCEPTS.md` entries, other docs if changed)
- [ ] Concepts explained to Arfat + commit message suggested
