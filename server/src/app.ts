import { randomUUID } from 'node:crypto'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import pinoHttp from 'pino-http'
import type { NextFunction, Request, Response } from 'express'
import { config } from './config'
import { logger } from './lib/logger'
import { prisma } from './lib/prisma'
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

// Structured access log: one JSON line per request with method, path, status,
// response time and a request id. The id is echoed back in the x-request-id header.
app.use(
  pinoHttp({
    logger,
    genReqId(req, res) {
      const header = req.headers['x-request-id']
      const id = typeof header === 'string' && header ? header : randomUUID()
      res.setHeader('x-request-id', id)
      return id
    },
    customLogLevel(_req, res, err) {
      if (err || res.statusCode >= 500) return 'error'
      if (res.statusCode >= 400) return 'warn'
      return 'info'
    },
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

// Liveness: cheap, does not touch the database.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Readiness: confirms the API can reach the database.
app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', db: 'ok' })
  } catch (error) {
    logger.error({ err: error }, 'health check: database unreachable')
    res.status(503).json({ status: 'error', db: 'down' })
  }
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
  (error: unknown, req: Request, res: Response, _next: NextFunction) => {
    const requestId = (req as Request & { id?: string }).id

    const status = bodyParserStatus(error)
    if (status === 413) {
      res.status(413).json({ error: 'Request body is too large', requestId })
      return
    }
    if (status === 400) {
      res.status(400).json({ error: 'Request body is not valid JSON', requestId })
      return
    }

    // Log the full error (with stack) on the server only.
    logger.error({ err: error, requestId }, 'unhandled request error')
    res.status(500).json({ error: 'Internal error', requestId })
  },
)
