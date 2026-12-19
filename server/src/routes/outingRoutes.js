
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createOuting,
  getMyOutings,
  joinOuting
} = require("../controllers/outingController");

// Create a new outing
router.post("/", protect, createOuting);

// Get all outings of logged-in user
router.get("/", protect, getMyOutings);

// Join an outing using invite code
router.post("/join", protect, joinOuting);

module.exports = router;
