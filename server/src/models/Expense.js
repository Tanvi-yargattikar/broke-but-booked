
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    // Outing to which this expense belongs
    outing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Outing",
      required: true
    },

    // User who paid for the expense
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Expense description
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    // Amount stored in paise (₹1 = 100 paise)
    amountPaise: {
      type: Number,
      required: true,
      validate: {
        validator: (value) =>
          Number.isSafeInteger(value) && value > 0,
        message: "Expense amount must be a positive integer in paise."
      }
    },

    // Users who share this expense equally
    splitAmong: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
      }
    ]
  },
  {
    timestamps: true
  }
);

// Faster expense retrieval for a particular outing
expenseSchema.index({ outing: 1, createdAt: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
