# Concepts I learned

My notes for understanding the project and preparing for interviews.
Claude adds new concepts here after every task, using the same format.

**Format**

```
## Concept name  (task X.Y)
**Simple explanation:** a short explanation with a real-life example.
**In our project:** where it is used (file path).
**Why:** why we did it this way.
**Interview question:** ...
**Answer:** ...
```

---

## The MERN stack (Stage 1)

**Simple explanation:** Like a restaurant. **React** is the dining area the customer sees. **Express + Node** is the kitchen where the work happens. **MongoDB** is the storage room where everything is kept.
**In our project:** `client/` is React, `server/` is Express, MongoDB runs on Atlas.
**Why:** one language (JavaScript/TypeScript) for the whole app.
**Interview question:** What does each part of MERN do?
**Answer:** React builds the user interface in the browser. Express is a Node.js framework that receives HTTP requests and runs business logic. MongoDB stores the data as documents. React talks to Express through an API, and Express talks to MongoDB.

## API and routes (Stage 1)

**Simple explanation:** The API is the order slip between the dining area and the kitchen. A route is one type of order, at one address, like `GET /api/v1/health`.
**In our project:** `server/src/modules/health/health.routes.ts` defines `/api/v1/health`; `client/src/App.tsx` calls it with `fetch`.
**Why:** the frontend and backend stay separate and only talk through clear addresses.
**Interview question:** What happens when the page loads?
**Answer:** React runs `useEffect`, which sends `GET /api/v1/health`. Vite's proxy forwards it to the Express server on port 5000. Express checks the database connection and replies with JSON. React saves it in state and re-renders to show the status.

## Environment variables and .env (Stage 1)

**Simple explanation:** Secrets (like the database password) live in a `.env` file on your computer, not in the code.
**In our project:** `server/.env` (private) and `server/.env.example` (template, safe to share).
**Why:** code goes to GitHub; secrets must not. `.gitignore` keeps `.env` out of Git.
**Interview question:** Why don't you push `.env` to GitHub?
**Answer:** It contains secrets like database passwords and API keys. Anyone who sees the repo could use them. We commit `.env.example` with placeholder values instead, so others know which variables to set.

## npm packages (Stage 1)

**Simple explanation:** `package.json` is a shopping list of tools. `npm install` downloads them into `node_modules`.
**In our project:** `client/package.json`, `server/package.json`.
**Why:** `node_modules` is huge and can be recreated, so it is not pushed to GitHub. `package-lock.json` is pushed so everyone gets the exact same versions.
**Interview question:** What is the difference between `package.json` and `package-lock.json`?
**Answer:** `package.json` lists the packages and allowed version ranges. `package-lock.json` records the exact installed versions of every package (including dependencies of dependencies), so installs are the same on every machine.

## Middleware (Stage 1)

**Simple explanation:** Middleware is a security guard at the door. Every request passes through it before reaching a route.
**In our project:** `app.use(cors(...))` and `app.use(express.json())` in `server/src/app.ts`.
**Why:** shared checks (who may call us, reading JSON) are written once, not in every route.
**Interview question:** What is middleware in Express?
**Answer:** A function that receives the request and response, can change them or stop the request, and then calls `next()` to pass control on. Express runs middleware in the order you register it.

## CORS (Stage 1)

**Simple explanation:** Browsers block a website from calling an API on a different address unless the API says "this website is allowed".
**In our project:** `cors({ origin: CLIENT_URL })` allows only our React app.
**Why:** stops random websites from using our API from a user's browser.
**Interview question:** What is CORS and why do you get CORS errors?
**Answer:** Cross-Origin Resource Sharing is a browser security rule. A page from one origin (protocol + domain + port) can only read responses from another origin if that server sends the right `Access-Control-Allow-Origin` headers. You get CORS errors when the server doesn't allow your frontend's origin.

## Monorepo and npm workspaces (task 0.1)

**Simple explanation:** One big folder (one Git repo) holds several small projects: the client, the server and a shared package. Like one house with separate rooms that share the same front door.
**In our project:** the root `package.json` has `"workspaces": ["packages/*", "server", "client"]`. One `npm install` at the root installs everything, and there is one `package-lock.json`.
**Why:** the client and server can share code (`@ai-crm/shared`), and one command (`npm run dev`) starts both apps.
**Interview question:** What is a monorepo and why use one?
**Answer:** A monorepo keeps several related projects in one repository. With npm workspaces, one install sets up all of them and links local packages together. It makes sharing code (like validation schemas and types) easy and keeps versions in sync. The downside is that the repo grows bigger, so tooling (scripts, CI) must be organized.

## TypeScript (task 0.1)

**Simple explanation:** TypeScript is JavaScript with labels on your data. If a box is labelled "number", TypeScript stops you from putting text in it, before you even run the code.
**In our project:** every file is `.ts` / `.tsx`. `tsconfig.base.json` turns on `strict` mode. `npm run typecheck` checks all three workspaces.
**Why:** many bugs (wrong property name, missing value, wrong type) are caught in the editor instead of by users.
**Interview question:** What does `strict` mode do in TypeScript?
**Answer:** It turns on stricter checks, like `strictNullChecks` (you must handle `null`/`undefined`) and `noImplicitAny` (every value needs a known type). It catches more bugs at compile time. Professional projects usually enable it from the start because it is hard to add later.

## Shared schemas with zod (task 0.1)

**Simple explanation:** zod describes the shape of data once, like a form template. The server fills the form, and the client checks the form is filled correctly.
**In our project:** `packages/shared/src/health.ts` has `healthResponseSchema`. The server uses the `HealthResponse` type; the client calls `healthResponseSchema.parse(data)` to check the response.
**Why:** one source of truth. If the response shape changes, TypeScript shows errors on both sides.
**Interview question:** Why validate data at runtime if you already use TypeScript?
**Answer:** TypeScript types disappear when the code runs; they can't check data that comes from outside (API responses, user input, files). zod checks the real data at runtime, and `z.infer` creates the TypeScript type from the same schema, so we don't write the shape twice.

## Linting vs formatting (task 0.1)

**Simple explanation:** ESLint is a teacher who points out mistakes (unused variables, `any` types, wrong hook usage). Prettier is a tidy friend who arranges your code neatly (quotes, spaces, line length).
**In our project:** `eslint.config.js` (rules), `.prettierrc.json` (style). `npm run lint` and `npm run format:check`. VS Code formats on save (`.vscode/settings.json`).
**Why:** clean, consistent code that every developer (and AI) writes the same way.
**Interview question:** What is the difference between ESLint and Prettier?
**Answer:** ESLint analyzes code for problems and bad patterns, like unused variables or breaking the rules of React hooks. Prettier only changes how code looks, like quotes, indentation and line breaks. We use `eslint-config-prettier` so ESLint doesn't complain about style that Prettier controls.

## Development vs production build (task 0.1)

**Simple explanation:** In development we cook to taste while we work (fast, restarts on every change). For production we pack a ready meal (one optimized file).
**In our project:** dev: `tsx watch` runs the server's TypeScript directly; Vite serves the client with hot reload. Build: `tsdown` bundles the server into `server/dist/server.js`; `vite build` makes optimized files in `client/dist`.
**Why:** dev needs speed; production needs small, fast, plain JavaScript.
**Interview question:** What does `vite build` do?
**Answer:** It bundles all client code into a few optimized files: it converts TypeScript and JSX to JavaScript, removes unused code (tree shaking), minifies it, and adds content hashes to file names for caching. The result in `dist/` can be served as static files.

## Middleware order (task 0.2)

**Simple explanation:** An airport. You check in, then pass security, then passport control, then reach the gate. If you skip a step or swap two, things break. Express middleware is the same line of desks, in the order you `app.use()` them.
**In our project:** `server/src/app.ts`: request logger → helmet → cors → rate limiter → JSON body → cookies → `/api/v1` routes → `notFound` → `errorHandler`.
**Why:** the logger is first so even failed requests get an id and a log line. The rate limiter is before the body parser so blocked requests cost nothing. `notFound` and `errorHandler` are last because they catch whatever is left.
**Interview question:** Why must the Express error handler be registered last, and how does Express know it is an error handler?
**Answer:** Express runs middleware in registration order, and an error skips normal middleware until it finds an error handler after the point where it was thrown. If the error handler came first, errors from later routes would never reach it. Express recognizes an error handler because the function has four parameters: `(err, req, res, next)`.

## Validating environment variables (task 0.2)

**Simple explanation:** A pilot's checklist before take-off. If the fuel gauge is empty, you don't take off and hope; you stop on the ground and say why.
**In our project:** `server/src/config/env.ts` checks every variable with a zod schema. If anything is wrong, it prints the full list and calls `process.exit(1)`. It is the only file that reads `process.env`; the rest imports the typed `env` object.
**Why:** "fail fast": a missing `MONGO_URI` shows a clear message in one second, instead of a confusing crash later. Showing all problems at once saves fix-restart-fix loops.
**Interview question:** Why validate env vars at startup instead of reading `process.env` where you need them?
**Answer:** `process.env` values are untyped strings that may be missing. Validating once at startup catches mistakes before the app takes traffic, converts values to the right types (like `PORT` to a number), sets defaults, and gives the rest of the code a typed, trusted config object. It also keeps all config in one place.

## Structured logging and request ids (task 0.2)

**Simple explanation:** A parcel tracking number. Each request gets a unique id; every log line about it carries that id, and the user sees it too. When someone reports "error 7f3a…", we search for that id and find exactly what happened.
**In our project:** `server/src/config/logger.ts` (pino, JSON in production, pretty in development) and `server/src/middleware/requestLogger.ts` (pino-http: id, `X-Request-Id` header, one line per request: method, URL, status, time). Error bodies include `requestId`.
**Why:** JSON logs can be searched and filtered by log tools. Levels (`info`, `warn` for 4xx, `error` for 5xx) let us alert only on real problems. Secrets (`authorization`, `cookie`, `set-cookie`) are redacted.
**Interview question:** What is structured logging, and what is a correlation (request) id for?
**Answer:** Structured logging writes each log entry as data (usually JSON with fields like level, time, method, status) instead of free text, so tools can query it. A request id is a unique value attached to every log line of one request and returned to the client in a header; it links a user's error report to the exact server logs, even across services.

## Centralized error handling (task 0.2)

**Simple explanation:** One complaints desk. Any department that has a problem sends it to the same desk, and every customer gets an answer in the same polite format.
**In our project:** `server/src/lib/AppError.ts` for errors we expect (`throw new AppError(404, 'NOT_FOUND', 'Contact not found')`). `server/src/middleware/errorHandler.ts` turns everything into `{ error: { code, message, details?, requestId } }`: bad JSON → 400, too big → 413, unknown bugs → 500 with a generic message in production. Error codes live in `packages/shared/src/api.ts`.
**Why:** routes stay short (just `throw`), every error has the same shape for the client, and internal details (stack traces, database messages) never leak to users.
**Interview question:** What is the difference between an operational error and a programmer error, and how does your API treat each?
**Answer:** An operational error is expected, like invalid input or a missing record; we throw an `AppError` with a clear status and message for the user. A programmer error is a bug, like reading a property of `undefined`; the user only gets "500 Something went wrong" with a request id, and we log the full error and stack for ourselves.

## Validation middleware (task 0.2)

**Simple explanation:** A bouncer with a guest list. Before anyone enters the party (our controller), the bouncer checks the ID. Wrong ID → turned away with the reason. Right ID → let in, and the controller can trust them.
**In our project:** `server/src/middleware/validate.ts`: `validate({ params, body, query })` with zod schemas from `packages/shared`. Bad input → 400 with every wrong field (`body.email`, `query.page`). Good input → cleaned values replace the raw ones (unknown fields are dropped, `"2"` becomes `2`).
**Why:** one reusable check for every route. Dropping unknown fields protects against mass assignment (someone sending `"role": "owner"`). In Express 5 `req.query` is a read-only getter, so we define an own `query` property on the request instead of assigning it.
**Interview question:** Why validate on the server if the React form already validates?
**Answer:** Client validation is only for user experience; anyone can skip it by calling the API directly with curl or Postman. The server is the real guard: it must check every input itself, or bad or malicious data reaches the database.

## API versioning (task 0.2)

**Simple explanation:** Like editions of a textbook. Students using the 1st edition keep their page numbers even after the 2nd edition comes out.
**In our project:** every route is under `/api/v1` (`server/src/app.ts`), e.g. `GET /api/v1/health`.
**Why:** when we need a breaking change later (a field renamed or removed), we can add `/api/v2` while old clients (mobile apps, API-key integrations) keep working on v1.
**Interview question:** What counts as a breaking API change?
**Answer:** Any change that can make an existing client fail: removing or renaming a field or endpoint, changing a field's type, making an optional input required, or changing status codes or error formats. Adding a new optional field or a new endpoint is usually not breaking.

## Security middleware: helmet, CORS with credentials, rate limiting (task 0.2)

**Simple explanation:** Locks on the doors. helmet tells browsers to use extra safety rules. CORS says which website may call us. The rate limiter is a turnstile: each visitor gets only so many entries per 15 minutes.
**In our project:** `server/src/app.ts` (`helmet()`, `cors({ origin: CLIENT_URL, credentials: true })`), `server/src/middleware/rateLimit.ts` (300 requests per IP per 15 minutes → 429 `RATE_LIMITED` with `RateLimit` and `Retry-After` headers). `TRUST_PROXY` tells Express how many load balancers are in front, so it sees the real client IP.
**Why:** defense in depth: each layer blocks a different attack (clickjacking, other websites calling our API with the user's cookies, brute force and abuse).
**Interview question:** Why does a rate limiter behind a load balancer need the `trust proxy` setting?
**Answer:** Behind a load balancer, every request reaches Express from the load balancer's IP, so all users would share one limit. With `trust proxy` set to the number of proxies, Express reads the real client IP from the `X-Forwarded-For` header. Setting it too high is unsafe, because a client could fake that header to dodge the limit.

## Graceful shutdown (task 0.2)

**Simple explanation:** A shop closing for the night. You lock the front door (no new customers), let the people inside finish paying, then switch off the lights. You don't just cut the power with customers at the till.
**In our project:** `server/src/server.ts`: on `SIGINT` (Ctrl+C) or `SIGTERM` (sent by hosting platforms on deploy), `server.close()` stops new connections, running requests finish, MongoDB disconnects, then the process exits. If it takes longer than 10 seconds, it is forced to exit. Unhandled promise rejections and uncaught exceptions are logged as fatal and the process exits.
**Why:** every deploy restarts the server; without this, users would get cut-off requests and half-finished writes.
**Interview question:** Why exit the process on an uncaught exception instead of just logging it?
**Answer:** After an uncaught exception the app may be in an unknown, broken state (half-updated data, leaked connections). Continuing can cause worse bugs. The safe choice is to log it, exit, and let the process manager or hosting platform start a fresh, clean process.

## Unit vs integration tests (task 0.3)

**Simple explanation:** Testing a car. A **unit test** checks one part on the bench (do the brakes squeeze?). An **integration test** checks parts working together (press the pedal: does the car stop?). An **end-to-end (E2E) test** is a real drive on a real road.
**In our project:** `server/src/test/safety.test.ts` has unit tests for one function (`assertLocalMongoUri`). `server/src/app.test.ts` and `modules/health/health.test.ts` are integration tests: Supertest sends real HTTP requests through every middleware, the router and the error handler, and the health check talks to a real (in-memory) MongoDB. E2E tests with Playwright come in task 6.6.
**Why:** most of our bugs would be in how the pieces fit (middleware order, error shapes, database calls), so integration tests give the most confidence. Supertest calls the `app` object directly, so no port is opened and tests run in milliseconds.
**Interview question:** Why import `app` instead of starting the server in tests?
**Answer:** `app.ts` builds the Express app and `server.ts` starts it. Supertest can send requests straight to the `app` object in memory, so there is no real port (no "port already in use", no waiting for startup), tests can run in parallel, and `server.ts` side effects like connecting to Atlas and listening for signals don't run.

## Test database (task 0.3)

**Simple explanation:** A flight simulator. Pilots practise crashes in the simulator, never in a real plane with passengers. Tests create and delete data, so they get their own throwaway database, never the real one.
**In our project:** `server/src/test/globalSetup.ts` starts a MongoDB **replica set** with one member (mongodb-memory-server, version pinned to match Atlas). `server/src/test/setup.ts` gives every test file its own empty database, empties the collections after each test, and first calls `assertLocalMongoUri()` (`server/src/test/localMongo.ts`): if `MONGO_URI` is not `127.0.0.1` or `localhost`, it throws before any connection opens. `safety.test.ts` proves that a `.env` file with an Atlas address can't override the test address (dotenv never overwrites a variable that is already set).
**Why:** a real MongoDB catches real problems (indexes, query syntax) that a fake can't. A replica set is needed for transactions (task 2.6), just like Atlas. Empty data per test means tests don't depend on each other or on their order. The guard is defense in depth: even if someone breaks the setup, tests can't wipe Atlas.
**Interview question:** Why not run the tests against your development database?
**Answer:** Tests delete data, so they would destroy your dev data, and leftover data from earlier runs would make results change from run to run (flaky tests). Two people or two CI jobs would also clash. A throwaway database per run is clean, repeatable and safe.

## Mocking and stubbing (task 0.3)

**Simple explanation:** A stunt double. For the dangerous scene, the film swaps the real actor for someone who looks the same and does exactly what the script says. A **mock** (or stub) replaces a real thing with a fake that behaves the way the test needs.
**In our project:** `client/src/App.test.tsx` replaces `fetch` with `vi.stubGlobal('fetch', ...)`, so the page gets a fake server answer (connected, 503, or a network error). `modules/health/health.test.ts` uses `vi.spyOn(mongoose.connection, 'readyState', 'get')` to pretend the database dropped, without really closing it.
**Why:** some situations are hard to create for real (a dead server, a dropped connection). A mock creates them in one line, and the test stays fast and doesn't need a running server. We mock the edges (network, database state), not our own logic.
**Interview question:** What is the risk of mocking too much?
**Answer:** The test then checks the fake, not the real system. It can pass while the real code is broken (for example, if the real API's response shape changes). Mock only what is slow, external or hard to set up, and keep integration tests that use the real pieces.

## Code coverage (task 0.3)

**Simple explanation:** A highlighter run over a recipe while you cook: every line you actually followed gets highlighted. Lines left white were never tried.
**In our project:** `npm run test:coverage` (root `vitest.config.ts`, V8 coverage) prints a table per file and writes an HTML report to `coverage/index.html`. CI runs it on every Pull Request.
**Why:** it shows which code no test runs (for example `server.ts` and `db.ts`, which start the real server). It is a guide for where tests are missing, not a goal by itself.
**Interview question:** Does 100% coverage mean the code has no bugs?
**Answer:** No. Coverage only says a line ran during a test, not that the test checked the right result. A test with no `expect` can still give 100%. Coverage is useful for finding untested code; good assertions and good test cases are what find bugs.

## CI pipeline (task 0.3)

**Simple explanation:** A quality check at the factory door. Every box (code change) goes past the same inspectors (lint, format, types, tests, build) before it may leave. If one inspector says no, the box goes back.
**In our project:** `.github/workflows/ci.yml` runs on GitHub's Linux machines for every Pull Request and every push to `main`: `npm ci`, lint, Prettier check, typecheck, tests with coverage, build, on the Node.js version in `.nvmrc` (26). It caches npm packages and the MongoDB test binary, cancels an older run when you push again, stops after 15 minutes, and may only read the code (`permissions: contents: read`). `.github/dependabot.yml` opens weekly Pull Requests with dependency updates, which CI then checks.
**Why:** "it works on my machine" is not proof. CI checks every change the same way, on a clean machine, on Linux (where we deploy). `npm ci` installs exactly what `package-lock.json` says.
**Interview question:** What is the difference between `npm install` and `npm ci`?
**Answer:** `npm install` may update `package-lock.json` to newer allowed versions. `npm ci` deletes `node_modules` and installs exactly the versions in the lock file, and fails if `package.json` and the lock file disagree. That makes CI installs repeatable, so the tested versions are the ones you meant.

## Pull Requests and branch protection (task 0.3)

**Simple explanation:** A newspaper. A writer doesn't print their own article: it goes to an editor first (Pull Request), and the paper has a rule that nothing is printed without the editor's OK (branch protection).
**In our project:** each task is built on its own branch (`task/0.3-testing-ci`) and merged into `main` through a Pull Request. On GitHub, `main` is protected: a Pull Request is required and the CI check `check` must pass before merging.
**Why:** `main` always builds and passes tests, so it is always safe to deploy. Every change is visible and reviewable in one place, with its CI result.
**Interview question:** Why protect the `main` branch?
**Answer:** Without protection anyone (including you, by accident) can push broken or unreviewed code straight to `main`, which then gets deployed. Branch protection forces every change through a Pull Request with passing checks, so mistakes are caught before they reach the shared branch.
