
const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    outing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Outing",
      required: true
    },

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    estimatedCost: {
      type: Number,
      required: true,
      min: 1
    },

    activities: {
      type: [String],
      default: []
    },

    foodSuggestions: {
      type: [String],
      default: []
    },

    transportSuggestion: {
      type: String,
      default: ""
    },

    reason: {
      type: String,
      default: ""
    },

    votes: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true
        },
        votedAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Plan", planSchema);
