import crypto from "crypto";

export interface EsewaConfig {
  merchantCode: string;
  secretKey: string;
  successUrl: string;
  failureUrl: string;
  baseUrl: string;
}

export class Esewa {
  public config: EsewaConfig;

  constructor(config: EsewaConfig) {
    this.config = config;
  }

  generateSignature(message: string): string {
    const hmac = crypto.createHmac("sha256", this.config.secretKey);
    hmac.update(message);
    return hmac.digest("base64");
  }

  preparePaymentRequest(amount: number, productId: string, transactionId: string) {
    const message = `total_amount=${amount},transaction_uuid=${transactionId},product_code=${this.config.merchantCode}`;
    const signature = this.generateSignature(message);

    return {
      amount: amount,
      tax_amount: 0,
      total_amount: amount,
      transaction_uuid: transactionId,
      product_code: this.config.merchantCode,
      product_service_charge: 0,
      product_delivery_charge: 0,
      success_url: this.config.successUrl,
      failure_url: this.config.failureUrl,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      signature: signature,
    };
  }
}

const isDev = process.env.NODE_ENV !== "production";
const serverBaseUrl = isDev ? "http://localhost:5000" : (process.env.SERVER_URL_PROD || "https://api.lilybloom.com");

const esewa = new Esewa({
  merchantCode: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST",
  secretKey: process.env.ESEWA_SECRET_KEY || "8g7h3ks9819",
  successUrl: `${serverBaseUrl}/webhook/esewa`,
  failureUrl: `${process.env.CLIENT_URL_DEV}/payment-failure?gateway=esewa`,
  baseUrl: process.env.ESEWA_BASE_URL || "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
});

export default esewa;
