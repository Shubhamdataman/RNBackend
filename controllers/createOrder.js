const razorpay = require("../config/razorpay");
require("dotenv").config();
exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    console.log(amount);
    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Math.floor(Math.random() * 10000)}`,
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};
