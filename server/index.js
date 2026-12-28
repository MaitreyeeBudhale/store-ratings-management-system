const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const ratingsRoutes = require("./routes/ratingsRoutes");
const adminRoutes = require("./routes/adminRoutes");
const ownerRoutes = require("./routes/ownerRoutes");
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

const startServer = async () => {
  try {
    await pool.query("SELECT NOW()");    
    console.log("Database connection successful!");
    app.listen(process.env.PORT,"0.0.0.0", () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Backend is running"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/ratings", ratingsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/owner", ownerRoutes);
