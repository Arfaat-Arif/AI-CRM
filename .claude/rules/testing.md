---
paths:
  - '**/*.test.ts'
  - '**/*.test.tsx'
  - '**/tests/**/*'
  - 'e2e/**/*'
  - '**/vitest.config.*'
  - '**/playwright.config.*'
---

# Testing conventions

## Server (Vitest + Supertest)

- Import `app` from `app.ts`; don't start a real server.
- Use `MongoMemoryReplSet` (replica set, so transactions work). Clear collections between tests; each test sets up its own data.
- Use helpers: `createTestOrg()`, `createTestUser(org, role)`, `loginAs(user)` → auth header, and data factories.
- For every endpoint, test at least:
  1. success (correct status and body shape)
  2. invalid input → 400 with field details
  3. no token → 401
  4. role without permission → 403
  5. record from another organization → 404
- Mock external services (email, Cloudinary, AI provider, Redis when not needed). Never call real paid APIs in tests.

## Client (Vitest + Testing Library)

- Test what the user sees and does (`getByRole`, `userEvent`), not internal state.
- Mock the API layer (MSW or mocked hooks); test loading, empty and error states for important views.

## E2E (Playwright)

- Only critical journeys: sign up, invite, create contact, move deal, convert lead.
- Use `data-testid` only when there's no accessible role/label to select by.

## Rules

- Never skip, delete or weaken a failing test to make the suite pass. Fix the cause.
- Tests must pass on Windows and in GitHub Actions (Linux).
