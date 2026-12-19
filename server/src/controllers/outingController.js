
const Outing = require("../models/Outing");

// CREATE A NEW OUTING
const createOuting = async (req, res) => {
  try {
    const { title, description, city, date } = req.body || {};

    // Validate input
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof city !== "string" ||
      !city.trim() ||
      !date ||
      Number.isNaN(Date.parse(date))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid title, city and date."
      });
    }

    // Create outing
    const newOuting = new Outing({
      title: title.trim(),
      description:
        typeof description === "string" ? description.trim() : "",
      city: city.trim(),
      date: new Date(date),
      creator: req.user._id,
      members: [
        {
          user: req.user._id,
          joinedAt: new Date()
        }
      ]
    });

    await newOuting.save();

    // Populate creator and group member details
    const createdOuting = await Outing.findById(newOuting._id)
      .populate("creator", "name email")
      .populate("members.user", "name email")
      .select("-lockedPlan");

    return res.status(201).json({
      success: true,
      message: "Outing created successfully!",
      outing: createdOuting
    });

  } catch (error) {
    console.error("Create outing error:", error);

    return res.status(500).json({
      success: false,
      message: "Error creating outing."
    });
  }
};


// GET ALL OUTINGS OF LOGGED-IN USER
const getMyOutings = async (req, res) => {
  try {
    const myOutings = await Outing.find({
      "members.user": req.user._id
    })
      .populate("creator", "name email")
      .populate("members.user", "name email")
      .select("-lockedPlan");

    return res.status(200).json({
      success: true,
      outings: myOutings
    });

  } catch (error) {
    console.error("Get outings error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching outings."
    });
  }
};


// JOIN AN OUTING USING INVITE CODE
const joinOuting = async (req, res) => {
  try {
    const { inviteCode } = req.body || {};

    // Validate invite code
    if (
      typeof inviteCode !== "string" ||
      !inviteCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid invite code."
      });
    }

    const outing = await Outing.findOne({
      inviteCode: inviteCode.trim().toUpperCase()
    });

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found with this invite code."
      });
    }

    // Do not allow joining locked or completed outings
    if (outing.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "This outing is no longer accepting members."
      });
    }

    // Prevent duplicate membership
    const isAlreadyMember = outing.members.some(
      (member) => member.user.equals(req.user._id)
    );

    if (isAlreadyMember) {
      return res.status(409).json({
        success: false,
        message: "You are already a member of this outing."
      });
    }

    outing.members.push({
      user: req.user._id,
      joinedAt: new Date()
    });

    await outing.save();

    return res.status(200).json({
      success: true,
      message: "Successfully joined the outing!"
    });

  } catch (error) {
    console.error("Join outing error:", error);

    return res.status(500).json({
      success: false,
      message: "Error joining outing."
    });
  }
};


module.exports = {
  createOuting,
  getMyOutings,
  joinOuting
};
