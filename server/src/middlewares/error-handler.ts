import { NextFunction, Request, Response } from 'express'
import { BadRequestError, DatabaseError, NotFoundError } from '@src/errors'
import { BaseError } from '@src/errors/base'
import { env } from '@src/config/env'
import { ErrorMessage } from '@src/types'
import { StatusCodes } from 'http-status-codes'
import multer from 'multer'
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
  PrismaClientInitializationError,
  PrismaClientUnknownRequestError,
} from '@prisma/client/runtime/library'
import { DEV_ENV } from '@src/lib/constants'

export const notFound = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  next(
    new NotFoundError(
      req.t('general.error.url_not_found', { url: req.originalUrl })
    )
  )
}

export function multerErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      err.message = `File size [ ${err.field} ] is too large.`
      next(new BadRequestError(err.message))
      return
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      // Enhance the error message with the field name
      err.message = `Unexpected file field: ${err.field}.`
      next(new BadRequestError(err.message))
      return
    }
  }
  next(err)
}

export function PrismaErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.log('Error: ', err)
  if (err instanceof PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target[0] : ''
      next(
        new DatabaseError(
          `a unique constraint violation: field [ ${target} ], model [ ${err.meta?.modelName} ]`
        )
      )
      return
    }
    next(new DatabaseError(err.meta?.cause as string))
    return
  }
  if (
    err instanceof PrismaClientValidationError ||
    err instanceof PrismaClientInitializationError ||
    err instanceof PrismaClientUnknownRequestError
  ) {
    next(new DatabaseError(err.message))
    return
  }
  next(err)
}

export const errorHandler = async (
  err: Error & { statusCode?: number },
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) => {
  if (err instanceof BaseError) {
    return res.status(err.statusCode).json(err.serialize(req.t))
  }
  const message = req.t
    ? (req.t(err.message as unknown as TemplateStringsArray) as string)
    : err.message
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode
  const error: ErrorMessage = {
    name: StatusCodes[statusCode],
    message,
    success: false,
    code: statusCode,
  }
  if (DEV_ENV.includes(env.NODE_ENV)) {
    error.stack = err.stack
  }
  return res.status(statusCode).json(error)
}
