"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Zap,
  PhoneCall,
  Repeat,
  ShoppingBag,
} from "lucide-react";
import { formatGHS, formatDateTime } from "@/lib/types";
import { useToast } from "@/components/toast";

interface CustomerRecord {
  phoneNumber: string;
  network: string;
  totalOrders: number;
  successfulOrders: number;
  totalSpend: number;
  totalVolumeGb: number;
  lastOrderDate: string;
  lastBundle: string;
}

interface CustomerStats {
  totalCustomers: number;
  repeatCustomers: number;
  totalOrders: number;
  totalSpend: number;
}

export default function CustomersPage() {
  const { toast } = useToast();
  const [customers, setCustomers] = React.useState<CustomerRecord[]>([]);
  const [stats, setStats] = React.useState<CustomerStats>({
    totalCustomers: 0,
    repeatCustomers: 0,
    totalOrders: 0,
    totalSpend: 0,
  });
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [networkFilter, setNetworkFilter] = React.useState<string>("ALL");

  const fetchCustomers = React.useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (networkFilter !== "ALL") params.set("network", networkFilter);

      const res = await fetch(`/api/customers?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load customers");
      const data = await res.json();
      setCustomers(data.customers || []);
      setStats(
        data.stats || {
          totalCustomers: 0,
          repeatCustomers: 0,
          totalOrders: 0,
          totalSpend: 0,
        }
      );
    } catch {
      toast("Failed to load customer list", "error");
    } finally {
      setLoading(false);
    }
  }, [search, networkFilter, toast]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  const getNetworkBadge = (network: string) => {
    const upper = network.toUpperCase();
    if (upper.includes("MTN")) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#B8860B]/40 bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#966D07] dark:text-[#E0A921]">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          MTN
        </span>
      );
    }
    if (upper.includes("TELECEL") || upper.includes("VODA")) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#C84B2A]/40 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A93A1E] dark:text-[#E2603C]">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          TELECEL
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/40 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        AIRTELTIGO
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-semibold text-[#1F5C45] dark:text-[#4FA886]">
                Recipient Directory
              </span>
              <span>/</span>
              <span>Real-time Phone Insights</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Customers &amp; Recipients
            </h1>
            <p className="text-sm text-[#5C5A54] dark:text-[#9A968C] max-w-2xl leading-relaxed">
              Track recipient transaction history, frequent phone numbers, and repeat buyer volumes across all Ghana telecom carriers.
            </p>
          </div>

          <Link
            href="/dashboard/buy-now"
            className="inline-flex items-center gap-2 rounded-md bg-[#C84B2A] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] transition shrink-0"
          >
            <Zap strokeWidth={1.75} className="h-3.5 w-3.5" />
            New Bundle Dispatch
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white p-4 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Total Recipients
            </p>
            <Users strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {stats.totalCustomers}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Unique phone numbers</p>
        </div>

        <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Repeat Buyers
            </p>
            <Repeat strokeWidth={1.75} className="h-4 w-4 text-[#1F5C45] dark:text-[#4FA886]" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {stats.repeatCustomers}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">&gt; 1 successful order</p>
        </div>

        <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Total Dispatched
            </p>
            <ShoppingBag strokeWidth={1.75} className="h-4 w-4 text-[#966D07] dark:text-[#E0A921]" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {stats.totalOrders}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Bundles delivered</p>
        </div>

        <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Total Volume Spent
            </p>
            <Zap strokeWidth={1.75} className="h-4 w-4 text-[#1F5C45] dark:text-[#4FA886]" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {formatGHS(stats.totalSpend)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Recipient spend</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search strokeWidth={1.75} className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A54] dark:text-[#9A968C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer phone number (e.g. 0559876543)..."
            className="w-full h-10 rounded-md border border-[#DFDBD2] bg-white pl-10 pr-4 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {["ALL", "MTN", "TELECEL", "AIRTELTIGO"].map((net) => {
            const active = networkFilter === net;
            return (
              <button
                key={net}
                type="button"
                onClick={() => setNetworkFilter(net)}
                className={`rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-[#10100E]"
                    : "border-[#DFDBD2] bg-white text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                }`}
              >
                {net === "ALL" ? "All Networks" : net}
              </button>
            );
          })}
        </div>
      </div>

      {/* Customers Table / Mobile Cards */}
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
        {/* Mobile Customer Cards */}
        <div className="block sm:hidden divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
          {loading ? (
            <div className="p-8 text-center text-[#5C5A54] dark:text-[#9A968C]">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C84B2A] border-t-transparent" />
                <span>Loading directory...</span>
              </div>
            </div>
          ) : customers.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <Users strokeWidth={1.75} className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                No customer records found
              </p>
              <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                {search
                  ? `No phone numbers matched "${search}".`
                  : "Numbers you dispatch bundles to will automatically appear here."}
              </p>
            </div>
          ) : (
            customers.map((c) => (
              <div key={c.phoneNumber} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PhoneCall strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                    <span className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {c.phoneNumber}
                    </span>
                  </div>
                  {getNetworkBadge(c.network)}
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-2.5 text-center dark:border-[#2E2D28] dark:bg-[#22221E]">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] block">
                      Orders
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {c.totalOrders}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] block">
                      Delivered
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {c.totalVolumeGb > 0 ? `${c.totalVolumeGb} GB` : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] block">
                      Spend
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                      {formatGHS(c.totalSpend)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                    Last: {formatDateTime(c.lastOrderDate)}
                  </span>
                  <Link
                    href={`/dashboard/buy-now?phone=${encodeURIComponent(c.phoneNumber)}&network=${encodeURIComponent(c.network)}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#C84B2A] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E]"
                  >
                    <Zap strokeWidth={1.75} className="h-3 w-3" />
                    Send
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <th className="px-5 py-3">Recipient Number</th>
                <th className="px-4 py-3">Network</th>
                <th className="px-4 py-3">Orders Count</th>
                <th className="px-4 py-3">Data Delivered</th>
                <th className="px-4 py-3">Total Spend</th>
                <th className="px-4 py-3">Last Dispatched</th>
                <th className="px-5 py-3 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[#5C5A54] dark:text-[#9A968C]">
                    <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C84B2A] border-t-transparent" />
                      <span>Loading recipient directory...</span>
                    </div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                      <Users strokeWidth={1.75} className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      No customer records found
                    </p>
                    <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-sm mx-auto">
                      {search
                        ? `No phone numbers matched "${search}". Clear the search query to view all records.`
                        : "Numbers you dispatch data bundles to will automatically appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr
                    key={c.phoneNumber}
                    className="transition hover:bg-[#F6F4EF]/70 dark:hover:bg-[#22221E]/50"
                  >
                    <td className="px-5 py-3.5 font-bold text-[#141413] dark:text-[#F2EFE9]">
                      <div className="flex items-center gap-2">
                        <PhoneCall strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                        <span className="font-mono text-sm tabular-nums tracking-wide">{c.phoneNumber}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">{getNetworkBadge(c.network)}</td>
                    <td className="px-4 py-3.5 font-mono tabular-nums">
                      <span className="font-bold text-[#141413] dark:text-[#F2EFE9]">{c.totalOrders}</span>{" "}
                      <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                        ({c.successfulOrders} ok)
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {c.totalVolumeGb > 0 ? `${c.totalVolumeGb} GB` : "—"}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                      {formatGHS(c.totalSpend)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {formatDateTime(c.lastOrderDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/buy-now?phone=${encodeURIComponent(c.phoneNumber)}&network=${encodeURIComponent(c.network)}`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] transition hover:bg-[#C84B2A] hover:text-white dark:border-[#E2603C]/40 dark:text-[#E2603C] dark:hover:bg-[#E2603C] dark:hover:text-[#10100E]"
                      >
                        <Zap strokeWidth={1.75} className="h-3 w-3" />
                        Send Bundle
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
