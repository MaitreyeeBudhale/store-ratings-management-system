const express = require("express");
const router = express.Router();

const { getAdminDashboard } = require("../controllers/adminController");
const {
  createStore,
  getStores,
} = require("../controllers/storeController");
const { protect, authorize } = require("../middlewares/authMiddleware");
const roles = require("../config/roles");
const {
  createUser,
  getUsers,
  getUserById,
  deleteUser,
} = require("../controllers/userController");

router.get("/dashboard", protect, authorize([roles.SYSTEM_ADMIN]), getAdminDashboard);
router.post("/users", protect, authorize([roles.SYSTEM_ADMIN]), createUser);
router.post("/stores", protect, authorize([roles.SYSTEM_ADMIN]), createStore);
router.get("/users", protect, authorize([roles.SYSTEM_ADMIN]), getUsers);
router.get("/stores", protect, authorize([roles.SYSTEM_ADMIN]), getStores);
router.get("/users/:id", protect, authorize([roles.SYSTEM_ADMIN]), getUserById);
router.delete(
  "/users/:id",
  protect,
  authorize([roles.SYSTEM_ADMIN]),
  deleteUser,
);

module.exports = router;
