import pino from 'pino'
import { config } from '../config'

// One JSON line per log record. Quiet during tests to keep the output readable.
export const logger = pino({
  level: config.nodeEnv === 'test' ? 'silent' : config.logLevel,
  base: undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
})
