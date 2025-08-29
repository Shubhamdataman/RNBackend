const axios = require("axios");
require("dotenv").config();
const crypto = require("crypto");
const razorpayClient = require("../config/razorpay");
exports.createQrCode = async (req, res) => {
  try {
    const { amount } = req.body;
    const order = await razorpayClient.orders.create({
      amount: amount * 100, // paise
      currency: "INR",
      receipt: "donation_" + Date.now(),
      payment_capture: 1,
    });

    const qrRequest = {
      type: "upi_qr",
      name: "Shubham STORE",
      usage: "single_use",
      fixed_amount: true,
      payment_amount: amount * 100, // in paise
      description: "Resturent Payment",
      order_id: order.id,
    };

    const qrCode = await razorpayClient.qrCode.create(qrRequest);
    console.log("QRCode", qrCode);

    return res.json({
      qr_id: qrCode.id,
      image_url: qrCode.image_url,
      orderId: order.id,
    });
  } catch (error) {
    console.error("QR Error:", error.error || error);
    return res.status(500).json({ error: error.message });
  }
};

exports.verifypayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    // Fetch order details (optional, debug ke liye)
    const order = await razorpayClient.orders.fetch(orderId);
    console.log("Order Details:", order);

    // ✅ Fetch payments for this order
    const payments = await razorpayClient.orders.fetchPayments(orderId);
    console.log("Payments:", payments);

    if (!payments.items || payments.items.length === 0) {
      return res.status(404).json({ error: "No payment found for this order" });
    }

    // ✅ Latest payment (Razorpay returns array)
    const payment = payments.items[0];

    return res.json({
      success: true,
      data: {
        paymentId: payment.id,
        orderId: payment.order_id,
        status: payment.status,
        method: payment.method,
        amount: payment.amount,
        email: payment.email,
        contact: payment.contact,
        created_at: payment.created_at,
      },
    });
  } catch (error) {
    console.error("Verify Payment Error:", error.error || error);
    return res.status(500).json({ error: error.message });
  }
};
