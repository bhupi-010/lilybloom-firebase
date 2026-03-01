import { Request, Response } from "express";
import asyncHandler from "@/shared/utils/asyncHandler";
import sendResponse from "@/shared/utils/sendResponse";
import { WebhookService } from "./webhook.service";
import { makeLogsService } from "../logs/logs.factory";
import stripe from "@/infra/payment/stripe";
import khalti from "@/infra/payment/khalti";
import AppError from "@/shared/errors/AppError";

export class WebhookController {
  private logsService = makeLogsService();
  constructor(private webhookService: WebhookService) {}

  handleWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"];
    if (!sig) throw new AppError(400, "No Stripe signature");

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig as string,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (err: any) {
      throw new AppError(400, `Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await this.webhookService.handleCheckoutCompletion(session);
    }

    sendResponse(res, 200, { message: "Webhook received successfully" });
  });

  handleEsewaSuccess = asyncHandler(async (req: Request, res: Response) => {
    const { data } = req.query;
    if (!data) throw new AppError(400, "Missing data from eSewa");

    const decodedData = JSON.parse(Buffer.from(data as string, "base64").toString("utf-8"));
    const { transaction_uuid, total_amount, status, transaction_code } = decodedData;

    if (status !== "COMPLETE") {
      throw new AppError(400, "eSewa payment not completed");
    }

    const cartId = transaction_uuid.split("-")[0];
    const userId = req.user?.id;
    if (!userId) throw new AppError(401, "User not authenticated");

    const order = await this.webhookService.completeOrder({
      userId,
      cartId,
      amount: parseFloat(total_amount.replace(/,/g, "")),
      paymentMethod: "esewa",
      transactionId: transaction_code,
    });

    res.redirect(`${process.env.CLIENT_URL_DEV}/payment-success?gateway=esewa&orderId=${order.id}`);
  });

  handleKhaltiSuccess = asyncHandler(async (req: Request, res: Response) => {
    const { pidx, status, transaction_id, purchase_order_id, amount } = req.query;
    if (!pidx) throw new AppError(400, "Missing pidx from Khalti");

    // Mandatory Server-Side Verification (Lookup)
    const verificationData = await khalti.verifyPayment(pidx as string);
    if (verificationData.status !== "Completed") {
      throw new AppError(400, `Khalti Payment Verification Failed: ${verificationData.status}`);
    }

    const userId = req.user?.id;
    if (!userId) throw new AppError(401, "User not authenticated");

    const cartId = (purchase_order_id as string).split("-")[0];

    const order = await this.webhookService.completeOrder({
      userId,
      cartId,
      amount: verificationData.total_amount / 100, // verificationData amount is in Paisa
      paymentMethod: "khalti",
      transactionId: verificationData.transaction_id || (transaction_id as string),
    });

    res.redirect(`${process.env.CLIENT_URL_DEV}/payment-success?gateway=khalti&orderId=${order.id}`);
  });
}