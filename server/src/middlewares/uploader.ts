import { NextFunction, Request, Response } from 'express'
import multer from 'multer'
import path from 'path'
import { RequestFiles } from '@src/types'

const diskStoragePath = path.join(process.cwd(), 'src', 'uploads/')

const diskStorage = (path?: string) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path ?? diskStoragePath)
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname)
    },
  })

const memoryStorage = multer.memoryStorage()

type UploadHandlerProps = {
  store: 'memory' | 'disk'
  limits: multer.Options['limits']
  path: string
}

export const uploadHandler = (options?: Partial<UploadHandlerProps>) => {
  return multer({
    storage:
      options?.store === 'memory' ? memoryStorage : diskStorage(options?.path),
    limits: {
      fileSize: 1024 * 1024 * 5, // 5MB
      ...options?.limits,
    },
    fileFilter: (req, file, cb) => {
      if (
        !file.originalname.match(
          /\.(png|jpg|jpeg|PNG|JPG|JPEG|pdf|PDF|doc|docx|xlsx|xls)$/
        )
      ) {
        cb(new Error(`${file.originalname} format not supported`))
      }
      cb(null, true)
    },
  })
}

export function encodingFilesOriginalName(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const requestFiles = req?.files as RequestFiles
  const files: Record<string, Express.Multer.File[]> = {}
  type FileKey = keyof typeof requestFiles

  for (const key in requestFiles) {
    const currentFiles = requestFiles[key as FileKey] as Express.Multer.File[]

    const modifiedFiles = currentFiles.map((file) => ({
      ...file,
      originalname: Buffer.from(file.originalname, 'latin1').toString('utf8'),
    }))

    if (!files[key]) {
      files[key] = modifiedFiles
    } else {
      files[key] = [...files[key as FileKey], ...modifiedFiles]
    }
  }

  req.files = files
  next()
}
