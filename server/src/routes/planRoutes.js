const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  generatePlans,
  voteForPlan,
  getPlanResults,
  lockWinningPlan
} = require("../controllers/planController");

router.post("/:outingId/generate", protect, generatePlans);
router.post("/:planId/vote", protect, voteForPlan);
router.get("/:outingId/results", protect, getPlanResults);
router.put("/:outingId/lock/:planId", protect, lockWinningPlan);

module.exports = router;