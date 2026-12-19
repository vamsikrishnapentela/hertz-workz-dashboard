import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import DashboardData from "../models/DashboardData.js";

dotenv.config();

const dashboardData = {
  key: "main",
  stats: {
    totalUsers: 1250,
    revenue: 45000,
    activeUsers: 850,
    growth: 24.5,
  },
  charts: {
    userGrowth: [
      { month: "Jan", users: 120 },
      { month: "Feb", users: 180 },
      { month: "Mar", users: 150 },
      { month: "Apr", users: 260 },
      { month: "May", users: 320 },
      { month: "Jun", users: 400 },
    ],
    revenue: [
      { month: "Jan", revenue: 12000 },
      { month: "Feb", revenue: 18000 },
      { month: "Mar", revenue: 15000 },
      { month: "Apr", revenue: 25000 },
      { month: "May", revenue: 30000 },
      { month: "Jun", revenue: 42000 },
    ],
    traffic: [
      { name: "Organic", value: 45, color: "#1d4ed8" },
      { name: "Direct", value: 30, color: "#3b82f6" },
      { name: "Social", value: 25, color: "#93c5fd" },
    ],
  },
};

const seedDashboard = async () => {
  try {
    await connectDB();

    await DashboardData.findOneAndUpdate(
      { key: dashboardData.key },
      { $set: dashboardData },
      { upsert: true, returnDocument: "after" }
    );

    console.log("Dashboard data seeded successfully");
  } catch (error) {
    console.error("Dashboard seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDashboard();
