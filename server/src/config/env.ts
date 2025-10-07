import z from 'zod'
import dotenv from 'dotenv'
import chalk from 'chalk'
dotenv.config({ path: `.env.${process.env.NODE_ENV}` })

const envSchema = z.object({
  PORT: z.string().default('8080'),
  NODE_ENV: z.enum(['development', 'production', 'local', 'test']),
  DATABASE_URL: z.string().min(1),
  PASSPORT_SECRET: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  RESTRICTED_API_KEY: z.string().min(1),
  // CLOUDINARY_CLOUD_NAME: z.string().min(1),
  // CLOUDINARY_API_KEY: z.string().min(1),
  // CLOUDINARY_API_SECRET: z.string().min(1),
  CLIENT_URL: z.string().url().min(1),
  REFRESH_JWT_SECRET: z.string().min(1),
  ACCESS_JWT_SECRET: z.string().min(1),
  NGENIUS_API_TOKEN: z.string().min(1),
  NGENIUS_MERCHANT_ID: z.string().min(1),
  NGENIUS_OUTLET_REFERENCE: z.string().min(1),
  REDIS_URL: z.string().min(1),
  WEBHOOK_API_KEY: z.string().min(1),
  AWS_S3_ACCESS_KEY: z.string().min(1),
  AWS_S3_SECRET_KEY: z.string().min(1),
  AWS_S3_BUCKET: z.enum(['fos', 'fos--dev']),
  // TWILIO_ACCOUNT_SID: z.string().min(1),
  // TWILIO_AUTH_TOKEN: z.string().min(1),
  // TWILIO_SERVICE_SID: z.string().min(1),
  // TWILIO_PHONE_NO: z.string().min(1),
  FTA_PASS_ENCRYPTION_KEY: z.string().min(1),
})
const getEnv = () => {
  console.log('NODE_ENV: ', process.env.NODE_ENV)
  const parsedEnv = envSchema.safeParse(process.env)
  if (!parsedEnv.success) {
    const errors = parsedEnv.error.errors
      .map((error) => error.path.join('.'))
      .join(', ')
    throw new Error(`Invalid environment variables: ${chalk.yellow(errors)}`)
  }
  return parsedEnv.data
}

export const env = getEnv()
