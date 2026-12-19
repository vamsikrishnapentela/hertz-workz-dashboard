
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import DashboardData from "../models/DashboardData.js";

const router = express.Router();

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

export default router;
