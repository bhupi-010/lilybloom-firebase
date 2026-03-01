import { getFirestore } from "@/infra/firebase/admin";
import { COLLECTIONS } from "@/infra/firebase/collections";
import { docToObject, sanitizeForFirestore } from "@/infra/firestore/helpers";

const categoriesCol = () => getFirestore().collection(COLLECTIONS.CATEGORIES);

export class CategoryRepository {
  async findManyCategories(params: { where?: Record<string, unknown>; orderBy?: Record<string, string>; skip?: number; take?: number; includeProducts?: boolean }) {
    const { skip = 0, take = 10, includeProducts = false } = params;
    const snap = await categoriesCol().orderBy("createdAt", "desc").offset(skip).limit(take).get();
    const categories = snap.docs.map((d) => docToObject<Record<string, unknown>>(d as Parameters<typeof docToObject>[0]));
    if (includeProducts) {
      for (const cat of categories) {
        const pid = (cat as Record<string, unknown>).id as string;
        if (pid) {
          const productsSnap = await getFirestore().collection(COLLECTIONS.PRODUCTS).where("categoryId", "==", pid).get();
          (cat as Record<string, unknown>).products = productsSnap.docs.map((p) => docToObject<Record<string, unknown>>(p as Parameters<typeof docToObject>[0]));
        }
      }
    }
    return categories;
  }

  async findCategoryById(id: string, includeProducts = false) {
    const doc = await categoriesCol().doc(id).get();
    if (!doc.exists) return null;
    const category = docToObject<Record<string, unknown>>(doc as Parameters<typeof docToObject>[0]);
    if (includeProducts) {
      const productsSnap = await getFirestore().collection(COLLECTIONS.PRODUCTS).where("categoryId", "==", id).get();
      (category as Record<string, unknown>).products = productsSnap.docs.map((p) => docToObject<Record<string, unknown>>(p as Parameters<typeof docToObject>[0]));
    }
    return category;
  }

  async createCategory(data: {
    name: string;
    slug: string;
    description?: string;
    images?: string[];
    attributes?: { attributeId: string; isRequired: boolean }[];
  }) {
    const ref = categoriesCol().doc();
    const now = new Date();
    await ref.set(
      sanitizeForFirestore({
        id: ref.id,
        ...data,
        createdAt: now,
        updatedAt: now,
      } as unknown as Record<string, unknown>)
    );
    return this.findCategoryById(ref.id);
  }

  async updateCategory(id: string, data: { name?: string; slug?: string; description?: string; images?: string[] }) {
    await categoriesCol().doc(id).update(sanitizeForFirestore({ ...data, updatedAt: new Date() } as Record<string, unknown>));
    return this.findCategoryById(id);
  }

  async deleteCategory(id: string) {
    await categoriesCol().doc(id).delete();
  }

  async addCategoryAttribute(categoryId: string, attributeId: string, isRequired: boolean) {
    const ref = getFirestore().collection(COLLECTIONS.CATEGORY_ATTRIBUTES).doc();
    await ref.set({ categoryId, attributeId, isRequired, createdAt: new Date() });
    return docToObject<Record<string, unknown>>(ref as unknown as Parameters<typeof docToObject>[0]);
  }

  async removeCategoryAttribute(categoryId: string, attributeId: string) {
    const snap = await getFirestore().collection(COLLECTIONS.CATEGORY_ATTRIBUTES).where("categoryId", "==", categoryId).where("attributeId", "==", attributeId).limit(1).get();
    if (!snap.empty) await snap.docs[0].ref.delete();
  }
}
