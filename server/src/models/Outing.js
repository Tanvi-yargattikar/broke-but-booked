const mongoose = require("mongoose");
const { nanoid } = require("nanoid");

const outingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    city: {
      type: String,
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    inviteCode: {
      type: String,
      unique: true,
      default: () => nanoid(8).toUpperCase()
    },

    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },

        joinedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    status: {
      type: String,
      enum: ["open", "locked", "completed"],
      default: "open"
    },

    lockedPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Outing", outingSchema);