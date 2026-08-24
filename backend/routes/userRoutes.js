const express = require("express");
const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// GET /api/users  (admin only)
router.get("/", authorize("admin"), async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

// PATCH /api/users/:id/role  (admin only)
router.patch("/:id/role", authorize("admin"), async (req, res) => {
  const { role } = req.body;
  if (!["admin", "manager", "viewer"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ message: "You cannot change your own role" });
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });

  await ActivityLog.create({
    user: req.user._id,
    action: "USER_ROLE_CHANGED",
    details: `${user.email} -> ${role}`,
  });

  res.json(user);
});

// PATCH /api/users/:id/status (admin only) - activate/deactivate account
router.patch("/:id/status", authorize("admin"), async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });

  await ActivityLog.create({
    user: req.user._id,
    action: "USER_STATUS_CHANGED",
    details: `${user.email} -> ${isActive ? "active" : "deactivated"}`,
  });

  res.json(user);
});

module.exports = router;
