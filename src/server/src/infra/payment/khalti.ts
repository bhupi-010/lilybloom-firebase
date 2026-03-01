import axios from "axios";
import AppError from "@/shared/errors/AppError";

export interface KhaltiConfig {
  secretKey: string;
  baseUrl: string;
  returnUrl: string;
  websiteUrl: string;
}

export class Khalti {
  public config: KhaltiConfig;

  constructor(config: KhaltiConfig) {
    this.config = config;
  }

  async initiatePayment(amount: number, purchaseOrderId: string, purchaseOrderName: string, customerInfo: any) {
    if (!this.config.secretKey || !this.config.secretKey.trim()) {
      throw new AppError(
        500,
        "Khalti is not configured. Set KHALTI_SECRET_KEY or KHALTI_TEST_SECRET_KEY in your .env (get keys from Khalti test admin panel for sandbox)."
      );
    }
    const payload = {
      return_url: this.config.returnUrl,
      website_url: this.config.websiteUrl,
      amount: Math.round(amount * 100),
      purchase_order_id: purchaseOrderId,
      purchase_order_name: purchaseOrderName,
      customer_info: customerInfo,
    };

    console.log("🔵 Khalti Payload:", JSON.stringify(payload, null, 2));
    console.log("🔵 Khalti URL:", this.config.baseUrl.replace(/\/$/, "") + "/epayment/initiate/");
    console.log("🔵 Khalti Auth:", `Key ${this.config.secretKey.substring(0, 20)}...`);

    try {
      const initiateUrl = this.config.baseUrl.replace(/\/$/, "") + "/epayment/initiate/";
      const response = await axios.post(initiateUrl, payload, {
        headers: {
          Authorization: `Key ${this.config.secretKey}`,
          "Content-Type": "application/json",
        },
      });
      console.log("✅ Khalti Success Response:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ Khalti Initiation Error:", error.response?.data || error.message);
      console.error("❌ Khalti Error Status:", error.response?.status);
      console.error("❌ Khalti Error Headers:", error.response?.headers);
      
      // Handle specific error cases
      if (error.response) {
        const status = error.response.status;
        const errorData = error.response.data;
        
        if (status === 401) {
          throw new AppError(
            401,
            `Khalti authentication failed. Please check your KHALTI_SECRET_KEY. ${errorData?.detail || errorData?.message || ""}`
          );
        } else if (status === 400) {
          throw new AppError(
            400,
            `Khalti payment initiation failed: ${errorData?.detail || errorData?.message || "Invalid request"}`
          );
        } else if (status >= 500) {
          throw new AppError(
            502,
            `Khalti service error: ${errorData?.detail || errorData?.message || "Payment gateway unavailable"}`
          );
        } else {
          throw new AppError(
            status,
            `Khalti payment error: ${errorData?.detail || errorData?.message || error.message}`
          );
        }
      }
      
      // Network or other errors
      throw new AppError(
        502,
        `Failed to connect to Khalti payment gateway: ${error.message}`
      );
    }
  }

  async verifyPayment(pidx: string) {
    try {
      const lookupUrl = this.config.baseUrl.replace(/\/$/, "") + "/epayment/lookup/";
      const response = await axios.post(
        lookupUrl,
        { pidx },
        {
          headers: {
            Authorization: `Key ${this.config.secretKey}`,
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.error("Khalti Verification Error:", error.response?.data || error.message);
      
      if (error.response) {
        const status = error.response.status;
        const errorData = error.response.data;
        
        if (status === 401) {
          throw new AppError(
            401,
            `Khalti authentication failed during verification. Please check your KHALTI_SECRET_KEY.`
          );
        }
        
        throw new AppError(
          status,
          `Khalti verification error: ${errorData?.detail || errorData?.message || error.message}`
        );
      }
      
      throw new AppError(
        502,
        `Failed to verify Khalti payment: ${error.message}`
      );
    }
  }
}

const isDev = process.env.NODE_ENV !== "production";
const serverBaseUrl = isDev ? "http://localhost:5000" : (process.env.SERVER_URL_PROD || "https://api.lilybloom.com");

// Khalti configuration (per Khalti docs):
// - Sandbox: https://a.khalti.com/api/v2 — get test secret key from Khalti test merchant dashboard
// - Live:    https://khalti.com/api/v2 — use live secret key
// Set KHALTI_SECRET_KEY or KHALTI_TEST_SECRET_KEY (for sandbox) in .env — no default key works.
const khaltiSecretKey =
  process.env.KHALTI_SECRET_KEY ||
  process.env.KHALTI_TEST_SECRET_KEY ||
  "";
const khaltiBaseUrl =
  process.env.KHALTI_BASE_URL || "https://a.khalti.com/api/v2";

if (!khaltiSecretKey) {
  console.warn("⚠️  KHALTI_SECRET_KEY (or KHALTI_TEST_SECRET_KEY) is not set. Khalti will return 401 Invalid token.");
  console.warn("⚠️  Get your key from: Khalti test admin panel (sandbox) or merchant dashboard (live).");
}

const khalti = new Khalti({
  secretKey: khaltiSecretKey,
  baseUrl: khaltiBaseUrl,
  returnUrl: `${serverBaseUrl}/webhook/khalti`,
  websiteUrl: process.env.CLIENT_URL_DEV || "http://localhost:3000",
});

export default khalti;
