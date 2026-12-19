import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const emptyDashboard = {
  stats: {
    totalUsers: 0,
    revenue: 0,
    activeUsers: 0,
    growth: 0,
  },
  charts: {
    userGrowth: [],
    revenue: [],
    traffic: [],
  },
};

function NumberInput({ label, value, onChange, min }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}
      </span>
      <input
        type="number"
        required
        min={min}
        step="any"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full px-3 py-2 rounded-md border border-slate-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function TextInput({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}
      </span>
      <input
        type="text"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full px-3 py-2 rounded-md border border-slate-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

export default function DashboardSettings() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(emptyDashboard);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setDashboardData({
          stats: response.data.stats,
          charts: response.data.charts,
        });
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError(
          requestError.response?.data?.message ||
            "Unable to load dashboard settings."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const updateStat = (field, value) => {
    setDashboardData((current) => ({
      ...current,
      stats: {
        ...current.stats,
        [field]: value,
      },
    }));
  };

  const updateChartRow = (section, index, field, value) => {
    setDashboardData((current) => ({
      ...current,
      charts: {
        ...current.charts,
        [section]: current.charts[section].map((row, rowIndex) =>
          rowIndex === index ? { ...row, [field]: value } : row
        ),
      },
    }));
  };

  const addChartRow = (section) => {
    const newRow =
      section === "userGrowth"
        ? { month: "", users: 0 }
        : section === "revenue"
          ? { month: "", revenue: 0 }
          : { name: "", value: 0, color: "#2563eb" };

    setDashboardData((current) => ({
      ...current,
      charts: {
        ...current.charts,
        [section]: [...current.charts[section], newRow],
      },
    }));
  };

  const removeChartRow = (section, index) => {
    setDashboardData((current) => ({
      ...current,
      charts: {
        ...current.charts,
        [section]: current.charts[section].filter(
          (_, rowIndex) => rowIndex !== index
        ),
      },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      await api.put("/dashboard", dashboardData);
      setSuccess("Dashboard data saved.");
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(
        requestError.response?.data?.message ||
          "Unable to save dashboard data."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Dashboard settings
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Edit the stats and chart data stored in MongoDB.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading settings...</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">
                KPI values
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <NumberInput
                  label="Total Users"
                  value={dashboardData.stats.totalUsers}
                  min={0}
                  onChange={(value) => updateStat("totalUsers", value)}
                />
                <NumberInput
                  label="Total Revenue"
                  value={dashboardData.stats.revenue}
                  min={0}
                  onChange={(value) => updateStat("revenue", value)}
                />
                <NumberInput
                  label="Active Users"
                  value={dashboardData.stats.activeUsers}
                  min={0}
                  onChange={(value) => updateStat("activeUsers", value)}
                />
                <NumberInput
                  label="Growth (%)"
                  value={dashboardData.stats.growth}
                  onChange={(value) => updateStat("growth", value)}
                />
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  User Growth
                </h2>
                <button
                  type="button"
                  onClick={() => addChartRow("userGrowth")}
                  className="flex items-center gap-1.5 text-sm font-medium text-blue-600"
                >
                  <Plus size={16} />
                  Add month
                </button>
              </div>
              <div className="space-y-3">
                {dashboardData.charts.userGrowth.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
                  >
                    <TextInput
                      label="Month"
                      value={row.month}
                      onChange={(value) =>
                        updateChartRow("userGrowth", index, "month", value)
                      }
                    />
                    <NumberInput
                      label="Users"
                      value={row.users}
                      min={0}
                      onChange={(value) =>
                        updateChartRow("userGrowth", index, "users", value)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removeChartRow("userGrowth", index)}
                      className="h-10 px-3 rounded-md text-red-600 hover:bg-red-50"
                      aria-label={`Remove user growth row ${index + 1}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  Revenue
                </h2>
                <button
                  type="button"
                  onClick={() => addChartRow("revenue")}
                  className="flex items-center gap-1.5 text-sm font-medium text-blue-600"
                >
                  <Plus size={16} />
                  Add month
                </button>
              </div>
              <div className="space-y-3">
                {dashboardData.charts.revenue.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
                  >
                    <TextInput
                      label="Month"
                      value={row.month}
                      onChange={(value) =>
                        updateChartRow("revenue", index, "month", value)
                      }
                    />
                    <NumberInput
                      label="Revenue"
                      value={row.revenue}
                      min={0}
                      onChange={(value) =>
                        updateChartRow("revenue", index, "revenue", value)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removeChartRow("revenue", index)}
                      className="h-10 px-3 rounded-md text-red-600 hover:bg-red-50"
                      aria-label={`Remove revenue row ${index + 1}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  Traffic Sources
                </h2>
                <button
                  type="button"
                  onClick={() => addChartRow("traffic")}
                  className="flex items-center gap-1.5 text-sm font-medium text-blue-600"
                >
                  <Plus size={16} />
                  Add source
                </button>
              </div>
              <div className="space-y-3">
                {dashboardData.charts.traffic.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end"
                  >
                    <TextInput
                      label="Source"
                      value={row.name}
                      onChange={(value) =>
                        updateChartRow("traffic", index, "name", value)
                      }
                    />
                    <NumberInput
                      label="Share (%)"
                      value={row.value}
                      min={0}
                      onChange={(value) =>
                        updateChartRow("traffic", index, "value", value)
                      }
                    />
                    <label className="block">
                      <span className="block text-sm font-medium text-slate-700 mb-1.5">
                        Color
                      </span>
                      <input
                        type="color"
                        required
                        value={row.color}
                        onChange={(event) =>
                          updateChartRow(
                            "traffic",
                            index,
                            "color",
                            event.target.value
                          )
                        }
                        className="w-full h-10 rounded-md border border-slate-300 p-1"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeChartRow("traffic", index)}
                      className="h-10 px-3 rounded-md text-red-600 hover:bg-red-50"
                      aria-label={`Remove traffic row ${index + 1}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-emerald-600" role="status">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              <Save size={16} />
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
