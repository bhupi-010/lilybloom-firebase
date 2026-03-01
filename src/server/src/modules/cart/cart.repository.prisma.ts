import { Prisma } from "@prisma/client";
import prismaClient from "@/infra/database/prismaClient";

export class CartRepository {
  async getCartByUserId(userId: string) {
    return prismaClient.cart.findFirst({
      where: { userId },
      include: {
        cartItems: { include: { variant: { include: { product: true } } } },
      },
    });
  }

  async getCartBySessionId(sessionId: string) {
    return prismaClient.cart.findUnique({
      where: { sessionId },
      include: {
        cartItems: { include: { variant: { include: { product: true } } } },
      },
    });
  }

  async createCart(data: { userId?: string; sessionId?: string }) {
    return prismaClient.cart.create({
      data,
      include: {
        cartItems: { include: { variant: { include: { product: true } } } },
      },
    });
  }

  async findCartItem(cartId: string, variantId: string) {
    return prismaClient.cartItem.findFirst({
      where: { cartId, variantId },
    });
  }

  async addItemToCart(data: { cartId: string; variantId: string; quantity: number }) {
    const variant = await prismaClient.productVariant.findUnique({
      where: { id: data.variantId },
      select: { stock: true },
    });
    if (!variant) throw new Error("Variant not found");
    if (variant.stock < data.quantity) throw new Error(`Insufficient stock: only ${variant.stock} available`);
    return prismaClient.cartItem.create({ data });
  }

  async updateCartItemQuantity(itemId: string, quantity: number) {
    const cartItem = await prismaClient.cartItem.findUnique({
      where: { id: itemId },
      include: { variant: true },
    });
    if (!cartItem) throw new Error("Cart item not found");
    if (cartItem.variant.stock < quantity) throw new Error(`Insufficient stock: only ${cartItem.variant.stock} available`);
    return prismaClient.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  async removeCartItem(itemId: string) {
    return prismaClient.cartItem.delete({ where: { id: itemId } });
  }

  async mergeCarts(sessionCartId: string, userCartId: string) {
    const sessionItems = await prismaClient.cartItem.findMany({
      where: { cartId: sessionCartId },
      include: { variant: true },
    });
    for (const item of sessionItems) {
      const existingItem = await prismaClient.cartItem.findFirst({
        where: { cartId: userCartId, variantId: item.variantId },
      });
      if (existingItem) {
        const newQuantity = existingItem.quantity + item.quantity;
        if (item.variant.stock < newQuantity) throw new Error(`Insufficient stock for variant ${item.variantId}`);
        await prismaClient.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: newQuantity },
        });
      } else {
        if (item.variant.stock < item.quantity) throw new Error(`Insufficient stock for variant ${item.variantId}`);
        await prismaClient.cartItem.create({
          data: { cartId: userCartId, variantId: item.variantId, quantity: item.quantity },
        });
      }
    }
    await prismaClient.cart.delete({ where: { id: sessionCartId } });
  }

  async deleteCart(id: string) {
    return prismaClient.cart.delete({ where: { id } });
  }

  async clearCart(userId: string, tx?: Prisma.TransactionClient) {
    const client = tx || prismaClient;
    const cart = await client.cart.findFirst({ where: { userId } });
    if (!cart) return;
    await client.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
}
