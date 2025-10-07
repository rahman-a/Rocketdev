import { createClient } from 'redis'
import { env } from '@src/config/env'

export const redis = createClient({
  url: env.REDIS_URL,
  socket: {
    connectTimeout: 5000, // 5 seconds timeout
    reconnectStrategy: (retries) => {
      // Limit retry attempts and use exponential backoff
      if (retries > 10) {
        console.log('[Redis]: Max retries reached, giving up')
        return new Error('Redis connection failed after max retries')
      }
      return Math.min(retries * 100, 3000) // Increasing delay with max of 3 seconds
    },
  },
})

redis.on('error', (err) => {
  console.log(`[Redis]: ${err}`)
})

redis.on('connect', () => {
  if (env.NODE_ENV !== 'test') {
    console.log('[Redis]: Connected successfully')
  }
})

// Lazy connect only when needed
export const getRedisClient = async () => {
  if (!redis.isOpen) {
    await redis.connect().catch((err) => {
      console.error('[Redis]: Failed to connect:', err)
    })
  }
  return redis
}
