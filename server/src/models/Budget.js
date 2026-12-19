const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    // Which user this budget belongs to
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Which outing this budget is for
    outing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Outing",
      required: true,
    },

    // Maximum spending limit in Indian Rupees (INR)
    // "Positive" means the value must be greater than 0
    maxBudget: {
      type: Number,
      required: true,
      validate: {
        validator: (value) => Number.isFinite(value) && value > 0,
        message: "maxBudget must be a positive number",
      },
    },

    // Optional: how the user is feeling about the outing
    mood: {
      type: String,
      trim: true,
      default: "",
    },

    // Optional: preferred way to travel (e.g., "train", "bus", "car")
    transportPreference: {
      type: String,
      trim: true,
      default: "",
    },

    // Optional: list of activities the user is interested in
    activityInterests: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// A user can submit only ONE budget per outing.
// This compound unique index on (user, outing) enforces that rule in the database.
budgetSchema.index({ user: 1, outing: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);
