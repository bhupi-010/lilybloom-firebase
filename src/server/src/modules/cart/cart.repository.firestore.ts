import { getFirestore } from "@/infra/firebase/admin";
import { COLLECTIONS } from "@/infra/firebase/collections";
import { docToObject, sanitizeForFirestore } from "@/infra/firestore/helpers";

const db = () => getFirestore();
const cartsCol = () => db().collection(COLLECTIONS.CARTS);
const cartItemsCol = () => db().collection(COLLECTIONS.CART_ITEMS);

export class CartRepository {
  async getCartByUserId(userId: string) {
    const snap = await cartsCol().where("userId", "==", userId).limit(1).get();
    if (snap.empty) return null;
    const cart = docToObject<Record<string, unknown>>(snap.docs[0] as Parameters<typeof docToObject>[0]);
    const itemsSnap = await cartItemsCol().where("cartId", "==", snap.docs[0].id).get();
    (cart as Record<string, unknown>).cartItems = itemsSnap.docs.map((d) => docToObject<Record<string, unknown>>(d as Parameters<typeof docToObject>[0]));
    return cart;
  }

  async getCartBySessionId(sessionId: string) {
    const snap = await cartsCol().where("sessionId", "==", sessionId).limit(1).get();
    if (snap.empty) return null;
    const cart = docToObject<Record<string, unknown>>(snap.docs[0] as Parameters<typeof docToObject>[0]);
    const itemsSnap = await cartItemsCol().where("cartId", "==", snap.docs[0].id).get();
    (cart as Record<string, unknown>).cartItems = itemsSnap.docs.map((d) => docToObject<Record<string, unknown>>(d as Parameters<typeof docToObject>[0]));
    return cart;
  }

  async createCart(data: { userId?: string; sessionId?: string }) {
    const ref = cartsCol().doc();
    const now = new Date();
    await ref.set(
      sanitizeForFirestore({
        userId: data.userId ?? null,
        sessionId: data.sessionId ?? null,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      } as unknown as Record<string, unknown>)
    );
    return { id: ref.id, userId: data.userId, sessionId: data.sessionId, status: "ACTIVE", cartItems: [], createdAt: now, updatedAt: now };
  }

  async findCartItem(cartId: string, variantId: string) {
    const snap = await cartItemsCol().where("cartId", "==", cartId).where("variantId", "==", variantId).limit(1).get();
    return snap.empty ? null : docToObject<Record<string, unknown>>(snap.docs[0] as Parameters<typeof docToObject>[0]);
  }

  async addItemToCart(data: { cartId: string; variantId: string; quantity: number }) {
    const ref = cartItemsCol().doc();
    const now = new Date();
    await ref.set(
      sanitizeForFirestore({
        cartId: data.cartId,
        variantId: data.variantId,
        quantity: data.quantity,
        createdAt: now,
        updatedAt: now,
      } as unknown as Record<string, unknown>)
    );
    return { id: ref.id, cartId: data.cartId, variantId: data.variantId, quantity: data.quantity };
  }

  async updateCartItemQuantity(itemId: string, quantity: number) {
    const itemRef = cartItemsCol().doc(itemId);
    const item = await itemRef.get();
    if (!item.exists) throw new Error("Cart item not found");
    await itemRef.update(sanitizeForFirestore({ quantity, updatedAt: new Date() } as Record<string, unknown>));
    return docToObject<Record<string, unknown>>(item as Parameters<typeof docToObject>[0]);
  }

  async removeCartItem(itemId: string) {
    await cartItemsCol().doc(itemId).delete();
    return {};
  }

  async mergeCarts(_sessionCartId: string, _userCartId: string) {
    return;
  }

  async deleteCart(id: string) {
    const items = await cartItemsCol().where("cartId", "==", id).get();
    for (const d of items.docs) await d.ref.delete();
    await cartsCol().doc(id).delete();
  }

  async clearCart(userId: string) {
    const snap = await cartsCol().where("userId", "==", userId).limit(1).get();
    if (snap.empty) return;
    const cartId = snap.docs[0].id;
    const items = await cartItemsCol().where("cartId", "==", cartId).get();
    for (const d of items.docs) await d.ref.delete();
  }
}
