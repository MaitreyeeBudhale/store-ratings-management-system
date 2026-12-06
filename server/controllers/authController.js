const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const generateToken = require("../utils/generateToken");
const crypto = require("crypto");
const transporter = require("../config/mailer");
const {
  getUserByEmail,
  getUserWithPasswordById,
  createUser,
  updateUserPassword,
  getAllUsers,
} = require("../repositories/userRepository");

exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, address } = req.body;

    if (!name || !email || !password || !address) {
      return res.status(400).json({
        status: "failure",
        message: "name, email, password, and address are required",
      });
    }

    const userExist = await getUserByEmail({ email });

    if (userExist) {
      return res.status(400).json({
        status: "failure",
        message: "user already exist",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      address,
    });

    res.status(201).json({
      status: "success",
      message: "user created successfully",
      user,
      token: generateToken(user.id),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required",
      });
    }
    const users = await getAllUsers();

    const user = await getUserByEmail({ email });

    if (!user) {
      return res.status(400).json({
        message: "username or password do not match",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(400).json({
        message: "username or password do not match",
      });
    }

    res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      token: generateToken(user.id),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const currentPassword = req.body.currentPassword ?? req.body.oldPassword;
    const newPassword = req.body.newPassword ?? req.body.password;

    if (!newPassword) {
      return res.status(400).json({
        status: "failure",
        message: "newPassword is required",
      });
    }

    const user = await getUserWithPasswordById(req.user.id);
    if (!user) {
      return res.status(404).json({
        status: "failure",
        message: "user not found",
      });
    }

    if (currentPassword !== undefined) {
      const passwordMatch = await bcrypt.compare(
        currentPassword,
        user.password,
      );
      if (!passwordMatch) {
        return res.status(400).json({
          status: "failure",
          message: "current password is incorrect",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(req.user.id, hashedPassword);

    res.status(200).json({
      status: "success",
      message: "password updated successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.logoutUser = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(400).json({
        message: "No token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const expiry = new Date(decoded.exp * 1000);

    await pool.query(
      `INSERT INTO blacklisted_tokens (token, expires_at)
       VALUES ($1, $2)
       ON CONFLICT (token) DO NOTHING`,
      [token, expiry],
    );

    res.status(200).json({
      message: "logged out successfully",
    });
  } catch (err) {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await getUserByEmail(email);

    // Return the same response whether the account exists or not.
    if (!user) {
      return res.status(200).json({
        message: "If the account exists, a reset link has been sent.",
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing it
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires after 15 minutes
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      `UPDATE users
       SET reset_token = $1,
           reset_token_expiry = $2
       WHERE id = $3`,
      [hashedToken, expiry, user.id],
    );

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Request",
      html: `
        <h2>Password Reset</h2>
        <p>Click the link below to reset your password.</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, ignore this email.</p>
      `,
    });

    res.status(200).json({
      message: "If the account exists, a reset link has been sent.",
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong",
    });
  }
};
