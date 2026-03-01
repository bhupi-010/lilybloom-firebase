import esewa from "@/infra/payment/esewa";
import khalti from "@/infra/payment/khalti";
import AppError from "@/shared/errors/AppError";
import prisma from "@/infra/database/database.config";

export class CheckoutService {
  constructor() {}

  async initiatePayment(cart: any, userId: string, method: "esewa" | "khalti", customerInfo?: any) {
    // Validate stock for all cart items
    for (const item of cart.cartItems) {
      if (item.variant.stock < item.quantity) {
        throw new AppError(
          400,
          `Insufficient stock for variant ${item.variant.sku}: only ${item.variant.stock} available`
        );
      }
    }

    const subtotal = cart.cartItems.reduce(
      (sum: number, item: any) => sum + item.variant.price * item.quantity,
      0
    );
    const shippingFee = subtotal * 0.01;
    const totalAmount = subtotal + shippingFee;
    console.log("DEBUG: Amount calculation", { subtotal, shippingFee, totalAmount });

    const transactionId = `${cart.id}-${Date.now()}`;

    if (method === "esewa") {
      console.log("DEBUG: Preparing eSewa payment");
      const paymentData = esewa.preparePaymentRequest(totalAmount, cart.id, transactionId);
      return {
        gateway: "esewa",
        url: esewa.config.baseUrl,
        params: paymentData,
      };
    } else if (method === "khalti") {
      const orderName = `Order ${cart.id}`;
      
      // Ensure customer_info has all required fields for Khalti KPG-2
      const khaltiCustomerInfo = {
        name: customerInfo?.name || "Guest User",
        email: customerInfo?.email || "guest@example.com",
        phone: customerInfo?.phone || "9800000000"
      };
      
      console.log("DEBUG: Initiating Khalti payment", { 
        totalAmount, 
        transactionId, 
        orderName,
        customerInfo: khaltiCustomerInfo 
      });
      
      const khaltiResponse = await khalti.initiatePayment(
        totalAmount,
        transactionId,
        orderName,
        khaltiCustomerInfo
      );
      console.log("DEBUG: Khalti response received", khaltiResponse);
      return {
        gateway: "khalti",
        url: khaltiResponse.payment_url,
        params: khaltiResponse,
      };
    }

    throw new AppError(400, "Invalid payment method");
  }
}
