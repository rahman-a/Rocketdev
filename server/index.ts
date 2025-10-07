import http, { type Server } from 'node:http'
import app from './src/app'
import { env } from './src/config/env'
import prisma from './src/lib/prisma'
import { redis } from './src/lib/redis'

const server: Server = http.createServer(app)

const PORT = env.PORT || 8080

// Track server state
let isShuttingDown = false

// Graceful shutdown function
async function gracefulShutdown(signal: string) {
  if (isShuttingDown) {
    console.log('🔄 Shutdown already in progress...')
    return
  }

  isShuttingDown = true
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`)

  // Set a timeout for forceful shutdown if graceful shutdown takes too long
  const forceShutdownTimeout = setTimeout(() => {
    console.error('❌ Graceful shutdown timed out. Forcing shutdown...')
    process.exit(1)
  }, 30000) // 30 seconds timeout

  try {
    // Stop accepting new connections
    console.log('📡 Stopping HTTP server...')
    server.close((err) => {
      if (err) {
        console.error('❌ Error closing HTTP server:', err)
      } else {
        console.log('✅ HTTP server closed successfully')
      }
    })

    // Close database connections
    console.log('🗄️  Closing database connections...')
    await prisma.$disconnect()
    await redis.disconnect()
    console.log('✅ Database connections closed successfully')

    // Clear the force shutdown timeout
    clearTimeout(forceShutdownTimeout)

    console.log('✅ Graceful shutdown completed successfully')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error during graceful shutdown:', error)
    clearTimeout(forceShutdownTimeout)
    process.exit(1)
  }
}

// Handle different termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))
process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2')) // Nodemon restart

// Handle uncaught exceptions and unhandled rejections
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error)
  gracefulShutdown('UNCAUGHT_EXCEPTION')
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason)
  gracefulShutdown('UNHANDLED_REJECTION')
})

// Start the server
server.listen(PORT, () => {
  console.log(`🚀 \x1b[32mServer is running at http://localhost:${PORT}\x1b[0m`)
  console.log(`📊 Environment: \x1b[34m${env.NODE_ENV || 'development'}\x1b[0m`)
  console.log('🔧 \x1b[33mPress Ctrl+C to stop the server\x1b[0m')
})

// Handle server errors
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.syscall !== 'listen') {
    throw error
  }

  const bind = typeof PORT === 'string' ? 'Pipe ' + PORT : 'Port ' + PORT

  switch (error.code) {
    case 'EACCES':
      console.error(`❌ ${bind} requires elevated privileges`)
      process.exit(1)
    case 'EADDRINUSE':
      console.error(`❌ ${bind} is already in use`)
      process.exit(1)
    default:
      throw error
  }
})

export default server
