import { inputSanitizer } from '@src/lib/input-sanitizer'
import { Request, Response, NextFunction } from 'express'

export const bodySanitizer = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.body) {
    req.body = inputSanitizer(req.body)
  }
  if (req.query) {
    req.query = inputSanitizer(req.query)
  }
  if (req.params) {
    req.params = inputSanitizer(req.params)
  }
  next()
}
