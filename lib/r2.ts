import { GetObjectCommand, HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || "";
const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "";
const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "";

function assertR2Config() {
  if (!accountId || !bucketName || !accessKeyId || !secretAccessKey) {
    throw new Error("Cloudflare R2 is not fully configured.");
  }
}

function getR2Client() {
  assertR2Config();

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle: true,
  });
}

export function hasR2Config() {
  return Boolean(accountId && bucketName && accessKeyId && secretAccessKey);
}

export function getR2BucketName() {
  assertR2Config();
  return bucketName;
}

export async function getR2ObjectBytes(objectKey: string) {
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: objectKey,
  });
  const response = await client.send(command);

  if (!response.Body) {
    throw new Error(`R2 object body missing for key "${objectKey}".`);
  }

  return Buffer.from(await response.Body.transformToByteArray());
}

export async function ensureR2ObjectExists(objectKey: string) {
  const client = getR2Client();
  const command = new HeadObjectCommand({
    Bucket: bucketName,
    Key: objectKey,
  });

  await client.send(command);
}
