import { getFirestore } from "@/infra/firebase/admin";
import { COLLECTIONS } from "@/infra/firebase/collections";
import { docToObject, sanitizeForFirestore } from "@/infra/firestore/helpers";

const usersCol = () => getFirestore().collection(COLLECTIONS.USERS);

export class AuthRepository {
  async findUserByEmail(email: string) {
    const snap = await usersCol().where("email", "==", email).limit(1).get();
    if (snap.empty) return null;
    return docToObject<Record<string, unknown>>(snap.docs[0]);
  }

  async findUserByEmailWithPassword(email: string) {
    const snap = await usersCol().where("email", "==", email).limit(1).get();
    if (snap.empty) return null;
    const data = docToObject<Record<string, unknown>>(snap.docs[0]);
    return {
      id: data.id,
      password: data.password,
      role: data.role,
      name: data.name,
      email: data.email,
      avatar: data.avatar,
    };
  }

  async findUserById(id: string) {
    const doc = await usersCol().doc(id).get();
    if (!doc.exists) return null;
    const data = docToObject<Record<string, unknown>>(doc as Parameters<typeof docToObject>[0]);
    return { id: data.id, name: data.name, email: data.email, role: data.role, avatar: data.avatar };
  }

  async createUser(data: {
    email: string;
    name: string;
    phone?: string;
    password: string;
    role: "ADMIN" | "USER" | "SUPERADMIN";
  }) {
    const ref = usersCol().doc();
    const now = new Date();
    const payload = {
      id: ref.id,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    await ref.set(sanitizeForFirestore(payload as unknown as Record<string, unknown>));
    return { id: ref.id, name: data.name, email: data.email, role: data.role, avatar: undefined };
  }

  async updateUserEmailVerification(
    userId: string,
    data: {
      emailVerificationToken: string | null;
      emailVerificationTokenExpiresAt: Date | null;
      emailVerified?: boolean;
    }
  ) {
    await usersCol().doc(userId).update(sanitizeForFirestore(data as unknown as Record<string, unknown>));
    return usersCol().doc(userId).get().then((d) => (d.exists ? docToObject<Record<string, unknown>>(d as Parameters<typeof docToObject>[0]) : null));
  }

  async updateUserPasswordReset(
    email: string,
    data: {
      resetPasswordToken?: string | null;
      resetPasswordTokenExpiresAt?: Date | null;
      password?: string;
    }
  ) {
    const snap = await usersCol().where("email", "==", email).limit(1).get();
    if (snap.empty) return null;
    await snap.docs[0].ref.update(sanitizeForFirestore(data as unknown as Record<string, unknown>));
    return docToObject<Record<string, unknown>>(snap.docs[0]);
  }

  async findUserByResetToken(hashedToken: string) {
    const { Timestamp } = require("firebase-admin/firestore");
    const snap = await usersCol()
      .where("resetPasswordToken", "==", hashedToken)
      .limit(1)
      .get();
    if (snap.empty) return null;
    const data = docToObject<Record<string, unknown>>(snap.docs[0]);
    const expires = data.resetPasswordTokenExpiresAt as Date | undefined;
    if (expires && new Date(expires) <= new Date()) return null;
    return data;
  }

  async updateUserPassword(userId: string, password: string) {
    await usersCol().doc(userId).update(
      sanitizeForFirestore({
        password,
        resetPasswordToken: null,
        resetPasswordTokenExpiresAt: null,
        updatedAt: new Date(),
      } as unknown as Record<string, unknown>)
    );
    const doc = await usersCol().doc(userId).get();
    return doc.exists ? docToObject<Record<string, unknown>>(doc as Parameters<typeof docToObject>[0]) : null;
  }
}
