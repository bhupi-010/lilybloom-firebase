import { v2 as cloudinary } from "cloudinary";
import { uploadToFirebaseStorage } from "./uploadToFirebaseStorage";

const FIREBASE_MODE = process.env.FIREBASE_MODE === "true";

export const uploadToCloudinary = async (files: { buffer: Buffer; mimetype?: string }[]) => {
  if (FIREBASE_MODE) {
    try {
      return await uploadToFirebaseStorage(files);
    } catch (error) {
      console.error("Error uploading to Firebase Storage:", error);
      return [];
    }
  }

  try {
    const uploadPromises = files.map(
      (file: { buffer: Buffer }) =>
        new Promise<{ url: string; public_id: string }>((resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              {
                resource_type: "image",
                fetch_format: "webp",
                quality: "auto",
                flags: "progressive",
              },
              (error, result) => {
                if (error) return reject(error);
                if (!result) return reject(new Error("Upload failed"));
                resolve({
                  url: result.secure_url,
                  public_id: result.public_id,
                });
              }
            )
            .end(file.buffer);
        })
    );

    const results = await Promise.allSettled(uploadPromises);
    const successfulUploads = results
      .filter((result): result is PromiseFulfilledResult<{ url: string; public_id: string }> => result.status === "fulfilled")
      .map((result) => result.value);

    return successfulUploads;
  } catch (error) {
    console.error("Error uploading to Cloudinary:", error);
    return [];
  }
};
