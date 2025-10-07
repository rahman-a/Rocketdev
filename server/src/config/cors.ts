import { type CorsOptions } from 'cors'
import { ForbiddenError } from '@src/errors'
import { env } from './env'

export const origins =
  env.NODE_ENV === 'production'
    ? ['https://www.demo.io', 'https://demo.io', 'https://dashboard.demo.io']
    : ['http://localhost:3000', 'http://127.0.0.1:3000']

export const corsOptions: CorsOptions = {
  origin: function (origin, callback) {
    if (!origin || origins.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new ForbiddenError('general.error.not_allowed_by_cors'))
    }
  },
  optionsSuccessStatus: 200,
  credentials: true,
}
