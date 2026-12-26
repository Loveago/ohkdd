"use client";

import * as React from "react";
import { Spinner } from "@/components/shared";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { formatGHS } from "@/lib/types";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Calendar,
  Filter,
  PieChart as PieChartIcon,
  RefreshCw,
  X,
  SlidersHorizontal,
  Activity,
} from "lucide-react";

interface ReportData {
  statusCounts: Record<string, number>;
  totalOrders: number;
  totalSpend: number;
  daily: { day: string; count: number; amount: number }[];
  byPackage: { network: string; gbAmount: number; count: number; amount: number }[];
  filter?: {
    from?: string;
    to?: string;
    isSingleDay?: boolean;
    network?: string;
    status?: string;
    source?: string;
  };
}

type DatePreset = "today" | "yesterday" | "7" | "30" | "90" | "specific_date" | "custom";

function formatDateInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ReportsPage() {
  const [data, setData] = React.useState<ReportData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Filters state
  const [preset, setPreset] = React.useState<DatePreset>("30");
  const [specificDate, setSpecificDate] = React.useState<string>(formatDateInput(new Date()));
  const [customFrom, setCustomFrom] = React.useState<string>("");
  const [customTo, setCustomTo] = React.useState<string>("");
  const [network, setNetwork] = React.useState<string>("ALL");
  const [status, setStatus] = React.useState<string>("ALL");
  const [source, setSource] = React.useState<string>("ALL");

  const buildQuery = React.useCallback(() => {
    const params = new URLSearchParams();

    if (preset === "today") params.set("preset", "today");
    else if (preset === "yesterday") params.set("preset", "yesterday");
    else if (preset === "7") params.set("preset", "7");
    else if (preset === "30") params.set("preset", "30");
    else if (preset === "90") params.set("preset", "90");
    else if (preset === "specific_date" && specificDate) params.set("date", specificDate);
    else if (preset === "custom") {
      if (customFrom) params.set("from", customFrom);
      if (customTo) params.set("to", customTo);
    }

    if (network !== "ALL") params.set("network", network);
    if (status !== "ALL") params.set("status", status);
    if (source !== "ALL") params.set("source", source);

    return params.toString();
  }, [preset, specificDate, customFrom, customTo, network, status, source]);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQuery();
      const res = await fetch(`/api/reports?${qs}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load report data");
      setData({
        statusCounts: json.statusCounts ?? {},
        totalOrders: json.totalOrders ?? 0,
        totalSpend: json.totalSpend ?? 0,
        daily: json.daily ?? [],
        byPackage: json.byPackage ?? [],
        filter: json.filter,
      });
    } catch (err: any) {
      setError(err.message || "Failed to load report data");
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const resetFilters = () => {
    setPreset("30");
    setNetwork("ALL");
    setStatus("ALL");
    setSource("ALL");
    setSpecificDate(formatDateInput(new Date()));
  };

  const hasActiveFilters =
    network !== "ALL" ||
    status !== "ALL" ||
    source !== "ALL" ||
    preset === "specific_date" ||
    preset === "custom" ||
    preset === "today" ||
    preset === "yesterday";

  const safeData: ReportData = data ?? {
    statusCounts: {},
    totalOrders: 0,
    totalSpend: 0,
    daily: [],
    byPackage: [],
  };

  const success = safeData.statusCounts?.SUCCESS ?? 0;
  const failed = safeData.statusCounts?.FAILED ?? 0;
  const total = safeData.totalOrders ?? 0;

  const daily = (safeData.daily ?? []).map((d) => ({ ...d, amount: Number(d.amount) }));
  const isHourly = safeData.filter?.isSingleDay;

  const timelineTitle = isHourly
    ? preset === "today"
      ? "Hourly Orders & Spend (Today)"
      : preset === "yesterday"
      ? "Hourly Orders & Spend (Yesterday)"
      : `Hourly Orders & Spend (${specificDate || "Selected Date"})`
    : preset === "7"
    ? "Daily Orders & Spend (Last 7 Days)"
    : preset === "30"
    ? "Daily Orders & Spend (Last 30 Days)"
    : preset === "90"
    ? "Daily Orders & Spend (Last 90 Days)"
    : "Daily Orders & Spend (Custom Range)";

  const inputCls =
    "rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs font-medium text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]";

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-semibold text-[#1F5C45] dark:text-[#4FA886]">
                <Activity strokeWidth={1.75} className="h-3 w-3" />
                Analytics &amp; Telemetry
              </span>
              <span>/</span>
              <span>Real-Time Throughput</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Spending &amp; Order Reports
            </h1>
            <p className="text-sm text-[#5C5A54] dark:text-[#9A968C] max-w-xl leading-relaxed">
              Track fulfillment ratios, carrier distribution volumes, and expenditure metrics across your okdata dispatch operations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start lg:self-auto rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-4 py-2 font-mono text-xs font-medium uppercase tracking-wider text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:hover:bg-[#2E2D28] disabled:opacity-50 transition cursor-pointer"
          >
            <RefreshCw strokeWidth={1.75} className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Sync Metrics
          </button>
        </div>
      </div>

      {/* Filter Control Card */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 dark:border-[#2E2D28] dark:bg-[#181815] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              Date Range &amp; Telemetry Filters
            </h2>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C5A54] hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C] transition cursor-pointer"
            >
              <X strokeWidth={1.75} className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Date Preset Selector */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Query Period
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "today", label: "Today" },
              { id: "yesterday", label: "Yesterday" },
              { id: "7", label: "Last 7 Days" },
              { id: "30", label: "Last 30 Days" },
              { id: "90", label: "Last 90 Days" },
              { id: "specific_date", label: "Specific Date", icon: Calendar },
              { id: "custom", label: "Custom Range", icon: Filter },
            ].map((p) => {
              const active = preset === p.id;
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id as DatePreset)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition cursor-pointer ${
                    active
                      ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-[#10100E]"
                      : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                  }`}
                >
                  {Icon && <Icon strokeWidth={1.75} className="h-3 w-3" />}
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Specific Date input */}
        {preset === "specific_date" && (
          <div className="flex flex-wrap items-end gap-3 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#22221E]">
            <div className="space-y-1">
              <label htmlFor="user-specific-date" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Choose Specific Day
              </label>
              <input
                id="user-specific-date"
                type="date"
                value={specificDate}
                onChange={(e) => setSpecificDate(e.target.value)}
                max={formatDateInput(new Date())}
                className={`block ${inputCls} bg-white dark:bg-[#181815]`}
              />
            </div>
            <button
              type="button"
              onClick={() => setSpecificDate(formatDateInput(new Date()))}
              className="rounded-md border border-[#DFDBD2] bg-white px-3 py-2 font-mono text-[11px] font-semibold uppercase text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]"
            >
              Set to Today
            </button>
          </div>
        )}

        {/* Custom Range inputs */}
        {preset === "custom" && (
          <div className="flex flex-wrap items-end gap-3 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#22221E]">
            <div className="space-y-1">
              <label htmlFor="user-from-date" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                From Date
              </label>
              <input
                id="user-from-date"
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                max={customTo || formatDateInput(new Date())}
                className={`block ${inputCls} bg-white dark:bg-[#181815]`}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="user-to-date" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                To Date
              </label>
              <input
                id="user-to-date"
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                min={customFrom}
                max={formatDateInput(new Date())}
                className={`block ${inputCls} bg-white dark:bg-[#181815]`}
              />
            </div>
          </div>
        )}

        {/* Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="space-y-1">
            <label htmlFor="user-filter-network" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Telecom Network
            </label>
            <select
              id="user-filter-network"
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
              className={`w-full ${inputCls}`}
            >
              <option value="ALL">All Networks (MTN, Telecel, AT)</option>
              <option value="MTN">MTN Ghana</option>
              <option value="TELECEL">Telecel Ghana</option>
              <option value="AIRTELTIGO">AirtelTigo</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="user-filter-status" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Order Status
            </label>
            <select
              id="user-filter-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`w-full ${inputCls}`}
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Completed (Success)</option>
              <option value="PROCESSING">Processing</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="user-filter-source" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Order Source
            </label>
            <select
              id="user-filter-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className={`w-full ${inputCls}`}
            >
              <option value="ALL">All Sources (Web + API)</option>
              <option value="WEB">Web Dispatch Console</option>
              <option value="API">Developer REST API</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Active:
            </span>
            {network !== "ALL" && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A93A1E] dark:text-[#E2603C]">
                Network: {network}
                <button type="button" onClick={() => setNetwork("ALL")}>
                  <X strokeWidth={1.75} className="h-3 w-3" />
                </button>
              </span>
            )}
            {status !== "ALL" && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A93A1E] dark:text-[#E2603C]">
                Status: {status}
                <button type="button" onClick={() => setStatus("ALL")}>
                  <X strokeWidth={1.75} className="h-3 w-3" />
                </button>
              </span>
            )}
            {source !== "ALL" && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A93A1E] dark:text-[#E2603C]">
                Source: {source}
                <button type="button" onClick={() => setSource("ALL")}>
                  <X strokeWidth={1.75} className="h-3 w-3" />
                </button>
              </span>
            )}
            {preset === "specific_date" && specificDate && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A93A1E] dark:text-[#E2603C]">
                Date: {specificDate}
              </span>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 p-4 text-xs font-medium text-[#A93A1E] dark:text-[#E2603C]">
          {error}
        </div>
      )}

      {loading || !data ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#DFDBD2] bg-white py-20 space-y-3 dark:border-[#2E2D28] dark:bg-[#181815]">
          <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
            Compiling metrics...
          </p>
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <div className="rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#141413] bg-white p-5 dark:border-[#2E2D28] dark:border-t-[#F2EFE9] dark:bg-[#181815]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Total Dispatches
                </span>
                <ClipboardList strokeWidth={1.75} className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C]" />
              </div>
              <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                {total.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                {data.daily.length} active periods
              </p>
            </div>

            <div className="rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#1F5C45] bg-white p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Successful
                </span>
                <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 text-[#1F5C45] dark:text-[#4FA886]" />
              </div>
              <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-[#1F5C45] dark:text-[#4FA886]">
                {success.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                Completed deliveries
              </p>
            </div>

            <div className="rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white p-5 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Failed / Reversals
                </span>
                <XCircle strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
              </div>
              <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-[#C84B2A] dark:text-[#E2603C]">
                {failed.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                Auto-refunded to wallet
              </p>
            </div>

            <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Total Spend
                </span>
                <TrendingUp strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
              </div>
              <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                {formatGHS(data.totalSpend)}
              </p>
              <p className="mt-1 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                Total cleared volume
              </p>
            </div>
          </div>

          {/* Orders & Spend Timeline chart */}
          <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                  {timelineTitle}
                </h2>
                <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  {isHourly
                    ? "Orders and spending recorded per hour of the selected date"
                    : "Daily order volume and expenditure throughout the selected timeframe"}
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2.5 py-1 font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                  <span className="h-2 w-2 rounded-xs bg-current" />
                  Orders
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2.5 py-1 font-semibold text-[#1F5C45] dark:text-[#4FA886]">
                  <span className="h-2 w-2 rounded-xs bg-current" />
                  Spend (GHS)
                </span>
              </div>
            </div>

            <div className="mt-6 h-64 w-full">
              {daily.length === 0 ? (
                <div className="flex h-full items-center justify-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  No order activity matching this filter criteria.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={daily} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFDBD2" strokeOpacity={0.6} />
                    <XAxis
                      dataKey="day"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: "#DFDBD2" }}
                      stroke="#5C5A54"
                      tickFormatter={(d: string) => (d.length > 5 ? d.slice(5) : d)}
                    />
                    <YAxis yAxisId="left" fontSize={11} tickLine={false} axisLine={false} stroke="#5C5A54" allowDecimals={false} />
                    <YAxis yAxisId="right" orientation="right" fontSize={11} tickLine={false} axisLine={false} stroke="#5C5A54" />
                    <Tooltip
                      formatter={(val: any, name: any) => [
                        name === "Spend (GHS)" ? formatGHS(Number(val) || 0) : val,
                        name,
                      ]}
                      contentStyle={{
                        backgroundColor: "#141413",
                        borderColor: "#2E2D28",
                        borderWidth: "1px",
                        borderRadius: "6px",
                        color: "#F2EFE9",
                        fontSize: "12px",
                        fontFamily: "var(--font-mono), monospace",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "var(--font-mono), monospace" }} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="count"
                      name="Orders"
                      stroke="#C84B2A"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: "#C84B2A" }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="amount"
                      name="Spend (GHS)"
                      stroke="#1F5C45"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: "#1F5C45" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Grid: Spend per package + Status breakdown */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Spend per Package */}
            <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
              <div className="flex items-center justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                    Spend per Package Tier
                  </h2>
                  <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                    Cumulative GHS volume across top bundle denominations
                  </p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]">
                  <TrendingUp strokeWidth={1.75} className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-6 h-60 w-full">
                {safeData.byPackage.length === 0 ? (
                  <div className="flex h-full items-center justify-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                    No package data recorded for this period.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={safeData.byPackage.map((b) => ({
                        name: `${b.network} ${b.gbAmount}GB`,
                        amount: b.amount,
                      }))}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFDBD2" strokeOpacity={0.6} />
                      <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={{ stroke: "#DFDBD2" }} stroke="#5C5A54" />
                      <YAxis fontSize={11} tickLine={false} axisLine={false} stroke="#5C5A54" />
                      <Tooltip
                        formatter={(val: any) => [formatGHS(Number(val) || 0), "Spend"]}
                        contentStyle={{
                          backgroundColor: "#141413",
                          borderColor: "#2E2D28",
                          borderWidth: "1px",
                          borderRadius: "6px",
                          color: "#F2EFE9",
                          fontSize: "12px",
                          fontFamily: "var(--font-mono), monospace",
                        }}
                      />
                      <Bar dataKey="amount" fill="#C84B2A" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Status breakdown */}
            <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
              <div className="flex items-center justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                    Status Breakdown
                  </h2>
                  <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                    Distribution across dispatch clearing stages
                  </p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                  <PieChartIcon strokeWidth={1.75} className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {Object.entries(safeData.statusCounts ?? {}).map(([s, c]) => {
                  const pct = total > 0 ? Math.round((c / total) * 100) : 0;
                  const isSuccess = s === "SUCCESS";
                  const isFailed = s === "FAILED";
                  const isPending = s === "PENDING";

                  const badgeColor = isSuccess
                    ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                    : isFailed
                    ? "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]"
                    : isPending
                    ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]"
                    : "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]";

                  const barColor = isSuccess
                    ? "bg-[#1F5C45]"
                    : isFailed
                    ? "bg-[#C84B2A]"
                    : isPending
                    ? "bg-[#B8860B]"
                    : "bg-[#5C5A54]";

                  return (
                    <div
                      key={s}
                      className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#22221E]"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${badgeColor}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${barColor}`} />
                          {s}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          {c} <span className="text-[#5C5A54] dark:text-[#9A968C] font-normal">({pct}%)</span>
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#DFDBD2] dark:bg-[#2E2D28]">
                        <div
                          className={`h-full rounded-sm ${barColor} transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                {Object.keys(safeData.statusCounts ?? {}).length === 0 && (
                  <p className="py-8 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                    No status records available for this period.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
