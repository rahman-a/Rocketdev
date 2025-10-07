import fs from 'fs'
import path from 'path'
import Handlebars from 'handlebars'
import puppeteer, { PDFOptions } from 'puppeteer'
import { randomUUID } from 'crypto'
import { env } from '@src/config/env'
import { RequestFiles } from '@src/types'

export const sleep = (delay: number) =>
  new Promise((resolve) => setTimeout(resolve, delay))

export function renderTemplate<T>(name: string, data: T) {
  const template = fs.readFileSync(
    path.join(process.cwd(), 'src', 'templates', `${name}.hbs`),
    'utf-8'
  )
  return Handlebars.compile(template)(data)
}

export async function generatePDF(
  html: string,
  options?: PDFOptions
): Promise<Uint8Array<ArrayBufferLike>> {
  const browser = await puppeteer.launch({
    args:
      env.NODE_ENV === 'local'
        ? undefined
        : ['--no-sandbox', '--disable-setuid-sandbox'],
  })
  const page = await browser.newPage()

  await page.setContent(html, { waitUntil: 'networkidle0' })
  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true,
    ...options,
  })
  await browser.close()

  return pdf
}

export const getFileType = (fileName: string) => {
  const fileExtensions = {
    image: ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'svg', 'webp'],
    document: [
      'pdf',
      'doc',
      'docx',
      'xls',
      'xlsx',
      'ppt',
      'pptx',
      'txt',
      'odt',
    ],
    audio: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'],
    video: ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm'],
  }

  // Extract the file extension
  const extension = fileName.split('.').pop()?.toLocaleLowerCase()

  if (!extension) return 'unknown'

  // Check each category for the extension
  for (const [type, extensions] of Object.entries(fileExtensions)) {
    if (extensions.includes(extension)) {
      return type
    }
  }

  // Return 'unknown' if the extension doesn't match any category
  return 'unknown'
}

export function convertValueToDataType(
  value: string,
  type: 'string' | 'number' | 'boolean' | 'object'
) {
  if (type === 'number') {
    return Number(value)
  }
  if (type === 'boolean') {
    return value === 'false' ? false : value === 'true' ? true : Boolean(value)
  }

  if (type === 'object') {
    return JSON.parse(value)
  }

  return String(value)
}

export function monetaryFormat(value: number, currency: string = 'AED') {
  const amount = value / 100
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency,
  })
}

export function generateShortUUID({ length }: { length: number }) {
  return length ? randomUUID().replace(/-/g, '').slice(0, length) : randomUUID()
}

export function isEmpty(value: any): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === 'object' &&
      value !== null &&
      Object.keys(value).length === 0)
  )
}

export function trimText(text?: string): string | null {
  if (!text) return null
  return text
    .trim() // Remove leading/trailing whitespace
    .replace(/\s+/g, ' ') // Replace multiple consecutive spaces with single space
}

export function serializeFilesForQueue(
  files: RequestFiles | Express.Multer.File
) {
  // If files is a single file (not an object or array), wrap it in an object for consistent processing
  if (files && (files as Express.Multer.File).buffer) {
    const file = files as Express.Multer.File
    return {
      ...file,
      buffer: file.buffer.toString('base64'),
    }
  }
  if (Array.isArray(files)) {
    return files.map((file) => ({
      ...file,
      buffer: file.buffer.toString('base64'),
    }))
  }
  const serializedFiles: Record<string, any[]> = {}

  for (const [key, fileArray] of Object.entries(files!)) {
    serializedFiles[key] = fileArray.map((file: Express.Multer.File) => ({
      ...file,
      buffer: file.buffer.toString('base64'), // Convert Buffer to base64 string
    }))
  }

  return serializedFiles
}

export function deserializeFilesFromQueue(
  files: Record<string, any[]> | Express.Multer.File
):
  | Record<string, Express.Multer.File[]>
  | Express.Multer.File
  | Express.Multer.File[] {
  if (files && (files as Express.Multer.File).buffer) {
    const file = files as Express.Multer.File
    return {
      ...file,
      buffer: Buffer.from(
        typeof file.buffer === 'string'
          ? file.buffer
          : file.buffer.toString('base64'),
        'base64'
      ), // Convert base64 string back to Buffer
    }
  }

  if (Array.isArray(files)) {
    return files.map((file) => ({
      ...file,
      buffer: Buffer.from(
        typeof file.buffer === 'string'
          ? file.buffer
          : file.buffer.toString('base64'),
        'base64'
      ),
    }))
  }

  const deserializedFiles: Record<string, Express.Multer.File[]> = {}

  for (const [key, fileArray] of Object.entries(files)) {
    deserializedFiles[key] = fileArray.map((file: Express.Multer.File) => ({
      ...file,
      buffer: Buffer.from(
        typeof file.buffer === 'string'
          ? file.buffer
          : file.buffer.toString('base64'),
        'base64'
      ), // Convert base64 string back to Buffer
    }))
  }

  return deserializedFiles
}
