import { Request, Response, NextFunction } from 'express'
import chalk from 'chalk'
/**
 * Performance logging middleware
 * Tracks request processing time and logs performance metrics
 */

export const performanceLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const start = Date.now()

  // Log request duration when response finishes
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(`[PERF] ${req.method} ${req.path} - ${duration}ms`)

    // Log slow requests
    if (duration > 100) {
      console.log(
        chalk.yellow(
          `[SLOW_REQUEST] ${req.method} ${req.path} took ${duration}ms`
        )
      )
    }
  })

  next()
}
