
const mongoose = require("mongoose");

const Outing = require("../models/Outing");
const Budget = require("../models/Budget");
const Plan = require("../models/Plan");

const { generateOutingPlans } = require("../services/geminiService");

// Check whether a user belongs to an outing
const checkMembership = (outing, userId) => {
  return outing.members.some((member) =>
    member.user.equals(userId)
  );
};

// Validate MongoDB ObjectId
const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};


// ==========================================
// GENERATE AI OUTING PLANS
// ==========================================

const generatePlans = async (req, res) => {
  try {
    const { outingId } = req.params;

    if (!isValidId(outingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outing ID."
      });
    }

    // 1. Find outing
    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 2. Verify membership
    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    // 3. Prevent generation after locking
    if (outing.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "Cannot generate plans. This outing is already locked or completed."
      });
    }

    // 4. Fetch submitted budgets
    const budgets = await Budget.find({
      outing: outingId
    }).select(
      "maxBudget mood transportPreference activityInterests"
    );

    if (budgets.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No budgets submitted yet."
      });
    }

    // 5. Calculate minimum group budget
    const groupBudget = Math.min(
      ...budgets.map((budget) => budget.maxBudget)
    );

    // 6. Collect group preferences
    const moods = [
      ...new Set(
        budgets.map((b) => b.mood).filter(Boolean)
      )
    ];

    const transportPreferences = [
      ...new Set(
        budgets.map((b) => b.transportPreference).filter(Boolean)
      )
    ];

    const interests = [
      ...new Set(
        budgets.flatMap((b) => b.activityInterests || [])
      )
    ];

    // 7. Prepare Gemini prompt
    const prompt = `
You are an expert budget-friendly travel and outing planner.

Generate exactly 3 different outing plans.

City: ${outing.city}
Outing Date: ${new Date(outing.date).toDateString()}
Maximum group budget per person: INR ${groupBudget}

Group moods: ${moods.join(", ") || "Any"}
Transport preferences: ${transportPreferences.join(", ") || "Any"}
Activity interests: ${interests.join(", ") || "Any"}

IMPORTANT RULES:
1. Every plan must stay within INR ${groupBudget} per person.
2. Include realistic estimated costs in INR.
3. Consider the group's interests and transport preferences.
4. Include activities, food and transportation.
5. Do not claim exact live prices or availability.
6. Make suggestions practical for the selected city.
7. Return valid JSON only. Do not include markdown fences.
8. Return exactly 3 different plans.

Use this exact JSON structure:

{
  "plans": [
    {
      "title": "Plan title",
      "description": "Short description",
      "estimatedCost": 800,
      "activities": ["Activity 1", "Activity 2"],
      "foodSuggestions": ["Food suggestion"],
      "transportSuggestion": "Transport details",
      "reason": "Why this plan suits the group"
    }
  ]
}
`;

    // 8. Generate plans using Gemini
    const aiResponse = await generateOutingPlans(prompt);

    if (
      typeof aiResponse !== "string" ||
      !aiResponse.trim()
    ) {
      throw new Error("Gemini returned an empty response.");
    }

    // 9. Parse Gemini JSON response
    const cleanedResponse = aiResponse
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsedResponse = JSON.parse(cleanedResponse);

    // 10. Validate response structure
    if (
      !parsedResponse ||
      !Array.isArray(parsedResponse.plans)
    ) {
      throw new Error("Gemini returned an invalid plans format.");
    }

    // 11. Keep only valid and affordable plans
    const affordablePlans = parsedResponse.plans.filter(
      (plan) =>
        plan &&
        typeof plan.title === "string" &&
        plan.title.trim().length > 0 &&
        typeof plan.description === "string" &&
        plan.description.trim().length > 0 &&
        typeof plan.estimatedCost === "number" &&
        Number.isFinite(plan.estimatedCost) &&
        plan.estimatedCost > 0 &&
        plan.estimatedCost <= groupBudget &&
        Array.isArray(plan.activities) &&
        Array.isArray(plan.foodSuggestions) &&
        typeof plan.transportSuggestion === "string" &&
        typeof plan.reason === "string"
    );

    // Require 3 valid affordable plans
    if (affordablePlans.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Unable to generate 3 valid plans within the group budget. Please try again."
      });
    }

    // Keep exactly 3 plans
    const selectedPlans = affordablePlans.slice(0, 3);

    // 12. Remove previous generated plans only after
    // successfully receiving and validating new plans
    await Plan.deleteMany({
      outing: outing._id
    });

    // 13. Save new plans in MongoDB
    const savedPlans = await Plan.insertMany(
      selectedPlans.map((plan) => ({
        outing: outing._id,
        generatedBy: req.user._id,
        title: plan.title.trim(),
        description: plan.description.trim(),
        estimatedCost: plan.estimatedCost,
        activities: plan.activities,
        foodSuggestions: plan.foodSuggestions,
        transportSuggestion: plan.transportSuggestion,
        reason: plan.reason
      }))
    );

    // 14. Return results
    return res.status(200).json({
      success: true,
      groupBudget,
      plans: savedPlans,
      message: "Affordable outing plans generated successfully."
    });

  } catch (error) {
    console.error("Generate plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate outing plans."
    });
  }
};


// ==========================================
// VOTE FOR A PLAN
// ==========================================

const voteForPlan = async (req, res) => {
  try {
    const { planId } = req.params;

    if (!isValidId(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID."
      });
    }

    // 1. Find selected plan
    const plan = await Plan.findById(planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found."
      });
    }

    // 2. Find outing
    const outing = await Outing.findById(plan.outing);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 3. Verify membership
    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    // 4. Prevent voting after locking
    if (outing.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "Voting is closed. This outing has already been locked."
      });
    }

    // 5. Check whether user already voted
    const alreadyVoted = plan.votes.some(
      (vote) => vote.user.equals(req.user._id)
    );

    if (alreadyVoted) {
      return res.status(409).json({
        success: false,
        message: "You have already voted for this plan."
      });
    }

    // 6. Save vote
    plan.votes.push({
      user: req.user._id
    });

    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Vote submitted successfully.",
      voteCount: plan.votes.length
    });

  } catch (error) {
    console.error("Vote for plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit vote."
    });
  }
};


// ==========================================
// GET PLAN RESULTS
// ==========================================

const getPlanResults = async (req, res) => {
  try {
    const { outingId } = req.params;

    if (!isValidId(outingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outing ID."
      });
    }

    // 1. Find outing and populate locked plan
    const outing = await Outing.findById(outingId)
      .populate("lockedPlan");

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 2. Verify membership
    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    // 3. Fetch plans for this outing
    const plans = await Plan.find({
      outing: outingId
    }).lean();

    // 4. Sort plans by vote count
    const results = plans
      .map((plan) => ({
        id: plan._id,
        title: plan.title,
        description: plan.description,
        estimatedCost: plan.estimatedCost,
        activities: plan.activities,
        foodSuggestions: plan.foodSuggestions,
        transportSuggestion: plan.transportSuggestion,
        reason: plan.reason,
        voteCount: plan.votes.length
      }))
      .sort((a, b) => b.voteCount - a.voteCount);

    return res.status(200).json({
      success: true,
      outingId,
      status: outing.status,
      lockedPlan: outing.lockedPlan,
      results
    });

  } catch (error) {
    console.error("Get plan results error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch plan results."
    });
  }
};


// ==========================================
// LOCK THE WINNING PLAN
// ==========================================

const lockWinningPlan = async (req, res) => {
  try {
    const { outingId, planId } = req.params;

    if (!isValidId(outingId) || !isValidId(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outing or plan ID."
      });
    }

    // 1. Find outing
    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 2. Only creator can lock the plan
    if (!outing.creator.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Only the outing creator can lock a plan."
      });
    }

    // 3. Check outing status
    if (outing.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "This outing is already locked or completed."
      });
    }

    // 4. Find plan belonging to this outing
    const plan = await Plan.findOne({
      _id: planId,
      outing: outingId
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found for this outing."
      });
    }

    // 5. Fetch all plans for this outing
    const plans = await Plan.find({
      outing: outingId
    });

    if (plans.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No plans are available to lock."
      });
    }

    // 6. Find highest vote count
    const highestVotes = Math.max(
      ...plans.map((p) => p.votes.length)
    );

    if (highestVotes === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one vote is required before locking a plan."
      });
    }

    // 7. Check for a tie
    const leadingPlans = plans.filter(
      (p) => p.votes.length === highestVotes
    );

    if (leadingPlans.length > 1) {
      return res.status(400).json({
        success: false,
        message: "There is a tie. Voting must continue before locking a plan."
      });
    }

    // 8. Only the unique vote leader can be locked
    if (!leadingPlans[0]._id.equals(plan._id)) {
      return res.status(400).json({
        success: false,
        message: "Only the most-voted plan can be locked."
      });
    }

    // 9. Lock winning plan
    outing.lockedPlan = plan._id;
    outing.status = "locked";

    await outing.save();

    return res.status(200).json({
      success: true,
      message: "Winning plan locked successfully!",
      lockedPlan: {
        id: plan._id,
        title: plan.title,
        estimatedCost: plan.estimatedCost
      }
    });

  } catch (error) {
    console.error("Lock winning plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to lock the winning plan."
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  generatePlans,
  voteForPlan,
  getPlanResults,
  lockWinningPlan
};
