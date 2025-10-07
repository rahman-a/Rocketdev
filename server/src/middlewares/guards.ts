import { NextFunction, Request, Response } from 'express'
import { AuthenticationError, ForbiddenError } from '@src/errors'
import { Actions, Resource, Roles } from '@src/modules/auth/auth.repo'
import { WebhooksOrigins } from '@src/types'
import { env } from '@src/config/env'
import passport from 'passport'

const jwtErrors = [
  'no auth token',
  'no authorization',
  'jwt malformed',
  'invalid signature',
  'invalid token',
]

export const isAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  return passport.authenticate(
    'jwt',
    { session: false },
    (
      err: Error | null,
      user: Express.User | false,
      info?: { name?: string; message?: string } | string
    ) => {
      if (err) {
        return next(err)
      }

      if (!user) {
        let infoName, infoMessage
        if (info) {
          infoName = typeof info === 'object' ? info?.name : undefined
          infoMessage = typeof info === 'string' ? info : info?.message
        }

        if (infoName === 'TokenExpiredError') {
          return next(
            new AuthenticationError('user.error.token_invalid_expired')
          )
        }

        if (
          infoName === 'JsonWebTokenError' ||
          jwtErrors.includes(infoMessage?.toLocaleLowerCase()!)
        ) {
          return next(new AuthenticationError('user.error.provide_valid_token'))
        }

        return next(new AuthenticationError('auth.error.unauthenticated'))
      }
      ;(req as any).user = user
      return next()
    }
  )(req, res, next)
}

export const isAutherized = ({
  resource,
  action,
  roles,
}: {
  resource?: Resource
  action?: Actions
  roles?: Roles[]
}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    let hasPermission: boolean | undefined = true
    const roleName = req.user?.role.name as Roles
    if (roles?.length && !roles?.includes(roleName)) {
      next(new ForbiddenError(req.t('general.error.not_allowed')))
      return
    }

    if (resource && action) {
      hasPermission = req.user?.role.permissions.some((permission) => {
        if (permission.resource === resource) {
          return permission.actions.includes(action!)
        }
      })
    }
    return hasPermission
      ? next()
      : next(new ForbiddenError(req.t('general.error.not_allowed')))
  }
}

export const authWebhooks = (origin?: WebhooksOrigins) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (origin && req.headers['incoming-origin'] !== origin) {
      next(new ForbiddenError('Forbidden'))
      return
    }
    if (
      !req.headers['api-key'] ||
      req.headers['api-key'] !== env.WEBHOOK_API_KEY
    ) {
      next(new ForbiddenError('Forbidden'))
      return
    }
    next()
  }
}

export const restrictedApiCall = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (
    !req.headers['api-key'] ||
    req.headers['api-key'] !== env.RESTRICTED_API_KEY
  ) {
    next(new ForbiddenError('Forbidden'))
    return
  }
  next()
}
