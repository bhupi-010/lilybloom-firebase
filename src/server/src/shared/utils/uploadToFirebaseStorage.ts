import { getStorage } from "@/infra/firebase/admin";

const BUCKET_PREFIX = "images";

function getPublicUrl(bucketName: string, filePath: string): string {
  const encoded = encodeURIComponent(filePath);
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encoded}?alt=media`;
}

export async function uploadToFirebaseStorage(
  files: { buffer: Buffer; mimetype?: string }[]
): Promise<{ url: string; public_id: string }[]> {
  const storage = getStorage();
  const bucket = storage.bucket();
  const bucketName = bucket.name;
  const results: { url: string; public_id: string }[] = [];

  for (const file of files) {
    const ext = file.mimetype?.split("/")[1] || "webp";
    const filename = `${BUCKET_PREFIX}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const fileRef = bucket.file(filename);

    await fileRef.save(file.buffer, {
      metadata: { contentType: file.mimetype || "image/webp" },
    });

    const url = getPublicUrl(bucketName, filename);
    results.push({ url, public_id: filename });
  }

  return results;
}
