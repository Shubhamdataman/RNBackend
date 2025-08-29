const Payment = require("../models/Payment");
const razorpay = require("../config/razorpay");
require("dotenv").config();
const crypto = require("crypto");
exports.createRazorOrder = async (req, res) => {
  try {
    const { amount, name, email } = req.body;

    const options = {
      amount: amount * 100, // paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    const newPayment = new Payment({
      orderId: order.id,
      amount,
      currency: "INR",
      status: "created",
      user: { name, email },
    });

    await newPayment.save();

    res.status(200).json({
      success: true,
      orderId: order.id,
      amount,
      currency: "INR",
    });
  } catch (err) {
    console.error("Order error:", err);
    res.status(500).json({ error: "Failed to create order" });
  }
};

exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      await Payment.findOneAndUpdate(
        { orderId: razorpay_order_id },
        {
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
          status: "paid",
        }
      );

      return res
        .status(200)
        .json({ success: true, message: "Payment verified" });
    } else {
      return res
        .status(400)
        .json({ success: false, message: "Invalid signature" });
    }
  } catch (err) {
    console.error("Verify error:", err);
    res.status(500).json({ error: "Payment verification failed" });
  }
};
