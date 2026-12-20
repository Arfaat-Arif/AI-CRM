---
name: next-task
description: Implement the next unchecked task from PLAN.md (or a given task number) step by step, test it, update the docs, and teach the concepts to Arfat.
disable-model-invocation: true
---

Do ONE task from `PLAN.md`. Task requested: $ARGUMENTS
(If no task number is given, use the first unchecked task.)

## 1. Understand

- Read the task in `PLAN.md` and the top of `docs/PROGRESS.md`.
- Check that earlier tasks it depends on are done. If not, say so and stop.
- Read only the doc sections this task needs (`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API.md`, `docs/UI.md`).
- Look at the existing code you will touch.

## 2. Plan (wait for approval)

Explain to Arfat in simple English, 5–8 bullets:

- what we will build and what he will be able to see when it's done
- which files will be created or changed
- which new packages we add and why (one line each)
- anything he must do himself (e.g. create an account, add an env var)

Then ask: "Shall I start?" and wait.

## 3. Build

- Follow `AGENTS.md` and `.claude/rules/`.
- Work in small steps. Keep files small and clean.
- Write the tests listed in the rules as you go.

## 4. Verify

- Run the checks (lint, typecheck, tests, build). Fix the real cause of any failure.
- Go through every **Done when** item in `PLAN.md` and confirm it.
- Tell Arfat exactly how to see it working (commands, URL, clicks).

## 5. Update docs

- Tick the task `[x]` in `PLAN.md`.
- Add a row to `docs/PROGRESS.md` and set **Current task** to the next one.
- Add new concepts to `docs/CONCEPTS.md` (use the format at the top of that file).
- Update `docs/DATABASE.md`, `docs/API.md`, `docs/UI.md`, `docs/DECISIONS.md`, `README.md` if anything changed.

## 6. Teach and finish

Reply with:

1. **What we built** (3–5 bullets)
2. **How to try it** (steps)
3. **Concepts** (each: simple analogy → where in our code → why)
4. **Interview practice**: 2 questions. Ask Arfat to answer in his own words before showing model answers.
5. **Commit message** (Conventional Commits). Don't commit unless he asks.

Stop after this one task.
