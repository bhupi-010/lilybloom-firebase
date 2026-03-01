import {
  PrismaClient,
} from "@prisma/client";
import stripe from "@/infra/payment/stripe";
import AppError from "@/shared/errors/AppError";
import redisClient from "@/infra/cache/redis";
import { makeLogsService } from "../logs/logs.factory";
import { CartService } from "../cart/cart.service";
import { CartRepository } from "../cart/cart.repository";

const prisma = new PrismaClient();

export class WebhookService {
  private logsService = makeLogsService();
  private repo = new CartRepository();
  private cartService = new CartService(this.repo);

  private async calculateOrderAmount(cart: any) {
    return cart.cartItems.reduce(
      (sum: number, item: any) => sum + item.variant.price * item.quantity,
      0
    );
  }

  async handleCheckoutCompletion(session: any) {
    const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["customer_details", "line_items"],
    });

    const userId = fullSession?.metadata?.userId;
    const cartId = fullSession?.metadata?.cartId;
    if (!userId || !cartId) {
      throw new AppError(400, "Missing userId or cartId in session metadata");
    }

    const customerAddress = fullSession.customer_details?.address;
    const addressData = customerAddress ? {
      city: customerAddress.city || "N/A",
      state: customerAddress.state || "N/A",
      country: customerAddress.country || "N/A",
      zip: customerAddress.postal_code || "N/A",
      street: customerAddress.line1 || "N/A",
    } : undefined;

    return await this.completeOrder({
      userId,
      cartId,
      amount: (fullSession.amount_total ?? 0) / 100,
      paymentMethod: fullSession.payment_method_types?.[0] || "card",
      addressData,
      transactionId: fullSession.id,
    });
  }

  async completeOrder(data: {
    userId: string;
    cartId: string;
    amount: number;
    paymentMethod: string;
    transactionId: string;
    addressData?: {
      city: string;
      state: string;
      country: string;
      zip: string;
      street: string;
    };
  }) {
    const { userId, cartId, amount, paymentMethod, transactionId, addressData } = data;

    const existingOrder = await prisma.order.findFirst({
      where: { id: transactionId },
    });

    if (existingOrder) {
      this.logsService.info("Order already exists", { transactionId });
      return existingOrder;
    }

    const cart = await prisma.cart.findUnique({
      where: { id: cartId },
      include: { cartItems: { include: { variant: { include: { product: true } } } } },
    });

    if (!cart || cart.cartItems.length === 0) {
      throw new AppError(400, "Cart is empty or not found");
    }

    const subtotal = await this.calculateOrderAmount(cart);
    const totalWithShipping = subtotal + (subtotal * 0.01);

    if (Math.abs(totalWithShipping - amount) > 0.01) {
       this.logsService.warn("Amount mismatch (minor) or validation check", { 
         expected: totalWithShipping, 
         received: amount 
       });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Create Order
      const order = await tx.order.create({
        data: {
          id: transactionId,
          userId,
          amount,
          orderItems: {
            create: cart.cartItems.map((item: any) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              price: item.variant.price,
            })),
          },
        },
      });

      // Create Address
      if (addressData) {
        await tx.address.create({
          data: {
            ...addressData,
            orderId: order.id,
            userId,
          },
        });
      }

      // Create Payment
      await tx.payment.create({
        data: {
          orderId: order.id,
          userId,
          method: paymentMethod,
          amount,
          status: "PAID",
        },
      });

      // Create Transaction
      await tx.transaction.create({
        data: {
          orderId: order.id,
          status: "PROCESSING",
          transactionDate: new Date(),
        },
      });

      // Create Shipment (automated for now)
      await tx.shipment.create({
        data: {
          orderId: order.id,
          carrier: "Standard Delivery",
          trackingNumber: `TRACK-${order.id.slice(0, 8)}`,
          shippedDate: new Date(),
          deliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        },
      });

      // Update Stock
      for (const item of cart.cartItems) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
        await tx.product.update({
          where: { id: item.variant.product.id },
          data: { salesCount: { increment: item.quantity } },
        });
      }

      // Clear Cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({
        where: { id: cart.id },
        data: { status: "CONVERTED" },
      });

      return order;
    });

    this.logsService.info("Order completed successfully", { userId, orderId: result.id });
    return result;
  }
}
