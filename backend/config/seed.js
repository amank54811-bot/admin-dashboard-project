require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Item = require("../models/Item");

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding...");

  await User.deleteMany({});
  await Item.deleteMany({});

  const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "Admin@12345",
    role: "admin",
  });
  const manager = await User.create({
    name: "Manager User",
    email: "manager@example.com",
    password: "Manager@12345",
    role: "manager",
  });
  await User.create({
    name: "Viewer User",
    email: "viewer@example.com",
    password: "Viewer@12345",
    role: "viewer",
  });

  const categories = ["hardware", "software", "service", "subscription"];
  const sampleItems = Array.from({ length: 24 }).map((_, i) => ({
    name: `Item ${i + 1}`,
    category: categories[i % categories.length],
    revenue: Math.round(Math.random() * 5000) + 200,
    unitsSold: Math.round(Math.random() * 200),
    status: ["active", "active", "paused", "archived"][i % 4],
    createdBy: manager._id,
  }));
  await Item.insertMany(sampleItems);

  console.log("Seed complete:");
  console.log("  admin@example.com / Admin@12345");
  console.log("  manager@example.com / Manager@12345");
  console.log("  viewer@example.com / Viewer@12345");
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
