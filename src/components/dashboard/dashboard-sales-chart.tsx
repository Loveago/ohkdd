"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "next-themes";

const DATA_7D = [
  { name: "Mon", sales: 1200 },
  { name: "Tue", sales: 900 },
  { name: "Wed", sales: 3200 },
  { name: "Thu", sales: 3000 },
  { name: "Fri", sales: 5500 },
  { name: "Sat", sales: 6800 },
  { name: "Sun", sales: 8500 },
];

const DATA_30D = [
  { name: "W1", sales: 4500 },
  { name: "W2", sales: 8200 },
  { name: "W3", sales: 14000 },
  { name: "W4", sales: 22000 },
];

const DATA_90D = [
  { name: "Month 1", sales: 15000 },
  { name: "Month 2", sales: 38000 },
  { name: "Month 3", sales: 62000 },
];

const DATA_1Y = [
  { name: "Q1", sales: 42000 },
  { name: "Q2", sales: 85000 },
  { name: "Q3", sales: 120000 },
  { name: "Q4", sales: 195000 },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
}

function LedgerTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const val = Number(payload[0]?.value ?? 0);
  return (
    <div className="rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 py-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
        {label}
      </p>
      <p className="font-mono text-xs font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9] mt-0.5">
        GHS {val.toLocaleString()}
      </p>
    </div>
  );
}

export function DashboardSalesChart() {
  const [period, setPeriod] = React.useState<"7D" | "30D" | "90D" | "1Y">("7D");
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const primaryColor = isDark ? "#E2603C" : "#C84B2A";
  const inkColor = isDark ? "#F2EFE9" : "#141413";
  const gridColor = isDark ? "#2E2D28" : "#DFDBD2";
  const tickColor = isDark ? "#9A968C" : "#5C5A54";
  const surfaceColor = isDark ? "#181815" : "#FFFFFF";

  const data = React.useMemo(() => {
    switch (period) {
      case "30D":
        return DATA_30D;
      case "90D":
        return DATA_90D;
      case "1Y":
        return DATA_1Y;
      default:
        return DATA_7D;
    }
  }, [period]);

  return (
    <div className="space-y-4">
      {/* Header + flat segmented period filter */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
            Dispatch Volume (GHS)
          </h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
            Bundle throughput across MTN, Telecel &amp; AirtelTigo
          </p>
        </div>

        <div
          className="inline-flex items-center rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-0.5"
          role="group"
          aria-label="Chart time range"
        >
          {(["7D", "30D", "90D", "1Y"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-2.5 py-1 rounded-sm font-mono text-[10px] font-semibold tabular-nums transition-colors cursor-pointer ${
                period === p
                  ? "bg-[#C84B2A] dark:bg-[#E2603C] text-white"
                  : "text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Recharts Area Chart (Honest zero baseline, Vermilion + Stone hairline grid) */}
      <div
        className="h-56 w-full pt-1"
        role="img"
        aria-label={`Dispatch volume chart for the last ${period}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <defs>
              <linearGradient id="okdataSalesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={primaryColor} stopOpacity={isDark ? 0.14 : 0.1} />
                <stop offset="100%" stopColor={primaryColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={gridColor} strokeWidth={1} />
            <XAxis
              dataKey="name"
              stroke={tickColor}
              tick={{ fill: tickColor, fontSize: 10, fontFamily: "var(--font-mono), ui-monospace, monospace" }}
              tickLine={false}
              axisLine={{ stroke: gridColor, strokeWidth: 1 }}
            />
            <YAxis
              domain={[0, "auto"]}
              stroke={tickColor}
              tick={{ fill: tickColor, fontSize: 10, fontFamily: "var(--font-mono), ui-monospace, monospace" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))}
            />
            <Tooltip
              content={<LedgerTooltip />}
              cursor={{ stroke: gridColor, strokeWidth: 1, strokeDasharray: "3 3" }}
            />
            <Area
              type="monotone"
              dataKey="sales"
              stroke={primaryColor}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#okdataSalesFill)"
              dot={{ r: 3, fill: primaryColor, stroke: surfaceColor, strokeWidth: 1.5 }}
              activeDot={{ r: 4.5, fill: inkColor, stroke: surfaceColor, strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
