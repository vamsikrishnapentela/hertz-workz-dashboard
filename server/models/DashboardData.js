import mongoose from "mongoose";

const monthDataSchema = new mongoose.Schema(
  {
    month: {
      type: String,
      required: true,
    },
    users: Number,
    revenue: Number,
  },
  {
    _id: false,
  }
);

const trafficDataSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    value: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const dashboardDataSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    stats: {
      totalUsers: {
        type: Number,
        required: true,
      },
      revenue: {
        type: Number,
        required: true,
      },
      activeUsers: {
        type: Number,
        required: true,
      },
      growth: {
        type: Number,
        required: true,
      },
    },
    charts: {
      userGrowth: {
        type: [monthDataSchema],
        required: true,
      },
      revenue: {
        type: [monthDataSchema],
        required: true,
      },
      traffic: {
        type: [trafficDataSchema],
        required: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

const DashboardData = mongoose.model(
  "DashboardData",
  dashboardDataSchema,
  "dashboard_data"
);

export default DashboardData;
