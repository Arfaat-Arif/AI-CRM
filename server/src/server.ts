import { app } from './app'
import { env } from './config/env'
import { logger } from './config/logger'
import { connectDB, disconnectDB } from './config/db'

// A bug escaped every try/catch: the app may be in a broken state, so log it and stop.
// The hosting platform (or tsx watch in development) starts a fresh process.
process.on('unhandledRejection', (reason) => {
  logger.fatal({ err: reason }, 'Unhandled promise rejection')
  process.exit(1)
})
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught exception')
  process.exit(1)
})

// Start: connect to the database first (exits if it fails), then accept requests.
await connectDB()

const server = app.listen(env.PORT, (err) => {
  if (err) {
    logger.fatal({ err }, `Cannot listen on port ${env.PORT}`)
    process.exit(1)
  }
  logger.info(`Server running on http://localhost:${env.PORT} (${env.NODE_ENV})`)
})

// Graceful shutdown: stop taking new requests, let running ones finish,
// close the database, then exit. Ctrl+C sends SIGINT; hosting platforms send SIGTERM.
function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`)

  // If something hangs (e.g. a slow request), don't wait forever.
  setTimeout(() => {
    logger.error('Shutdown took longer than 10s, forcing exit')
    process.exit(1)
  }, 10_000).unref()

  server.close(async (err) => {
    await disconnectDB()
    logger.info('Shutdown complete')
    process.exit(err ? 1 : 0)
  })
}

process.once('SIGINT', () => shutdown('SIGINT'))
process.once('SIGTERM', () => shutdown('SIGTERM'))
