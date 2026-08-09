/**
 * PaymentService abstraction.
 *
 * SplitWave never fabricates a claim that real money moved unless a real
 * payment gateway is configured. By default (no RAZORPAY_KEY_ID set) the
 * app uses MockPaymentService, which simulates a payment-processing flow
 * on the frontend and simply records the settlement. This keeps the data
 * model and API identical whether payments are mocked or real, so wiring
 * up Razorpay later is a drop-in swap of this file only.
 */

class MockPaymentService {
  /**
   * "Creates" a payment intent. For the mock flow there's nothing to create
   * server-side other than a reference id — the actual "processing"
   * animation happens client-side.
   */
  async createIntent({ amount, currency }) {
    return {
      provider: "mock",
      reference: `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      amount,
      currency,
      status: "requires_confirmation",
    };
  }

  /** Confirms/marks a mock payment as completed. Always succeeds. */
  async confirm({ reference }) {
    return { status: "completed", reference };
  }
}

class RazorpayPaymentService {
  constructor() {
    // Lazily require so the dependency is optional if unused.
    // eslint-disable-next-line global-require
    this.Razorpay = require("razorpay");
    this.client = new this.Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }

  async createIntent({ amount, currency }) {
    const order = await this.client.orders.create({
      amount, // minor units, matches Razorpay's expectation
      currency,
      payment_capture: 1,
    });
    return {
      provider: "razorpay",
      reference: order.id,
      amount,
      currency,
      status: "requires_confirmation",
    };
  }

  async verifySignature({ orderId, paymentId, signature }) {
    const crypto = require("crypto");
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    if (expected !== signature) {
      throw new Error("Invalid payment signature");
    }
    return { status: "completed", reference: paymentId };
  }
}

function getPaymentService() {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return new RazorpayPaymentService();
  }
  return new MockPaymentService();
}

module.exports = { getPaymentService, MockPaymentService, RazorpayPaymentService };
