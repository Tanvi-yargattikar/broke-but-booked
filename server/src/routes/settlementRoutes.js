
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getSettlement
} = require("../controllers/settlementController");

// Calculate who owes whom
router.get("/:outingId", protect, getSettlement);

module.exports = router;
