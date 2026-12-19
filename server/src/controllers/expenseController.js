
const mongoose = require("mongoose");
const Outing = require("../models/Outing");
const Expense = require("../models/Expense");

// Check whether a user belongs to an outing
const checkMembership = (outing, userId) => {
  return outing.members.some(
    (member) => member.user.equals(userId)
  );
};

// ADD A NEW EXPENSE
const createExpense = async (req, res) => {
  try {
    const { outingId, description, amount, splitAmong } = req.body;

    // 1. Validate required fields
    if (!outingId || !description || amount === undefined || !splitAmong) {
      return res.status(400).json({
        success: false,
        message: "Please provide outingId, description, amount and splitAmong."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(outingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outing ID."
      });
    }

    // 2. Validate amount in rupees
    const amountInPaise = Math.round(Number(amount) * 100);

    if (
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !Number.isSafeInteger(amountInPaise) ||
      Math.abs(Number(amount) * 100 - amountInPaise) > 0.000001
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid positive amount with up to 2 decimal places."
      });
    }

    // 3. Validate splitAmong
    if (
      !Array.isArray(splitAmong) ||
      splitAmong.length === 0 ||
      !splitAmong.every((id) => mongoose.Types.ObjectId.isValid(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid users for splitting the expense."
      });
    }

    // 4. Find outing
    const outing = await Outing.findById(outingId);

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 5. Verify membership
    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    // 6. Expenses can only be added after the plan is locked
    if (outing.status === "open") {
      return res.status(400).json({
        success: false,
        message: "Lock an outing plan before adding expenses."
      });
    }

    // 7. Remove duplicate user IDs
    const uniqueMembers = [...new Set(splitAmong.map(String))];

    // 8. Ensure every selected user belongs to this outing
    const outingMemberIds = outing.members.map(
      (member) => member.user.toString()
    );

    const invalidMembers = uniqueMembers.some(
      (id) => !outingMemberIds.includes(id)
    );

    if (invalidMembers) {
      return res.status(400).json({
        success: false,
        message: "All users in the expense split must belong to this outing."
      });
    }

    // 9. Create expense
    const expense = await Expense.create({
      outing: outingId,
      paidBy: req.user._id,
      description: description.trim(),
      amountPaise: amountInPaise,
      splitAmong: uniqueMembers
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate("paidBy", "name email")
      .populate("splitAmong", "name");

    return res.status(201).json({
      success: true,
      message: "Expense added successfully.",
      expense: populatedExpense
    });

  } catch (error) {
    console.error("Create expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add expense."
    });
  }
};


// GET ALL EXPENSES FOR AN OUTING
const getOutingExpenses = async (req, res) => {
  try {
    const { outingId } = req.params;

    // 1. Validate outing ID
    if (!mongoose.Types.ObjectId.isValid(outingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outing ID."
      });
    }

    // 2. Find outing
    const outing = await Outing.findById(outingId);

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

    // 4. Fetch expenses
    const expenses = await Expense.find({
      outing: outingId
    })
      .populate("paidBy", "name")
      .populate("splitAmong", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: expenses.length,
      expenses
    });

  } catch (error) {
    console.error("Get expenses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch expenses."
    });
  }
};


module.exports = {
  createExpense,
  getOutingExpenses
};
