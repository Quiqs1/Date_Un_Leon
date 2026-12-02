import crypto from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; 

export const s3 = new S3Client({
  region: process.env.S3_REGION || 'auto',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true, 
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
});

export async function createPostImageUploadUrl(
  contentType: string,
  contentLength: number
) {
  const ext = ALLOWED_MIME_TYPES[contentType];
  if (!ext) {
    throw new Error('Tipo de archivo no permitido. Usa JPG, PNG o WebP.');
  }

  if (contentLength <= 0 || contentLength > MAX_FILE_SIZE_BYTES) {
    throw new Error('La imagen excede el límite permitido de 5 MB.');
  }

  const key = `posts/${crypto.randomUUID()}.${ext}`;
  const bucket = process.env.S3_BUCKET!;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: contentLength,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 120 });
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${key}`;

  return { uploadUrl, publicUrl, key };
}