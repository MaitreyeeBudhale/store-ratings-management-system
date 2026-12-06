const express = require("express");
const router = express.Router();
const {
  submitRating,
  updateRating,
} = require("../controllers/ratingsController");
const { protect, authorize } = require("../middlewares/authMiddleware");
const roles = require("../config/roles");

router.post("/", protect, authorize([roles.NORMAL_USER]), submitRating);
router.patch("/:id", protect, authorize([roles.NORMAL_USER]), updateRating);

module.exports = router;
