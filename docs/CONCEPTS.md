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

**Simple explanation:** The API is the order slip between the dining area and the kitchen. A route is one type of order, at one address, like `GET /api/health`.
**In our project:** `server/src/index.ts` defines `/api/health`; `client/src/App.tsx` calls it with `fetch`.
**Why:** the frontend and backend stay separate and only talk through clear addresses.
**Interview question:** What happens when the page loads?
**Answer:** React runs `useEffect`, which sends `GET /api/health`. Vite's proxy forwards it to the Express server on port 5000. Express checks the database connection and replies with JSON. React saves it in state and re-renders to show the status.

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
**In our project:** `app.use(cors(...))` and `app.use(express.json())` in `server/src/index.ts`.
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
**In our project:** dev: `tsx watch` runs the server's TypeScript directly; Vite serves the client with hot reload. Build: `tsdown` bundles the server into `server/dist/index.js`; `vite build` makes optimized files in `client/dist`.
**Why:** dev needs speed; production needs small, fast, plain JavaScript.
**Interview question:** What does `vite build` do?
**Answer:** It bundles all client code into a few optimized files: it converts TypeScript and JSX to JavaScript, removes unused code (tree shaking), minifies it, and adds content hashes to file names for caching. The result in `dist/` can be served as static files.
