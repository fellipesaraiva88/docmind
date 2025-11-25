const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const env = require('./environment');

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${env.r2AccountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env.r2AccessKeyId,
    secretAccessKey: env.r2SecretAccessKey,
  },
});

// Upload file to R2
async function uploadFile(key, body, contentType) {
  const command = new PutObjectCommand({
    Bucket: env.r2BucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
  });

  await s3Client.send(command);

  return {
    key,
    url: `${env.r2PublicUrl}/${key}`,
  };
}

// Delete file from R2
async function deleteFile(key) {
  const command = new DeleteObjectCommand({
    Bucket: env.r2BucketName,
    Key: key,
  });

  await s3Client.send(command);
}

// Get signed URL for temporary access
async function getSignedDownloadUrl(key, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: env.r2BucketName,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
}

// Generate storage key
function generateStorageKey(type, entityId, filename) {
  const timestamp = Date.now();
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `${type}/${entityId}/${timestamp}-${sanitizedFilename}`;
}

module.exports = {
  s3Client,
  uploadFile,
  deleteFile,
  getSignedDownloadUrl,
  generateStorageKey,
};
