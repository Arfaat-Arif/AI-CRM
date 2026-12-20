# Progress

**Current task:** 0.2 Server foundation (next)

## Session log

Add one row per finished task. Newest at the bottom.

| Date       | Task     | What changed                                                                                                                                                                   | Commit                                                      |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| 2026-12-14 | Stage 1  | Express server with `/api/health`, MongoDB connection, React (Vite + Tailwind) status page, in JavaScript                                                                      | (included in the 0.1 commit)                                |
| 2026-12-14 | Planning | PLAN.md, AGENTS.md, CLAUDE.md, docs/, `.claude/` rules and commands                                                                                                            | `docs: add project plan and agent instructions`             |
| 2026-12-14 | 0.1      | TypeScript monorepo: npm workspaces (`client`, `server`, `packages/shared`), strict TS, shared zod health schema, tsx + tsdown for the server, ESLint + Prettier, root scripts | `chore: convert to TypeScript monorepo with npm workspaces` |

## Notes and known issues

- The `Database: connected` state still needs checking on a real MongoDB Atlas cluster (it was tested with no database: `disconnected`).
- TypeScript is pinned to 6.0 because `typescript-eslint` doesn't support TypeScript 7 yet. Upgrade when it does.
