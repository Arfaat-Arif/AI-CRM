---
name: check
description: Run all quality checks (lint, typecheck, tests, build) for the AI CRM and fix any failures. Use before saying a task is done.
---

Run the project's quality checks from the repo root and make them pass.

1. Run, in order (skip a script that doesn't exist yet and say so):
   - `npm run lint`
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
2. If something fails:
   - Read the error carefully and find the real cause.
   - Fix the code, not the check. Never skip or delete tests, add `@ts-ignore`, or turn off lint rules to get green.
   - Re-run until everything passes.
3. Report a short table:

| Check     | Result           |
| --------- | ---------------- |
| Lint      | ✅ / ❌          |
| Typecheck | ✅ / ❌          |
| Tests     | ✅ X passed / ❌ |
| Build     | ✅ / ❌          |

If you fixed something, explain in 1–2 simple sentences what was wrong.
