/**
 * Adapter used by protect, optionalAuth, authorizeRole, and services when FIREBASE_MODE=true.
 * Exposes a minimal Prisma-like interface backed by Firestore.
 */
import { getFirestore } from "@/infra/firebase/admin";
import { COLLECTIONS } from "@/infra/firebase/collections";
import { docToObject } from "@/infra/firestore/helpers";

const col = (name: string) => getFirestore().collection(name);

async function findUnique(collection: string, where: Record<string, unknown>) {
  const c = col(collection);
  const key = Object.keys(where)[0];
  const val = where[key];
  if (key === "id" || key === "slug" || key === "name") {
    if (key === "id") {
      const doc = await c.doc(val as string).get();
      return doc.exists ? docToObject<Record<string, unknown>>(doc as Parameters<typeof docToObject>[0]) : null;
    }
    const snap = await c.where(key, "==", val).limit(1).get();
    return snap.empty ? null : docToObject<Record<string, unknown>>(snap.docs[0] as Parameters<typeof docToObject>[0]);
  }
  return null;
}

async function findFirstCategoryAttribute(where: { categoryId: string; attributeId: string }) {
  const snap = await col(COLLECTIONS.CATEGORY_ATTRIBUTES)
    .where("categoryId", "==", where.categoryId)
    .where("attributeId", "==", where.attributeId)
    .limit(1)
    .get();
  return snap.empty ? null : docToObject<Record<string, unknown>>(snap.docs[0] as Parameters<typeof docToObject>[0]);
}

export const firestoreDbAdapter = {
  user: {
    async findUnique(args: { where: { id?: string; email?: string }; select?: Record<string, boolean> }) {
      const { where, select } = args;
      let doc: FirebaseFirestore.DocumentSnapshot | null = null;
      if (where.id) {
        doc = await col(COLLECTIONS.USERS).doc(where.id).get();
      } else if (where.email) {
        const snap = await col(COLLECTIONS.USERS).where("email", "==", where.email).limit(1).get();
        doc = snap.empty ? null : snap.docs[0];
      }
      if (!doc || !doc.exists) return null;
      const data = docToObject<Record<string, unknown>>(doc as Parameters<typeof docToObject>[0]);
      if (select) {
        const out: Record<string, unknown> = {};
        for (const k of Object.keys(select)) if (select[k] && k in data) out[k] = data[k];
        return out;
      }
      return data;
    },
  },
  category: {
    async findUnique(args: { where: { id?: string; slug?: string } }) {
      return findUnique(COLLECTIONS.CATEGORIES, args.where);
    },
  },
  attribute: {
    async findUnique(args: { where: { id?: string } }) {
      return findUnique(COLLECTIONS.ATTRIBUTES, args.where);
    },
  },
  categoryAttribute: {
    async findUnique(args: { where: { categoryId_attributeId?: { categoryId: string; attributeId: string } } }) {
      const w = args.where?.categoryId_attributeId;
      return w ? findFirstCategoryAttribute(w) : null;
    },
  },
};
