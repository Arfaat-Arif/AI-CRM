# AI CRM

[![CI](https://github.com/Arfaat-Arif/AI-CRM/actions/workflows/ci.yml/badge.svg)](https://github.com/Arfaat-Arif/AI-CRM/actions/workflows/ci.yml)

A multi-tenant SaaS CRM for small businesses. Each company signs up, invites its team, tracks leads through a sales pipeline, manages customers, and gets help from a built-in AI assistant. Built with the MERN stack.

> Work in progress. Features are being added step by step (see the roadmap below).

## Tech stack

| Part             | Technology                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Frontend         | React, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query & Table, dnd-kit, Recharts |
| Backend          | Node.js, Express, TypeScript, zod, JWT, Socket.io, BullMQ                                   |
| Database & cache | MongoDB (Atlas) with Mongoose, Redis                                                        |
| AI               | Provider-agnostic LLM layer (summaries, lead scoring, email drafts, assistant chat)         |
| Testing & DevOps | Vitest, Supertest, Playwright, GitHub Actions, Docker                                       |

## Roadmap

| Phase                | Highlights                                                                                                       | Status         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------- |
| 0. Foundation        | TypeScript monorepo, error handling, logging, tests, CI, app shell                                               | 🟡 In progress |
| 1. Auth & teams      | Sign-up, JWT + refresh rotation, roles, invitations, tenant isolation                                            | ⬜             |
| 2. Core CRM          | Contacts, leads, deals Kanban, activity timeline, tasks, audit log, first live deploy                            | ⬜             |
| 3. Power features    | Analytics dashboard, Ctrl+K command palette, CSV import/export, files, custom fields                             | ⬜             |
| 4. Scale & real-time | Redis caching, background jobs, live updates, notifications, signed webhooks, workflow automations               | ⬜             |
| 5. AI                | Summaries, lead scoring, email drafts, natural-language search, assistant                                        | ⬜             |
| 6. Production        | API keys, Swagger docs, 2FA + Google sign-in, security, k6 load tests, E2E tests, monitoring, Docker, deployment | ⬜             |

Full task list: [PLAN.md](PLAN.md). Design docs: [docs/](docs/).

## Project structure

```
ai-crm/
├── client/            # React + Vite + TypeScript (what the user sees)
├── server/            # Express + TypeScript API (business logic + database)
├── packages/shared/   # zod schemas and types used by both client and server
├── docs/              # architecture, database, API, UI, decisions, learning notes
├── .github/           # CI (GitHub Actions) and Dependabot settings
├── PLAN.md            # step-by-step build plan
└── AGENTS.md          # instructions for AI coding agents
```

## Run it locally

You need [Node.js](https://nodejs.org) **22 LTS or newer** and a free [MongoDB Atlas](https://www.mongodb.com/atlas) database.

```bash
npm install                                   # installs client, server and shared at once
cp server/.env.example server/.env            # then put your MongoDB connection string in server/.env
npm run dev                                   # starts the server (:5000) and the client (:5173)
```

Open http://localhost:5173. You should see **Server: ok** and **Database: connected**. The API itself answers at http://localhost:5000/api/v1/health.

If a variable in `server/.env` is missing or wrong, the server stops at startup and lists every problem (see `server/.env.example` for all variables).

## Scripts

| Command                 | What it does                                    |
| ----------------------- | ----------------------------------------------- |
| `npm run dev`           | Run client and server together with live reload |
| `npm run build`         | Production build of server and client           |
| `npm start`             | Run the built server                            |
| `npm run typecheck`     | TypeScript check in every workspace             |
| `npm run lint`          | ESLint                                          |
| `npm run format`        | Format all files with Prettier                  |
| `npm test`              | Run all server and client tests once            |
| `npm run test:watch`    | Re-run tests when a file changes                |
| `npm run test:coverage` | Tests + coverage report (`coverage/index.html`) |

## Tests

Server tests use an in-memory MongoDB, never your Atlas database (the test setup refuses any address that isn't `127.0.0.1` or `localhost`). The first `npm test` downloads that MongoDB once (about 770 MB on Windows, stored in `~/.cache/mongodb-binaries`); after that a full run takes about 10 seconds.

Every Pull Request and every push to `main` runs lint, format check, typecheck, tests with coverage and the build on GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).
