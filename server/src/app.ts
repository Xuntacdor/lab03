import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import type { NextFunction, Request, Response } from 'express'
import { config } from './config'
import listingsRouter from './routes/listings'

export const app = express()

// Do not advertise the framework version.
app.disable('x-powered-by')

// Sensible security headers. Allow the JSON API to be fetched cross-origin.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)

// Allow only the configured frontend origins. Requests without an Origin header
// (curl, server-to-server, same-origin) are allowed.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes(origin)) {
        callback(null, true)
        return
      }
      // No CORS header is set, so the browser blocks the response.
      callback(null, false)
    },
  }),
)

// Basic protection against request floods. Skipped in tests to keep them fast.
app.use(
  '/api',
  rateLimit({
    windowMs: 60_000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => config.nodeEnv === 'test',
  }),
)

// Cap the request body size so a single request cannot exhaust memory.
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/listings', listingsRouter)

// Unknown route -> JSON 404 instead of the Express HTML page.
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

type HttpError = {
  status?: number
  statusCode?: number
  type?: string
}

function bodyParserStatus(error: unknown): number | null {
  const candidate = error as HttpError
  if (candidate?.type === 'entity.too.large') return 413
  if (candidate?.type === 'entity.parse.failed') return 400
  return null
}

// Central error handler. Never leak stack traces to clients.
app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = bodyParserStatus(error)
    if (status === 413) {
      res.status(413).json({ error: 'Request body is too large' })
      return
    }
    if (status === 400) {
      res.status(400).json({ error: 'Request body is not valid JSON' })
      return
    }

    console.error(error)
    res.status(500).json({ error: 'Internal server error' })
  },
)
