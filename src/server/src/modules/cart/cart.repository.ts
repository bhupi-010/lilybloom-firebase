const FIREBASE_MODE = process.env.FIREBASE_MODE === "true";

export type CartRepository = InstanceType<typeof import("./cart.repository.prisma").CartRepository>;
export const CartRepository = FIREBASE_MODE
  ? require("./cart.repository.firestore").CartRepository
  : require("./cart.repository.prisma").CartRepository;
