import { PrismaClient } from '@prisma/client'
import { env } from '@src/config/env'
import { DEV_ENV } from './constants'

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: DEV_ENV.includes(env.NODE_ENV)
      ? ['query', 'error', 'warn']
      : ['error'],
    // Optimize connection pooling
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
  })
}

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

// Use cached client in development to prevent multiple instances
const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

if (env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma

// Initialize connection on startup in production but not in development
// to avoid slowing down the development server startup
if (env.NODE_ENV === 'production') {
  prisma
    .$connect()
    .then(() => console.log('Database connected successfully'))
    .catch((error) => console.error('Database connection error:', error))
}

export default prisma

// prisma.$use(async (params, next) => {
//   if (params.model === 'User' && params.action === 'create') {
//     const data = params.args.data
//     data.full_name = `${data.firstName} ${data.lastName}`
//   }
//   return await next(params)
// })
