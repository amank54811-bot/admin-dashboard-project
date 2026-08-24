const express = require("express");
const Item = require("../models/Item");
const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");
const { protect } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

// GET /api/stats/overview - top-level KPI cards
router.get("/overview", async (req, res) => {
  const [totalRevenue, totalItems, totalUsers, activeItems] = await Promise.all([
    Item.aggregate([{ $group: { _id: null, sum: { $sum: "$revenue" } } }]),
    Item.countDocuments(),
    User.countDocuments(),
    Item.countDocuments({ status: "active" }),
  ]);

  res.json({
    totalRevenue: totalRevenue[0]?.sum || 0,
    totalItems,
    totalUsers,
    activeItems,
  });
});

// GET /api/stats/revenue-by-category - for pie/bar chart
router.get("/revenue-by-category", async (req, res) => {
  const data = await Item.aggregate([
    { $group: { _id: "$category", revenue: { $sum: "$revenue" }, units: { $sum: "$unitsSold" } } },
    { $project: { category: "$_id", revenue: 1, units: 1, _id: 0 } },
    { $sort: { revenue: -1 } },
  ]);
  res.json(data);
});

// GET /api/stats/revenue-trend - revenue grouped by month for line chart
router.get("/revenue-trend", async (req, res) => {
  const data = await Item.aggregate([
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        revenue: { $sum: "$revenue" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const formatted = data.map((d) => ({
    period: `${d._id.year}-${String(d._id.month).padStart(2, "0")}`,
    revenue: d.revenue,
  }));
  res.json(formatted);
});

// GET /api/stats/recent-activity
router.get("/recent-activity", async (req, res) => {
  const logs = await ActivityLog.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(15);
  res.json(logs);
});

module.exports = router;
