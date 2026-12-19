
const Budget = require("../models/Budget");
const Outing = require("../models/Outing");

// Helper: Check whether user belongs to outing
const checkMembership = (outing, userId) => {
  return outing.members.some(
    (member) => member.user.equals(userId)
  );
};

// CREATE BUDGET
const createBudget = async (req, res) => {
  try {
    const {
      outingId,
      maxBudget,
      mood,
      transportPreference,
      activityInterests
    } = req.body || {};

    if (
      typeof outingId !== "string" ||
      !outingId.trim() ||
      typeof maxBudget !== "number" ||
      !Number.isFinite(maxBudget) ||
      maxBudget <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid outingId and positive maxBudget."
      });
    }

    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    if (outing.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "Budget submission is closed for this outing."
      });
    }

    const existingBudget = await Budget.findOne({
      user: req.user._id,
      outing: outingId
    });

    if (existingBudget) {
      return res.status(409).json({
        success: false,
        message: "Budget already exists. Please update it."
      });
    }

    if (
      activityInterests !== undefined &&
      (!Array.isArray(activityInterests) ||
        !activityInterests.every(item => typeof item === "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Activity interests must be an array of strings."
      });
    }

    const budget = await Budget.create({
      user: req.user._id,
      outing: outingId,
      maxBudget,
      mood: typeof mood === "string" ? mood.trim() : "",
      transportPreference:
        typeof transportPreference === "string"
          ? transportPreference.trim()
          : "",
      activityInterests: activityInterests || []
    });

    return res.status(201).json({
      success: true,
      message: "Budget submitted successfully.",
      budget: {
        id: budget._id,
        maxBudget: budget.maxBudget,
        mood: budget.mood,
        transportPreference: budget.transportPreference,
        activityInterests: budget.activityInterests
      }
    });

  } catch (error) {
    console.error("Create budget error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a budget for this outing."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error creating budget."
    });
  }
};


// UPDATE OWN BUDGET
const updateBudget = async (req, res) => {
  try {
    const { outingId } = req.params;
    const {
      maxBudget,
      mood,
      transportPreference,
      activityInterests
    } = req.body || {};

    if (
      maxBudget !== undefined &&
      (typeof maxBudget !== "number" ||
        !Number.isFinite(maxBudget) ||
        maxBudget <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "maxBudget must be a positive finite number."
      });
    }

    if (
      activityInterests !== undefined &&
      (!Array.isArray(activityInterests) ||
        !activityInterests.every(item => typeof item === "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Activity interests must be an array of strings."
      });
    }

    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    if (outing.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "Budget updates are closed for this outing."
      });
    }

    const budget = await Budget.findOne({
      user: req.user._id,
      outing: outingId
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Your budget was not found."
      });
    }

    if (maxBudget !== undefined) budget.maxBudget = maxBudget;
    if (mood !== undefined) budget.mood = mood;
    if (transportPreference !== undefined) {
      budget.transportPreference = transportPreference;
    }
    if (activityInterests !== undefined) {
      budget.activityInterests = activityInterests;
    }

    await budget.save();

    return res.status(200).json({
      success: true,
      message: "Budget updated successfully.",
      budget: {
        id: budget._id,
        maxBudget: budget.maxBudget,
        mood: budget.mood,
        transportPreference: budget.transportPreference,
        activityInterests: budget.activityInterests
      }
    });

  } catch (error) {
    console.error("Update budget error:", error);

    return res.status(500).json({
      success: false,
      message: "Error updating budget."
    });
  }
};


// GET MY OWN BUDGET
const getMyBudget = async (req, res) => {
  try {
    const { outingId } = req.params;

    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    const budget = await Budget.findOne({
      user: req.user._id,
      outing: outingId
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "No budget submitted yet."
      });
    }

    return res.status(200).json({
      success: true,
      budget: {
        id: budget._id,
        maxBudget: budget.maxBudget,
        mood: budget.mood,
        transportPreference: budget.transportPreference,
        activityInterests: budget.activityInterests
      }
    });

  } catch (error) {
    console.error("Get budget error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching budget."
    });
  }
};

// GET GROUP AFFORDABILITY
const getGroupAffordability = async (req, res) => {
  try {
    const { outingId } = req.params;

    // 1. Find the outing
    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 2. Check whether logged-in user belongs to outing
    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    // 3. Fetch only budget amounts
    const budgets = await Budget.find({
      outing: outingId
    }).select("maxBudget -_id");

    // 4. Handle no submitted budgets
    if (budgets.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No budgets submitted yet.",
        groupAffordability: null,
        submittedCount: 0
      });
    }

    // 5. Calculate the minimum budget
    const minimumBudget = Math.min(
      ...budgets.map(budget => budget.maxBudget)
    );

    // 6. Return only group affordability
    return res.status(200).json({
      success: true,
      groupAffordability: minimumBudget,
      submittedCount: budgets.length
    });

  } catch (error) {
    console.error("Group affordability error:", error);

    return res.status(500).json({
      success: false,
      message: "Error calculating group affordability."
    });
  }
};

module.exports = {
  createBudget,
  updateBudget,
  getMyBudget,
  getGroupAffordability
};
