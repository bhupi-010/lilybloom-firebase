const FIREBASE_MODE = process.env.FIREBASE_MODE === "true";

export type CategoryRepository = InstanceType<typeof import("./category.repository.prisma").CategoryRepository>;
export const CategoryRepository = FIREBASE_MODE
  ? require("./category.repository.firestore").CategoryRepository
  : require("./category.repository.prisma").CategoryRepository;
