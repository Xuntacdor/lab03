import 'dotenv/config'

// Origins allowed to call the API from a browser.
// Set CORS_ORIGINS (comma-separated) in production, e.g.
//   CORS_ORIGINS=https://campus-cart.vercel.app
// Localhost preview/dev origins are always allowed so local work just works.
const DEFAULT_ORIGINS = ['http://localhost:5173', 'http://localhost:4173']

function readCorsOrigins(): string[] {
  const fromEnv = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  return [...new Set([...fromEnv, ...DEFAULT_ORIGINS])]
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  corsOrigins: readCorsOrigins(),
  logLevel: process.env.LOG_LEVEL ?? 'info',
}

/**
 * Fail fast on startup if a required environment variable is missing.
 * Call this from the entry point (not from `app.ts`) so tests can import the app.
 */
export function assertRequiredEnv(): void {
  const required = ['DATABASE_URL'] as const
  const missing = required.filter((key) => !process.env[key])
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy .env.example to server/.env and fill it in.',
    )
  }
  if (!Number.isInteger(config.port) || config.port <= 0) {
    throw new Error(`PORT must be a positive integer, got "${process.env.PORT}"`)
  }
}
