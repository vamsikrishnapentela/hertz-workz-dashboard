import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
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

export default function DashboardSettings() {
  const navigate = useNavigate();
  const [dashboardText, setDashboardText] = useState(
    JSON.stringify(emptyDashboard, null, 2)
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setDashboardText(
          JSON.stringify(
            {
              stats: response.data.stats,
              charts: response.data.charts,
            },
            null,
            2
          )
        );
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

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    let dashboardData;

    try {
      dashboardData = JSON.parse(dashboardText);
    } catch {
      setError("Dashboard data must be valid JSON.");
      return;
    }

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
      <div className="max-w-4xl mx-auto">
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
          <form
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6"
          >
            <label
              htmlFor="dashboard-data"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Dashboard data
            </label>
            <textarea
              id="dashboard-data"
              value={dashboardText}
              onChange={(event) => setDashboardText(event.target.value)}
              rows={26}
              spellCheck="false"
              className="w-full p-4 rounded-md border border-slate-300 font-mono text-sm leading-6 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {error && (
              <p className="text-sm text-red-600 mt-3" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-emerald-600 mt-3" role="status">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="mt-5 flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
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
