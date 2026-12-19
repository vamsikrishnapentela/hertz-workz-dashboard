
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import DashboardData from "../models/DashboardData.js";

const router = express.Router();

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

const hasValidStats = (stats) =>
  stats &&
  isNumber(stats.totalUsers) &&
  stats.totalUsers >= 0 &&
  isNumber(stats.revenue) &&
  stats.revenue >= 0 &&
  isNumber(stats.activeUsers) &&
  stats.activeUsers >= 0 &&
  isNumber(stats.growth);

const hasValidMonthData = (data, valueKey) =>
  Array.isArray(data) &&
  data.every(
    (item) =>
      item &&
      typeof item.month === "string" &&
      item.month.trim() &&
      isNumber(item[valueKey]) &&
      item[valueKey] >= 0
  );

const hasValidTrafficData = (data) =>
  Array.isArray(data) &&
  data.every(
    (item) =>
      item &&
      typeof item.name === "string" &&
      item.name.trim() &&
      isNumber(item.value) &&
      item.value >= 0 &&
      typeof item.color === "string" &&
      item.color.trim()
  );

const hasValidCharts = (charts) =>
  charts &&
  hasValidMonthData(charts.userGrowth, "users") &&
  hasValidMonthData(charts.revenue, "revenue") &&
  hasValidTrafficData(charts.traffic);

router.get("/", authMiddleware, async (req, res) => {
  try {
    const [user, dashboardData] = await Promise.all([
      User.findById(req.userId).select("-password"),
      DashboardData.findOne({ key: "main" }).lean(),
    ]);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (!dashboardData) {
      return res.status(404).json({
        message: "Dashboard data not found",
      });
    }

    res.status(200).json({
      message: "Dashboard data fetched successfully",
      user,
      stats: dashboardData.stats,
      charts: dashboardData.charts,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard data",
    });
  }
});

router.put("/", authMiddleware, async (req, res) => {
  try {
    const { stats, charts } = req.body;

    if (!hasValidStats(stats) || !hasValidCharts(charts)) {
      return res.status(400).json({
        message: "Please provide valid dashboard stats and chart data",
      });
    }

    const dashboardData = await DashboardData.findOneAndUpdate(
      { key: "main" },
      {
        $set: {
          stats,
          charts,
        },
      },
      {
        upsert: true,
        runValidators: true,
        returnDocument: "after",
      }
    ).lean();

    res.status(200).json({
      message: "Dashboard data updated successfully",
      stats: dashboardData.stats,
      charts: dashboardData.charts,
    });
  } catch (error) {
    console.error("Dashboard update error:", error);

    res.status(500).json({
      message: "Failed to update dashboard data",
    });
  }
});

export default router;
