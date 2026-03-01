import { getFirestore } from "@/infra/firebase/admin";
import { COLLECTIONS } from "@/infra/firebase/collections";
import { docToObject, sanitizeForFirestore } from "@/infra/firestore/helpers";

const productsCol = () => getFirestore().collection(COLLECTIONS.PRODUCTS);

export class ProductRepository {
  async findManyProducts(params: {
    where?: { categorySlug?: string };
    orderBy?: Record<string, string> | Record<string, string>[];
    skip?: number;
    take?: number;
  }) {
    const { skip = 0, take = 10 } = params;
    const q = productsCol().orderBy("createdAt", "desc").limit(skip + take);
    const snap = await q.get();
    const sliced = snap.docs.slice(skip, skip + take);
    const products = sliced.map((d) => docToObject<Record<string, unknown>>(d as Parameters<typeof docToObject>[0]));
    for (const p of products) {
      if ((p as Record<string, unknown>).id) {
        const pid = (p as Record<string, unknown>).id as string;
        const variantsSnap = await productsCol().doc(pid).collection("variants").get();
        (p as Record<string, unknown>).variants = variantsSnap.docs.map((vd) => docToObject<Record<string, unknown>>(vd as Parameters<typeof docToObject>[0]));
      }
    }
    return products;
  }

  async countProducts(_params?: { where?: unknown }) {
    const snap = await productsCol().get();
    return snap.size;
  }

  async findProductById(id: string) {
    const doc = await productsCol().doc(id).get();
    if (!doc.exists) return null;
    const product = docToObject<Record<string, unknown>>(doc as Parameters<typeof docToObject>[0]);
    const variantsSnap = await productsCol().doc(id).collection("variants").get();
    (product as Record<string, unknown>).variants = variantsSnap.docs.map((d) => docToObject<Record<string, unknown>>(d as Parameters<typeof docToObject>[0]));
    const catRef = (product as Record<string, unknown>).categoryId;
    if (catRef) {
      const catDoc = await getFirestore().collection(COLLECTIONS.CATEGORIES).doc(catRef as string).get();
      if (catDoc.exists) (product as Record<string, unknown>).category = docToObject<Record<string, unknown>>(catDoc as Parameters<typeof docToObject>[0]);
    }
    return product;
  }

  async findProductBySlug(slug: string) {
    const snap = await productsCol().where("slug", "==", slug).limit(1).get();
    if (snap.empty) return null;
    return this.findProductById(snap.docs[0].id);
  }

  async findProductByName(name: string) {
    const snap = await productsCol().where("name", "==", name).limit(1).get();
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, name: d.get("name"), slug: d.get("slug") };
  }

  async createProduct(data: {
    name: string;
    slug: string;
    description?: string;
    isNew?: boolean;
    isTrending?: boolean;
    isBestSeller?: boolean;
    isFeatured?: boolean;
    categoryId?: string;
  }) {
    const ref = productsCol().doc();
    const now = new Date();
    await ref.set(
      sanitizeForFirestore({
        ...data,
        createdAt: now,
        updatedAt: now,
      } as unknown as Record<string, unknown>)
    );
    return this.findProductById(ref.id);
  }

  async updateProduct(id: string, data: Partial<Record<string, unknown>>) {
    await productsCol().doc(id).update(sanitizeForFirestore({ ...data, updatedAt: new Date() } as Record<string, unknown>));
    return this.findProductById(id);
  }

  async deleteProduct(id: string) {
    await productsCol().doc(id).delete();
  }

  async incrementSalesCount(id: string, quantity: number) {
    const doc = await productsCol().doc(id).get();
    if (!doc.exists) return null;
    const current = (doc.data()?.salesCount as number) || 0;
    await productsCol().doc(id).update({ salesCount: current + quantity, updatedAt: new Date() });
    return this.findProductById(id);
  }

  async findProductNameById(id: string): Promise<string | null> {
    const doc = await productsCol().doc(id).get();
    return doc.exists ? (doc.data()?.name as string) ?? null : null;
  }

  async createManyProducts(
    _data: {
      name: string;
      slug: string;
      description?: string;
      basePrice: number;
      discount?: number;
      isNew?: boolean;
      isTrending?: boolean;
      isBestSeller?: boolean;
      isFeatured?: boolean;
      categoryId?: string;
    }[]
  ) {
    return;
  }
}
