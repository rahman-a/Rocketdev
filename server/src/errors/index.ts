import { StatusCodes } from 'http-status-codes'
import { BaseError } from './base'
import { I18nKey } from '@src/types/i18n'
export class AuthenticationError extends BaseError {
  statusCode = 401
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}

export class NotFoundError extends BaseError {
  statusCode = 404
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}

export class BadRequestError extends BaseError {
  statusCode = 400
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}

export class ForbiddenError extends BaseError {
  statusCode = 403
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}

export class ConflictError extends BaseError {
  statusCode = 409
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}

export class TooManyRequestsError extends BaseError {
  statusCode = 429
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}

export class PaymentRequiredError extends BaseError {
  statusCode = 402
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
  }
}
export class DatabaseError extends BaseError {
  statusCode = 500
  constructor(message: I18nKey, options?: Record<string, unknown>)
  constructor(message: string)
  constructor(message: I18nKey | string, options?: Record<string, unknown>) {
    super(message, options)
    this.name = 'DatabaseError'
  }
}

export class CustomError extends BaseError {
  statusCode = 500
  constructor({
    message,
    options,
    name,
    statusCode,
  }: {
    message: I18nKey
    options?: Record<string, unknown>
    name?: string
    statusCode: StatusCodes
  })
  constructor({
    message,
    name,
    statusCode,
  }: {
    message: string
    name: string
    statusCode: StatusCodes
  })
  constructor({
    message,
    options,
    name,
    statusCode,
  }: {
    message: I18nKey | string
    options?: Record<string, unknown>
    name?: string
    statusCode: StatusCodes
  }) {
    super(message, options)
    if (name) {
      this.name = name
    }
    this.statusCode = statusCode
  }
}
