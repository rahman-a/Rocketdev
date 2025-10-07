import { STATUS_CODES } from 'http'

export type Optional<T, K extends keyof T> = Partial<T> & Pick<T, K>
export type PickKey<T, K extends keyof any> = T extends K ? T : never

type statusCode = keyof typeof STATUS_CODES

export type ErrorMessage = {
  name: string
  message: string
  success: boolean
  code: statusCode
  stack?: string
}

export type RequestFiles =
  | Express.Multer.File[]
  | {
      [fieldname: string]: Express.Multer.File[]
    }
  | undefined

export type UploadedDocumentsFieldsInBody<T> = {
  name: T
  maxCount?: number
  required: boolean
}

export type LanguageCode = 'en' | 'ar'

export type WebhooksOrigins = 'Rocket-Dev'
