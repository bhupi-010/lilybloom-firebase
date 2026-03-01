const FIREBASE_MODE = process.env.FIREBASE_MODE === "true";

export type AuthRepository = InstanceType<typeof import("./auth.repository.prisma").AuthRepository>;
export const AuthRepository = FIREBASE_MODE
  ? require("./auth.repository.firestore").AuthRepository
  : require("./auth.repository.prisma").AuthRepository;
