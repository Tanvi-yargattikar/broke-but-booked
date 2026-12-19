const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createBudget,
  updateBudget,
  getMyBudget,
  getGroupAffordability
} = require("../controllers/budgetController");

router.post("/", protect, createBudget);
router.get("/:outingId", protect, getMyBudget);
router.put("/:outingId", protect, updateBudget);

router.get(
  "/:outingId/group-affordability",
  protect,
  getGroupAffordability
);

module.exports = router;