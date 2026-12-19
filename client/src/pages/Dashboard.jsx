import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function ChartTooltip({ active, payload, label, prefix = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-3 py-2 rounded-lg text-xs shadow-lg border border-slate-800">
      <p className="text-slate-400 mb-0.5">{label}</p>
      <p className="font-semibold tabular-nums">
        {prefix}
        {payload[0].value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to sign out. Please try again."
      );
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setUser(response.data.user);
        setDashboardStats(response.data.stats);
        setChartData(response.data.charts);
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError(
          requestError.response?.data?.message ||
            "Unable to load dashboard data."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const stats = dashboardStats
    ? [
        {
          label: "Total Users",
          value: dashboardStats.totalUsers.toLocaleString("en-IN"),
        },
        {
          label: "Total Revenue",
          value: `₹${dashboardStats.revenue.toLocaleString("en-IN")}`,
        },
        {
          label: "Active Users",
          value: dashboardStats.activeUsers.toLocaleString("en-IN"),
        },
        {
          label: "Growth",
          value: `${dashboardStats.growth}%`,
        },
      ]
    : [];

  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";
  const userData = chartData?.userGrowth || [];
  const revenueData = chartData?.revenue || [];
  const trafficData = chartData?.traffic || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex overflow-x-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-slate-900 text-white hidden md:flex flex-col">
        <div className="h-16 px-5 flex items-center border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              H
            </div>
            <span className="font-semibold tracking-tight text-base">
              Hertz<span className="text-blue-400">Workz</span>
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium bg-blue-600 text-white">
            <LayoutDashboard size={16} />
            Overview
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard/settings")}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <Settings size={16} />
            Settings
          </button>
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-5 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white text-xs font-bold md:hidden">
              H
            </div>
            <span className="font-semibold text-sm text-slate-800">
              <span className="md:hidden">HertzWorkz</span>
              <span className="hidden md:inline">Analytics Dashboard</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden w-8 h-8 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center">
              {userInitial}
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-sm font-medium text-slate-900">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-slate-500">
                {user?.email || ""}
              </p>
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="p-4 sm:p-5 md:p-8 max-w-6xl w-full mx-auto space-y-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Overview
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Key metrics and growth across your workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard/settings")}
            className="md:hidden flex items-center gap-2 px-3 py-2 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-700"
          >
            <Settings size={16} />
            Dashboard settings
          </button>

          {isLoading && (
            <p className="text-sm text-slate-500">Loading dashboard...</p>
          )}

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          {/* KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((item) => (
              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded-lg p-5"
              >
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xl xl:text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* User Growth + Traffic side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-4 sm:p-5">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  User Growth
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Monthly registered users
                </p>
              </div>
              <div className="h-56 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userData}>
                    <defs>
                      <linearGradient id="userFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="users"
                      stroke="#2563eb"
                      strokeWidth={2}
                      fill="url(#userFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col">
              <div className="mb-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Traffic Sources
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Share of total visits
                </p>
              </div>
              <div className="h-44 my-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={trafficData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {trafficData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 pt-3 border-t border-slate-100">
                {trafficData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-600">
                      <span
                        className="w-2.5 h-2.5 rounded-sm"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-medium tabular-nums text-slate-900">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Revenue Bar Chart */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-slate-900">Revenue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly gross revenue (INR)
              </p>
            </div>
            <div className="h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip content={<ChartTooltip prefix="₹" />} />
                  <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}