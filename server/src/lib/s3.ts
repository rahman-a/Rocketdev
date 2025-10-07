import mime from 'mime'
import {
  ObjectCannedACL,
  PutObjectCommandInput,
  S3Client,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { NodeJsClient } from '@smithy/types'
import { AssetType } from '@prisma/client'
import { env } from './env'
import { generateShortUUID, getFileType } from './utils'
import { RequestFiles } from '@src/types'
import cuid2 from '@paralleldrive/cuid2'

type ObjectOption = {
  body: Buffer<ArrayBufferLike>
  resource: string
  subresource?: string
  originalname: string
  content_type: string
  acl: ObjectCannedACL | undefined
  bucket?: string
  field_key?: string // multer file uploaded field key
}

type ReturnedObjectUpload = {
  id: string
  name: string
  s3_object_key: string
  url: string
  type: AssetType
  field_key?: string
}

const BASE_URL =
  env.NODE_ENV === 'development' || env.NODE_ENV === 'local'
    ? 'https://fos--dev.s3.eu-north-1.amazonaws.com'
    : 'https://fos.s3.eu-north-1.amazonaws.com'

const client = new S3Client({
  region: 'eu-north-1',
  credentials: {
    accessKeyId: env.AWS_S3_ACCESS_KEY,
    secretAccessKey: env.AWS_S3_SECRET_KEY,
  },
}) as NodeJsClient<S3Client>

export async function uploadObjectToS3({
  body,
  resource,
  subresource,
  originalname,
  bucket,
  acl,
  content_type,
  field_key,
}: ObjectOption): Promise<ReturnedObjectUpload> {
  try {
    const { url, objectKey } = composeObjectKey({
      resource,
      subresource,
      filename: originalname,
    })

    const params: PutObjectCommandInput = {
      Bucket: bucket ?? 'mongez',
      Key: objectKey,
      Body: body,
      ACL: acl,
      ContentType: content_type,
    }

    const upload = new Upload({
      client,
      params,
    })
    // upload.on('httpUploadProgress', (progress: Progress) => {
    //   console.log('progress: ', progress)
    // })
    await upload.done()
    return {
      id: cuid2.createId(),
      name: originalname,
      s3_object_key: objectKey,
      url,
      type: getFileType(originalname) as AssetType,
      field_key,
    }
  } catch (error: any) {
    console.log('[ERROR]-uploadObjectToS3: ', error)
    throw new Error(error)
  }
}

export async function uploadMultipleObjectsToS3(
  objects: ObjectOption[]
): Promise<ReturnedObjectUpload[]> {
  try {
    const promises = objects.map((object) => uploadObjectToS3(object))
    return await Promise.all(promises)
  } catch (error: any) {
    console.log('[ERROR]-uploadMultipleObjectsToS3: ', error)
    throw new Error(error)
  }
}

export async function uploadDocumentsToS3<Documents>(
  requestFiles: RequestFiles,
  options: {
    resource?: string
    sub_resource: string
  }
): Promise<Documents> {
  type FileKey = keyof typeof requestFiles
  const documents = {} as Documents
  type Documentkey = keyof Documents
  const objects: ObjectOption[] = []

  if (Array.isArray(requestFiles)) {
    for (const file of requestFiles) {
      objects.push({
        body: file.buffer,
        resource: options.resource ?? 'services',
        subresource: options.sub_resource,
        originalname: file.originalname,
        bucket: env.AWS_S3_BUCKET,
        acl: 'public-read',
        content_type: mime.getType(file.originalname) as string,
      })
    }
  } else {
    for (const key in requestFiles) {
      const files = requestFiles[key as FileKey] as Express.Multer.File[]
      for (const file of files) {
        objects.push({
          body: file.buffer,
          resource: options.resource ?? 'services',
          subresource: options.sub_resource,
          originalname: file.originalname,
          bucket: env.AWS_S3_BUCKET,
          acl: 'public-read',
          content_type: mime.getType(file.originalname) as string,
          field_key: key,
        })
      }
    }
  }

  try {
    const data = await uploadMultipleObjectsToS3(objects)
    data.forEach((d) => {
      const key = d.field_key as Documentkey
      delete d.field_key
      const documentsFiles = documents[key] as Documents[Documentkey][]
      if (!documentsFiles)
        return (documents[key] = [d] as Documents[Documentkey])
      documents[key] = [...documentsFiles, d] as Documents[Documentkey]
    })
    return documents
  } catch (error: any) {
    console.log('[ERROR]-uploadServiceDocumentsToS3: ', error)
    throw new Error(error)
  }
}

type FormObjectKeyProps = {
  resource: string
  subresource?: string
  filename: string
}
function composeObjectKey({
  resource,
  subresource,
  filename,
}: FormObjectKeyProps): { url: string; objectKey: string } {
  const randomId = generateShortUUID({ length: 5 })
  const finalFilename = randomId + '-' + filename
  const folderPath = subresource
    ? `${resource}/${subresource.replace(/ /g, '_')}`
    : resource
  const url = `${BASE_URL}/${folderPath}/${encodeURIComponent(finalFilename)}`
  const objectKey = `${folderPath}/${finalFilename}`

  return { url, objectKey }
}

export async function deleteObjectFromS3(
  objectKey: string,
  bucket?: string
): Promise<void> {
  try {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: bucket ?? env.AWS_S3_BUCKET ?? 'mongez',
      Key: objectKey,
    })

    await client.send(deleteCommand)
    console.log(`Successfully deleted object from S3: ${objectKey}`)
  } catch (error) {
    console.error(`[ERROR]-deleteObjectFromS3: ${objectKey}`, error)
    throw error
  }
}

export async function deleteMultipleObjectsFromS3(
  objectKeys: string[],
  bucket?: string
): Promise<void> {
  try {
    const promises = objectKeys.map((key) => deleteObjectFromS3(key, bucket))
    await Promise.all(promises)
    console.log(`Successfully deleted ${objectKeys.length} objects from S3`)
  } catch (error) {
    console.error('[ERROR]-deleteMultipleObjectsFromS3:', error)
    throw error
  }
}
