import cors from 'cors'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import listingsRouter from './routes/listings'

export const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/listings', listingsRouter)

// Unknown route -> JSON 404 instead of the Express HTML page.
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Central error handler. Never leak stack traces to clients.
app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error)
    res.status(500).json({ error: 'Internal server error' })
  },
)
