const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["hardware", "software", "service", "subscription"],
    },
    revenue: { type: Number, required: true, min: 0 },
    unitsSold: { type: Number, required: true, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["active", "paused", "archived"],
      default: "active",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", ItemSchema);
