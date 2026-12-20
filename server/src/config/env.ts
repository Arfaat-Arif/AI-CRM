import dotenv from 'dotenv'
import { z } from 'zod'

// The ONLY file that reads process.env. Everything else imports `env` from here.

// Load server/.env into process.env (real environment variables win over the file).
dotenv.config({ quiet: true })

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  // Env vars are always text, so "5000" is coerced (converted) to the number 5000.
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGO_URI: z
    .string({ error: 'is required' })
    .regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
  CLIENT_URL: z
    .url('must be a full URL, e.g. http://localhost:5173')
    .default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  // How many proxies (load balancers) sit in front of the server. 0 locally, 1 on Render.
  // Express then reads the real client IP from X-Forwarded-For (needed by the rate limiter).
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n')
  // console.error, not the logger: the logger needs a valid env to start.
  console.error(
    `\nThe server cannot start. Fix these environment variables in server/.env:\n${problems}\n\nSee server/.env.example for the expected values.\n`,
  )
  process.exit(1)
}

export const env = parsed.data
export type Env = typeof env
