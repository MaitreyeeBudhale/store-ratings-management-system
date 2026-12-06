const express = require("express");
const router = express.Router();
const { getStores, getStoreById } = require("../controllers/storeController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/", protect, getStores);
router.get("/:id", protect, getStoreById);

module.exports = router;
