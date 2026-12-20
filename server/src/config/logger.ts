import { pino } from 'pino'
import { env } from './env'

// One shared logger. It writes JSON lines (easy for log tools to search).
// In development, pino-pretty turns them into short, coloured lines.
export const logger = pino({
  level: env.LOG_LEVEL,
  // Never write secrets to the logs: these values are replaced with "[Redacted]".
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: { translateTime: 'SYS:HH:MM:ss', ignore: 'pid,hostname,req,res,responseTime' },
        }
      : undefined,
})
