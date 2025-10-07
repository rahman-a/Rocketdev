import { DEV_ENV } from '@src/lib/constants'
import { env } from '@src/config/env'
import { ErrorMessage } from '@src/types'
import { StatusCodes } from 'http-status-codes'
import { TFunction } from 'i18next'
import { I18nKey } from '@src/types/i18n'

export abstract class BaseError extends Error {
  abstract readonly statusCode: number
  public readonly i18nKey?: I18nKey
  public readonly i18nOptions?: Record<string, unknown>
  constructor(
    messageOrKey: string | I18nKey,
    options?: Record<string, unknown>
  ) {
    super(messageOrKey)
    if (typeof messageOrKey === 'string') {
      this.i18nKey = messageOrKey as I18nKey
    }
    if (options) this.i18nOptions = options
    Object.setPrototypeOf(this, new.target.prototype)
    Error.captureStackTrace(this)
  }
  serialize(t: TFunction) {
    const error: ErrorMessage = {
      name:
        this.name && this.name !== 'Error'
          ? this.name
          : StatusCodes[this.statusCode],
      message: t
        ? t(
            (this.i18nKey || (this.message as unknown as string)) as any,
            this.i18nOptions as any
          )
        : (this.message as string),
      success: false,
      code: this.statusCode,
    }
    return DEV_ENV.includes(env.NODE_ENV)
      ? { ...error, stack: this.stack }
      : error
  }
}
