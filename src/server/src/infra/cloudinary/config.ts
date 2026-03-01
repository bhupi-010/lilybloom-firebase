import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

const hasCloudinary =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
    secure: true,
  });
} else {
  console.log("ℹ️ Cloudinary not configured (optional). Image uploads will fail until env is set.");
}

export default cloudinary;
