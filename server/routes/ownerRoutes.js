const express = require("express");
const router = express.Router();
const { getOwnerDashboard } = require("../controllers/ownerController");
const { protect, authorize } = require("../middlewares/authMiddleware");
const roles = require("../config/roles");

router.get(
  "/dashboard",
  protect,
  authorize([roles.STORE_OWNER]),
  getOwnerDashboard,
);

module.exports = router;
