@AGENTS.md

## Claude Code notes

- Slash commands for this repo: `/next-task` (do the next task in PLAN.md), `/next-task 2.3` (a specific task), `/check` (lint, typecheck, tests, build), `/explain <topic>` (simple explanation), `/status` (progress).
- Detailed conventions in `.claude/rules/` load automatically when you work on server, client or test files. Follow them.
- Use plan mode or a written plan before editing, and wait for Arfat's approval. Then implement without stopping for small decisions; pick the option that matches the docs.
- Run `/check` before saying a task is done.
- If a task is too big for one session, split it, finish the first part properly, and write the rest as sub-tasks in `PLAN.md`.
