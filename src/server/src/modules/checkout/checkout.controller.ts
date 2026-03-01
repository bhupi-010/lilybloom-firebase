import { Request, Response } from "express";
import asyncHandler from "@/shared/utils/asyncHandler";
import sendResponse from "@/shared/utils/sendResponse";
import { CheckoutService } from "./checkout.service";
import AppError from "@/shared/errors/AppError";
import { CartService } from "../cart/cart.service";
import { makeLogsService } from "../logs/logs.factory";

export class CheckoutController {
  private logsService = makeLogsService();

  constructor(
    private checkoutService: CheckoutService,
    private cartService: CartService
  ) {}

  initiateCheckout = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    const { method, customerInfo } = req.body;
    console.log("DEBUG: Checkout initiation started", { userId, method, body: req.body });

    if (!userId) {
      console.error("DEBUG: Checkout failed - User not found");
      throw new AppError(400, "User not found");
    }

    if (!method || !["esewa", "khalti"].includes(method)) {
      throw new AppError(400, "Valid payment method (esewa or khalti) is required");
    }

    const cart = await this.cartService.getOrCreateCart(userId);
    console.log("DEBUG: Cart retrieved", { cartId: cart?.id, itemsCount: cart?.cartItems?.length });
    if (!cart.cartItems || cart.cartItems.length === 0) {
      console.error("DEBUG: Checkout failed - Cart is empty");
      throw new AppError(400, "Cart is empty");
    }

    try {
      const paymentInitiation = await this.checkoutService.initiatePayment(cart, userId, method, customerInfo);
      console.log("DEBUG: Payment initiation successful", paymentInitiation);
      
      sendResponse(res, 200, {
        data: paymentInitiation,
        message: `${method} payment initiated successfully`,
      });

      this.cartService.logCartEvent(cart.id, "CHECKOUT_STARTED", userId);

      this.logsService.info("Checkout initiated", {
        userId,
        gateway: method,
        timePeriod: 0,
      });
    } catch (err: any) {
      console.error("DEBUG: Checkout initiation failed", err);
      throw err;
    }
  });
}