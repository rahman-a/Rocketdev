import 'module-alias/register.js'
import express, { type Request, type Response } from 'express'
import path from 'path'
import morgan from 'morgan'
import cors from 'cors'
import passport from 'passport'
import { engine } from 'express-handlebars'
import rateLimiter from 'express-rate-limit'
import * as i18nextMiddleware from 'i18next-http-middleware'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import router from '@src/router'
import { env } from '@src/config/env'
import { corsOptions } from '@src/config/cors'
import { performanceLogger } from './middlewares/performance-logger'
import { getRedisClient } from '@src/lib/redis'
import i18next from './i18next'
import { bodySanitizer } from './middlewares/body-sanitizer'
import {
  notFound,
  multerErrorHandler,
  PrismaErrorHandler,
  errorHandler,
} from './middlewares'
import '@src/lib/strategies/local'
import '@src/lib/strategies/jwt'

const apiLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: 'Too many requests, please try again later',
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
})

const app = express()

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.engine('hbs', engine({ extname: '.hbs' }))
app.set('view engine', 'hbs')
app.set('views', path.join(process.cwd(), 'src', 'views'))
app.use(morgan('dev'))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(helmet())
app.use(cors(corsOptions))
app.use(performanceLogger)
app.use(apiLimiter)
app.use(i18nextMiddleware.handle(i18next))
getRedisClient().catch((err) =>
  console.error('Failed to connect to Redis:', err)
)
app.use(express.static(path.join(process.cwd(), 'public')))
app.use(bodySanitizer)
app.use(passport.initialize())
app.get('/', (req: Request, res: Response) => {
  if (env.NODE_ENV === 'production') {
    res.status(403).render('access-denied', { title: 'Access Denied' })
  } else
    res.json({
      message: 'app is running ✅',
    })
})

app.use('/api/v1', router)
app.use(multerErrorHandler)
app.use(PrismaErrorHandler)
app.use(notFound)
app.use(errorHandler)

export default app
