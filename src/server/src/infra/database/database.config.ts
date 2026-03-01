import type { PrismaClient } from "@prisma/client";
import { initFirebase } from "@/infra/firebase/admin";
import { firestoreDbAdapter } from "./dbAdapter";
import prismaClient from "./prismaClient";

const FIREBASE_MODE = process.env.FIREBASE_MODE === "true";

export const connectDB = async () => {
  try {
    if (FIREBASE_MODE) {
      initFirebase();
      console.log("Firebase (Firestore) connected successfully.");
    } else {
      await prismaClient.$connect();
      console.log("PostgreSQL (Prisma) connected successfully.");
    }
  } catch (error) {
    console.error("Database connection error:", error);
    throw error;
  }
};

const db = FIREBASE_MODE ? Object.assign(firestoreDbAdapter, { $connect: () => Promise.resolve() }) : prismaClient;
export default db as unknown as PrismaClient;
