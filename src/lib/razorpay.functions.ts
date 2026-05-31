import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inputSchema = z.object({
  amount: z.number().int().positive().max(10_000_00), // in paise, ≤ ₹10,00,000
  receipt: z.string().min(1).max(64),
});

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => inputSchema.parse(d))
  .handler(async ({ data }) => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return { ok: false as const, error: "Razorpay not configured" };
    }
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({ amount: data.amount, currency: "INR", receipt: data.receipt }),
    });
    if (!res.ok) {
      const t = await res.text();
      console.error("Razorpay order error:", res.status, t);
      return { ok: false as const, error: "Could not create payment order" };
    }
    const order = (await res.json()) as { id: string; amount: number; currency: string };
    return { ok: true as const, orderId: order.id, amount: order.amount, currency: order.currency, keyId };
  });

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => verifySchema.parse(d))
  .handler(async ({ data }) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) return { ok: false as const, error: "Razorpay not configured" };
    const { createHmac } = await import("crypto");
    const expected = createHmac("sha256", keySecret)
      .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
      .digest("hex");
    if (expected !== data.razorpay_signature) {
      return { ok: false as const, error: "Invalid payment signature" };
    }
    return { ok: true as const };
  });
