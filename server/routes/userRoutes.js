const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/authMiddleware");
const roles = require("../config/roles");
const { getUsers, deleteUser } = require("../controllers/userController");

router.get("/all", protect, getUsers);
router.delete("/:id", protect, authorize([roles.SYSTEM_ADMIN]), deleteUser);
module.exports = router;
