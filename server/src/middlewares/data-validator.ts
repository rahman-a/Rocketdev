import { NextFunction, Request, Response } from 'express'
import { BadRequestError } from '@src/errors'
import z, { ZodError } from 'zod'

export function bodyValidator(schema: z.ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await schema.parseAsync(req.body)
      req.body = data
      return next()
    } catch (error: any) {
      if (error instanceof ZodError) {
        return next(new BadRequestError(error.errors[0].message))
      }
      next(new Error(error.message))
    }
  }
}

export function paramsValidator(schema: z.ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await schema.parseAsync(req.params)
      req.body = data
      return next()
    } catch (error: any) {
      if (error instanceof ZodError) {
        return next(new BadRequestError(error.errors[0].message))
      }
      next(new Error(error.message))
    }
  }
}

export function queryValidator(schema: z.ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await schema.parseAsync(req.query)
      req.body = data
      return next()
    } catch (error: any) {
      if (error instanceof ZodError) {
        return next(new BadRequestError(error.errors[0].message))
      }
      next(new Error(error.message))
    }
  }
}
