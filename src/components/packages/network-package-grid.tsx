"use client";

import * as React from "react";
import Link from "next/link";
import {
  Zap,
  ArrowRight,
  ShieldCheck,
  Percent,
  Calculator,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatGHS } from "@/lib/types";

export interface Pkg {
  id: string;
  name: string;
  gbAmount: number;
  price: number | null;
}

export interface PackageGroup {
  network: string;
  packages: Pkg[];
}

const CARRIERS = [
  {
    id: "ALL",
    name: "All Networks",
    subtitle: "Complete Catalog",
    dot: "bg-[#C84B2A] dark:bg-[#E2603C]",
    color: "#C84B2A",
  },
  {
    id: "MTN",
    name: "MTN Ghana",
    subtitle: "Non-Expiry Bundles",
    dot: "bg-[#B8860B]",
    color: "#B8860B",
  },
  {
    id: "TELECEL",
    name: "Telecel",
    subtitle: "Direct Express",
    dot: "bg-[#B3261E] dark:bg-[#E05A4F]",
    color: "#B3261E",
  },
  {
    id: "AIRTELTIGO",
    name: "AirtelTigo",
    subtitle: "iShare & Big Time",
    dot: "bg-[#1F4E79] dark:bg-[#5B9BD5]",
    color: "#1F4E79",
  },
];

export function NetworkPackageGrid({ groups }: { groups: PackageGroup[] }) {
  const [activeNetwork, setActiveNetwork] = React.useState<string>("ALL");
  const [sizeFilter, setSizeFilter] = React.useState<"ALL" | "MICRO" | "STANDARD" | "HEAVY">("ALL");

  // Interactive Reseller Markup Simulator
  const [showSimulator, setShowSimulator] = React.useState(false);
  const [markupPercent, setMarkupPercent] = React.useState<number>(20);

  const allPackages = React.useMemo(() => {
    return groups.flatMap((g) =>
      g.packages.map((p) => ({
        ...p,
        network: g.network,
      }))
    );
  }, [groups]);

  const filteredPackages = React.useMemo(() => {
    let list = allPackages;
    if (activeNetwork !== "ALL") {
      if (activeNetwork === "AIRTELTIGO") {
        list = list.filter((p) => p.network === "AIRTELTIGO" || p.network === "AIRTELTIGO_BIGTIME");
      } else {
        list = list.filter((p) => p.network === activeNetwork);
      }
    }
    if (sizeFilter === "MICRO") {
      list = list.filter((p) => p.gbAmount <= 2);
    } else if (sizeFilter === "STANDARD") {
      list = list.filter((p) => p.gbAmount > 2 && p.gbAmount <= 10);
    } else if (sizeFilter === "HEAVY") {
      list = list.filter((p) => p.gbAmount > 10);
    }
    return list.sort((a, b) => a.gbAmount - b.gbAmount);
  }, [allPackages, activeNetwork, sizeFilter]);

  const getNetworkColor = (network: string) => {
    if (network.includes("MTN")) return "#B8860B";
    if (network.includes("TELECEL")) return "#B3261E";
    return "#1F4E79";
  };

  return (
    <div className="space-y-5">
      {/* ── CARRIER GATEWAY BAR ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
        {CARRIERS.map((c) => {
          const active = activeNetwork === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveNetwork(c.id)}
              className={cn(
                "rounded-md border p-3 sm:p-4 text-left transition-colors cursor-pointer relative overflow-hidden",
                active
                  ? "border-[#141413] dark:border-[#F2EFE9] border-t-2 bg-[#EDEAE2] dark:bg-[#22221E]"
                  : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] hover:border-[#C84B2A] dark:hover:border-[#E2603C]"
              )}
              style={active ? { borderTopColor: c.color } : undefined}
            >
              <div className="flex items-center gap-2 mb-0.5">
                <span className={cn("h-2 w-2 rounded-full shrink-0", c.dot)} />
                <span className="font-display text-xs sm:text-sm font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
                  {c.name}
                </span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] pl-4 truncate">
                {c.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* ── CONTROLS TOOLBAR: CAPACITY FILTERS + MARGIN ESTIMATOR TOGGLE ────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Capacity Sorter */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "ALL", label: `All (${allPackages.length})` },
            { id: "MICRO", label: "≤ 2GB" },
            { id: "STANDARD", label: "3–10GB" },
            { id: "HEAVY", label: "15GB+" },
          ].map((f) => {
            const active = sizeFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSizeFilter(f.id as "ALL" | "MICRO" | "STANDARD" | "HEAVY")}
                className={cn(
                  "rounded-sm px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0 border",
                  active
                    ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C]"
                    : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Reseller Markup Calculator Toggle */}
        <button
          onClick={() => setShowSimulator((v) => !v)}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer self-stretch sm:self-auto justify-center sm:justify-start",
            showSimulator
              ? "border-[#C84B2A] dark:border-[#E2603C] bg-[#C84B2A]/10 dark:bg-[#E2603C]/15 text-[#C84B2A] dark:text-[#E2603C]"
              : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A] dark:hover:border-[#E2603C]"
          )}
        >
          <Calculator className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          <span>Reseller Profit Estimator</span>
          <span className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
            {showSimulator ? `+${markupPercent}%` : "OFF"}
          </span>
        </button>
      </div>

      {/* ── EXPANDABLE RESELLER MARGIN CONTROLS ──────────────────────────────── */}
      {showSimulator && (
        <div className="rounded-md border border-[#C84B2A]/30 dark:border-[#E2603C]/30 bg-[#C84B2A]/[0.05] dark:bg-[#E2603C]/[0.08] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold text-[#141413] dark:text-[#F2EFE9] uppercase tracking-widest flex items-center gap-1.5">
                <Percent className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                Simulate Storefront Retail Margin
              </p>
              <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                Preview expected buyer pricing and retail profit per bundle.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[10, 15, 20, 25, 30].map((p) => (
                <button
                  key={p}
                  onClick={() => setMarkupPercent(p)}
                  className={cn(
                    "rounded-sm px-2.5 py-1 text-xs font-mono tabular-nums font-semibold transition-colors cursor-pointer border",
                    markupPercent === p
                      ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C]"
                      : "bg-[#FFFFFF] dark:bg-[#181815] border-[#DFDBD2] dark:border-[#2E2D28] text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]"
                  )}
                >
                  +{p}%
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── WHOLESALE PACKAGES GRID ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredPackages.map((pkg) => {
          const color = getNetworkColor(pkg.network);
          const price = pkg.price;
          const estimatedRetail = price != null ? price * (1 + markupPercent / 100) : null;
          const estimatedProfit =
            price != null && estimatedRetail != null ? estimatedRetail - price : null;

          return (
            <div
              key={`${pkg.network}-${pkg.id}`}
              className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5 hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors flex flex-col justify-between gap-4 group"
            >
              {/* Card Top: GB Badge + Carrier Tag */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-sm font-mono font-semibold text-xs flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: color }}
                  >
                    {pkg.gbAmount}G
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#141413] dark:text-[#F2EFE9] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C] transition-colors">
                      {pkg.name || `${pkg.network} ${pkg.gbAmount}GB`}
                    </h3>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                      Instant Dispatch
                    </p>
                  </div>
                </div>

                <span
                  className="font-mono text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm border shrink-0"
                  style={{
                    borderColor: `${color}45`,
                    backgroundColor: `${color}12`,
                    color: color,
                  }}
                >
                  {pkg.network.replace("_BIGTIME", " AT+")}
                </span>
              </div>

              {/* Middle: Non-expiry specs */}
              <div className="rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                    Validity
                  </span>
                  <span className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9]">Never Expires</span>
                </div>
                <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
                  <span>Routing</span>
                  <span className="font-mono text-[11px] text-[#141413] dark:text-[#F2EFE9]">Automated</span>
                </div>
              </div>

              {/* Bottom: Pricing & Margin */}
              <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] space-y-3">
                <div className="flex items-end justify-between">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-widest font-medium text-[#5C5A54] dark:text-[#9A968C] block">
                      Wholesale Rate
                    </span>
                    <span className="text-xl font-semibold text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums">
                      {price != null ? formatGHS(price) : "Login to view"}
                    </span>
                  </div>

                  {showSimulator && estimatedRetail != null && estimatedProfit != null && (
                    <div className="text-right">
                      <span className="font-mono text-[9px] uppercase tracking-widest font-medium text-[#5C5A54] dark:text-[#9A968C] block">
                        Est. Profit (+{markupPercent}%)
                      </span>
                      <span className="text-sm font-semibold text-[#1F5C45] dark:text-[#52B788] font-mono tabular-nums">
                        +{formatGHS(estimatedProfit)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Dispatch Button */}
                <Link
                  href={`/dashboard/buy-now?packageId=${pkg.id}&network=${pkg.network}`}
                  className="w-full h-10 rounded-md border border-[#141413] dark:border-[#F2EFE9] bg-[#141413] dark:bg-[#F2EFE9] hover:border-[#C84B2A] hover:bg-[#C84B2A] dark:hover:border-[#E2603C] dark:hover:bg-[#E2603C] text-[#F6F4EF] dark:text-[#10100E] dark:hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors uppercase tracking-wider font-mono"
                >
                  <Zap className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Dispatch Bundle</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
