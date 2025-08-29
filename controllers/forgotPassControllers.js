// const crypto = require("crypto");
// const User = require("../models/user");
// const nodemailer = require("nodemailer");
// const bcrypt = require("bcrypt");
// require("dotenv").config();
// exports.forgotPassword = async (req, res) => {
//   const { email } = req.body;

//   try {
//     const user = await User.findOne({ email });
//     if (!user) return res.status(404).json({ message: "User not found" });

//     const resetToken = crypto.randomBytes(32).toString("hex");
//     const expireTime = Date.now() + 15 * 60 * 1000; // 15 minutes

//     user.resetToken = resetToken;
//     user.resetTokenExpire = expireTime;
//     await user.save();

//     const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

//     // Send Email (use nodemailer or Mailtrap in dev)
//     const transporter = nodemailer.createTransport({
//       host: "smtp.gmail.com",
//       port: 587, // 🔁 Change from 465 to 587
//       secure: false, // 🔁 Set to false for port 587
//       auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS, // App password
//       },
//     });

//     await transporter.sendMail({
//       from: "shubhamdataman66@gmail.com",
//       to: email,
//       subject: "Reset Your Password",
//       html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>`,
//     });

//     res.status(200).json({ message: "Reset link sent to email" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// exports.resetPassword = async (req, res) => {
//   const { token, newPassword } = req.body;

//   try {
//     const user = await User.findOne({
//       resetToken: token,
//       resetTokenExpire: { $gt: Date.now() },
//     });

//     if (!user)
//       return res.status(400).json({ message: "Token invalid or expired" });

//     const hashedPassword = await bcrypt.hash(newPassword, 10);
//     user.password = hashedPassword;
//     user.resetToken = undefined;
//     user.resetTokenExpire = undefined;

//     await user.save();

//     // ✅ Send password reset success email
//     const transporter = nodemailer.createTransport({
//       host: "smtp.gmail.com",
//       port: 587,
//       secure: false,
//       auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS,
//       },
//     });

//     await transporter.sendMail({
//       from: `"Dataman Support" <${process.env.EMAIL_USER}>`,
//       to: user.email,
//       subject: "Your Password Has Been Changed",
//       html: `
//         <p>Hello <b>${user.name || user.email}</b>,</p>
//         <p>This is to confirm that your password has been changed successfully.</p>
//         <p>If you did not perform this action, please <a href="mailto:support@yourdomain.com">contact support</a> immediately.</p>
//         <br>
//         <p>Thanks,<br/>Dataman Team</p>
//       `,
//     });

//     res.status(200).json({ message: "Password reset successful" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
const crypto = require("crypto");
const User = require("../models/user");
const bcrypt = require("bcrypt");
const sendEmail = require("../utils/sendEmail"); // ✅ Import reusable utility
require("dotenv").config();

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const resetToken = crypto.randomBytes(32).toString("hex");
    const expireTime = Date.now() + 15 * 60 * 1000; // 15 minutes

    user.resetToken = resetToken;
    user.resetTokenExpire = expireTime;
    await user.save();

    const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

    await sendEmail({
      to: email,
      subject: "Reset Your Password",
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>
             <p>This link will expire in 15 minutes.</p>`,
    });

    res.status(200).json({ message: "Reset link sent to email" });
  } catch (err) {
    console.error("Forgot Password Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpire: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Token invalid or expired" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpire = undefined;
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Your Password Has Been Changed",
      html: `
        <p>Hello <b>${user.name || user.email}</b>,</p>
        <p>Your password has been changed successfully.</p>
        <p>If you did not perform this action, please contact support immediately.</p>
        <br/>
        <p>Thanks,<br/>Dataman Team</p>
      `,
    });

    res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Reset Password Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
