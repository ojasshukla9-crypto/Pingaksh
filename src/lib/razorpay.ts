import crypto from "node:crypto";
import Razorpay from "razorpay";
import { prisma } from "./prisma";

export async function getRazorpayCredentials(): Promise<{
  configured: boolean;
  keyId: string;
  keySecret: string;
  testMode: boolean;
}> {
  const config = await prisma.propertyConfig.findUnique({
    where: { id: "default" },
    select: {
      razorpayKeyId: true,
      razorpayKeySecret: true,
      razorpayTestMode: true,
    },
  });

  const keyId = process.env.RAZORPAY_KEY_ID || config?.razorpayKeyId || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || config?.razorpayKeySecret || "";
  const testMode = config?.razorpayTestMode ?? true;

  return {
    configured: Boolean(keyId && keySecret),
    keyId,
    keySecret,
    testMode,
  };
}

export async function createRazorpayOrder(params: {
  amountInINR: number;
  bookingRef: string;
  notes?: Record<string, string>;
}) {
  const creds = await getRazorpayCredentials();
  if (!creds.configured) {
    return {
      configured: false as const,
      error: "Razorpay credentials are not configured yet. Please complete your booking via WhatsApp or Direct Enquiry.",
    };
  }

  const client = new Razorpay({
    key_id: creds.keyId,
    key_secret: creds.keySecret,
  });

  const order = await client.orders.create({
    amount: Math.round(params.amountInINR * 100), // paise
    currency: "INR",
    receipt: params.bookingRef,
    notes: params.notes || {},
  });

  return {
    configured: true as const,
    keyId: creds.keyId,
    testMode: creds.testMode,
    order,
  };
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const expected = crypto
    .createHmac("sha256", params.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(params.signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
