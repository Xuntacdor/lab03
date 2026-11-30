import type { NextFunction, Request, RequestHandler, Response } from 'express'

type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<unknown>

/**
 * Express 4 does not catch rejected promises from async route handlers.
 * Wrap every async route so errors reach the JSON error middleware.
 */
export function asyncHandler(fn: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    void fn(req, res, next).catch(next)
  }
}
