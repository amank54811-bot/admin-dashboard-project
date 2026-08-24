const express = require("express");
const { body, validationResult } = require("express-validator");
const Item = require("../models/Item");
const ActivityLog = require("../models/ActivityLog");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect); // every route below requires a valid session

// GET /api/items  (any authenticated role can view)
router.get("/", async (req, res) => {
  const { category, status, search } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: "i" };

  const items = await Item.find(filter).sort({ createdAt: -1 });
  res.json(items);
});

// POST /api/items  (admin + manager only)
router.post(
  "/",
  authorize("admin", "manager"),
  [
    body("name").trim().notEmpty(),
    body("category").isIn(["hardware", "software", "service", "subscription"]),
    body("revenue").isFloat({ min: 0 }),
    body("unitsSold").optional().isInt({ min: 0 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const item = await Item.create({ ...req.body, createdBy: req.user._id });
    await ActivityLog.create({
      user: req.user._id,
      action: "ITEM_CREATED",
      details: item.name,
    });
    res.status(201).json(item);
  }
);

// PUT /api/items/:id  (admin + manager only)
router.put("/:id", authorize("admin", "manager"), async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) return res.status(404).json({ message: "Item not found" });

  await ActivityLog.create({
    user: req.user._id,
    action: "ITEM_UPDATED",
    details: item.name,
  });
  res.json(item);
});

// DELETE /api/items/:id  (admin only - destructive action)
router.delete("/:id", authorize("admin"), async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });

  await ActivityLog.create({
    user: req.user._id,
    action: "ITEM_DELETED",
    details: item.name,
  });
  res.json({ message: "Item deleted" });
});

module.exports = router;
