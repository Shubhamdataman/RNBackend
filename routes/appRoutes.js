const express = require("express");
const {
  signupContr,
  registerUser,
  loginUser,
} = require("../controllers/signupController");
const { loginCon } = require("../controllers/loginControllers");
const { authenticateToken } = require("../middleware/authMiddleware");
const { changePassword } = require("../controllers/changePassword");
const {
  forgotPassword,
  resetPassword,
} = require("../controllers/forgotPassControllers");
const { createOrder } = require("../controllers/createOrder");
const { verifyOrder } = require("../controllers/verifyController");
const { createQrCode, verifypayment } = require("../controllers/qrControllers");
const {
  createRazorOrder,
  verifyRazorpayPayment,
} = require("../controllers/razorPayOrder");
const router = express.Router();

/**
 * @swagger
 * /api/v1/register:
 *   post:
 *     summary: Register a new user account
 *     description: Creates a new user with a unique email, name, and password.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: johndoe@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: SecurePass123!
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Registration successful
 *       400:
 *         description: Bad Request – missing fields or user already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Email already exists
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Something went wrong
 */
router.post("/register", signupContr);

/**
 * @swagger
 * /api/v1/login:
 *   post:
 *     summary: Login existing user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                 isUser:
 *                   type: object
 *       400:
 *         description: Missing email or password / User not found
 *       401:
 *         description: Invalid email or password
 *       500:
 *         description: Internal server error
 */
router.post("/login", loginCon);

router.post("/login", loginCon);
router.post("/change-password", authenticateToken, changePassword);

router.post("/forgot-password", forgotPassword);
// router.post("/reset-password/:token", resetPassword);
router.post("/reset-password", resetPassword);

router.post("/create-order", createOrder);
router.post("/verifyPayment", verifypayment);
router.post("/create-qr", createQrCode);
//test
router.post("/register1", registerUser);
router.post("/login1", loginUser);

//new razorpay
router.post("/order-Create", createRazorOrder);
router.post("/verify-Payment", verifyRazorpayPayment);
module.exports = router;
