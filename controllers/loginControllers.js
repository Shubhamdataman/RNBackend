const userSma = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;
exports.loginCon = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter both email and password",
      });
    }
    const isUser = await userSma.findOne({ email });
    if (!isUser) {
      return res.status(400).json({
        success: false,
        message: "User Not Found",
      });
    }
    const isValidPassword = await bcrypt.compare(password, isUser.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    const token = jwt.sign(
      { id: isUser._id, email: isUser.email },
      JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );
    return res.status(200).json({
      success: true,
      message: "Login Succesfull",
      token,
      isUser,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
