const FIREBASE_MODE = process.env.FIREBASE_MODE === "true";

export type ProductRepository = InstanceType<typeof import("./product.repository.prisma").ProductRepository>;
export const ProductRepository = FIREBASE_MODE
  ? require("./product.repository.firestore").ProductRepository
  : require("./product.repository.prisma").ProductRepository;
