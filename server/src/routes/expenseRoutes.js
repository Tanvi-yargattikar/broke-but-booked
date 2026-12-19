
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createExpense,
  getOutingExpenses
} = require("../controllers/expenseController");

// Add an expense
router.post("/", protect, createExpense);

// Get all expenses for an outing
router.get("/:outingId", protect, getOutingExpenses);

module.exports = router;
