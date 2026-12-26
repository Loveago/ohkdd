"use client";

import * as React from "react";
import { PageHeader, EmptyState, Spinner } from "@/components/shared";
import { StatusBadge } from "@/components/status-badge";
import { BatchStatusBadge, BatchStatsChips, type BatchStats } from "@/components/batches/batch-ui";
import { ProgressBar } from "@/components/ui/progress";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { formatDateTime, formatGHS, sanitizeCustomerRefundNote } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import {
  ChevronRight,
  FileWarning,
  Layers,
  Search,
  Clock,
  Eye,
  CheckCircle2,
  Smartphone,
  Code2,
  LayoutGrid,
  List,
  Zap,
  Repeat,
  Signal,
  PhoneCall,
} from "lucide-react";
import Link from "next/link";
import { NotReceivedReportDetailDialog } from "@/components/orders/not-received-report-dialog";
import { OrderDateFilter, getTodayRange, getAllTimeRange, type DateFilterValue } from "@/components/orders/order-date-filter";

const NETWORKS = ["MTN", "TELECEL", "AIRTELTIGO", "AIRTELTIGO_BIGTIME"] as const;
const BATCH_STATUSES = ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED", "REFUNDED"];

type ViewMode = "batches" | "single" | "api";

interface BatchRow {
  id: string;
  batchCode: string;
  network: string;
  status: string;
  totalRecipients: number;
  totalGb: number;
  totalAmount: number;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string | null;
  stats: BatchStats;
  progress: number;
}

interface DetailOrder {
  id: number;
  phoneNumber: string;
  network: string;
  gbAmount: number;
  amount: number;
  status: string;
  failureReason: string | null;
  exportCount: number;
  lastExportedAt: string | null;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string | null;
  deliveryReports?: { id: string; seq?: number; status: string; proofImageMime?: string | null }[];
  _hasReportedLocally?: boolean;
}

interface UserOrderRow {
  id: number;
  phoneNumber: string;
  network: string;
  gbAmount: number;
  amount: number;
  status: string;
  source?: string;
  externalReference?: string | null;
  apiCredential?: { name: string; keyPrefix: string } | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string | null;
  batch?: { id: string; batchCode: string; status: string } | null;
  deliveryReports?: { id: string; seq?: number; status: string; proofImageMime?: string | null }[];
  _hasReportedLocally?: boolean;
}

interface BatchDetail {
  batch: BatchRow & { updatedAt: string; completedAt?: string | null };
  orders: DetailOrder[];
  stats: BatchStats;
  progress: number;
  exports: Array<{ id: string; exportCode: string; network: string; isReexport: boolean; createdAt: string }>;
}

const selectCls =
  "h-8 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-2.5 py-0 font-mono text-[11px] font-medium text-[#141413] dark:text-[#F2EFE9] outline-none transition-colors focus:border-[#C84B2A] dark:focus:border-[#E2603C] shrink-0 [&>option]:bg-white dark:[&>option]:bg-[#181815]";

export default function OrdersPage() {
  const { toast } = useToast();
  const [viewMode, setViewMode] = React.useState<ViewMode>("single");
  const [displayStyle, setDisplayStyle] = React.useState<"cards" | "table">("table");

  // Filter state
  const [network, setNetwork] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [sourceFilter, setSourceFilter] = React.useState<"" | "DIRECT" | "BATCH" | "API">("");
  const [q, setQ] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState<DateFilterValue>(getTodayRange());
  const [page, setPage] = React.useState(1);
  const [pages, setPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);

  // Batches state
  const [rows, setRows] = React.useState<BatchRow[]>([]);

  // Single orders state
  const [singleOrders, setSingleOrders] = React.useState<UserOrderRow[]>([]);
  const [singleTotal, setSingleTotal] = React.useState(0);

  // API orders state
  const [apiOrders, setApiOrders] = React.useState<UserOrderRow[]>([]);
  const [apiTotal, setApiTotal] = React.useState(0);

  // Detail dialog state
  const [detail, setDetail] = React.useState<BatchDetail | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [batchSearch, setBatchSearch] = React.useState("");
  const [submittingReportId, setSubmittingReportId] = React.useState<number | null>(null);
  const [viewReportId, setViewReportId] = React.useState<string | null>(null);

  // Auto-switch to single view when searching for a phone number (unless already in api view)
  React.useEffect(() => {
    if (viewMode !== "api" && /\d{3,}/.test(q.trim())) {
      setViewMode("single");
    }
  }, [q, viewMode]);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: viewMode === "batches" ? "12" : "15",
    });
    if (network) params.set("network", network);
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    if (dateFilter.from) params.set("from", dateFilter.from);
    if (dateFilter.to) params.set("to", dateFilter.to);

    try {
      if (viewMode === "api") {
        params.set("source", "API");
        const res = await fetch(`/api/orders?${params}`);
        const json = await res.json();
        if (res.ok) {
          setApiOrders(json.data ?? []);
          setApiTotal(json.total ?? 0);
          setPages(json.pages ?? 1);
        }
      } else if (viewMode === "single") {
        // Show ALL orders (direct, batch, and API) unless the user picks a specific source filter
        if (sourceFilter) params.set("source", sourceFilter);
        const res = await fetch(`/api/orders?${params}`);
        const json = await res.json();
        if (res.ok) {
          setSingleOrders(json.data ?? []);
          setSingleTotal(json.total ?? 0);
          setPages(json.pages ?? 1);
        }
      } else {
        const res = await fetch(`/api/orders/batches?${params}`);
        const json = await res.json();
        if (res.ok) {
          setRows(json.data ?? []);
          setPages(json.pages ?? 1);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [page, network, status, sourceFilter, q, dateFilter, viewMode]);

  React.useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    // Pre-populate in-modal search with q if searching for a number
    setBatchSearch(q.trim());
    try {
      const res = await fetch(`/api/orders/batches/${id}`);
      const json = await res.json();
      if (res.ok) setDetail(json);
      else toast(json.error ?? "Failed to load batch", "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const directReportOrder = async (order: { id: number }) => {
    setSubmittingReportId(order.id);
    try {
      const res = await fetch("/api/reports/not-received", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, reason: "Data not received" }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Failed to file report", "error");
        return;
      }
      toast("Report submitted — our team will investigate", "success");

      // Update local state in single orders
      setSingleOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                _hasReportedLocally: true,
                deliveryReports: [{ id: json.report?.id ?? json.id ?? "", status: "UNDER_REVIEW" }],
              }
            : o
        )
      );

      // Update local state in batch detail if open
      if (detail) {
        setDetail({
          ...detail,
          orders: detail.orders.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  _hasReportedLocally: true,
                  deliveryReports: [{ id: json.report?.id ?? json.id ?? "", status: "UNDER_REVIEW" }],
                }
              : o
          ),
        });
      }
    } catch {
      toast("Error submitting report", "error");
    } finally {
      setSubmittingReportId(null);
    }
  };

  const filteredModalOrders = React.useMemo(() => {
    if (!detail) return [];
    if (!batchSearch.trim()) return detail.orders;
    const s = batchSearch.trim().toLowerCase();
    return detail.orders.filter(
      (o) =>
        o.phoneNumber.toLowerCase().includes(s) ||
        orderCode(o.id).toLowerCase().includes(s) ||
        `cf-${10000 + o.id}`.includes(s) ||
        `tsk-${10000 + o.id}`.includes(s) ||
        `mcd-${10000 + o.id}`.includes(s) ||
        String(o.id).includes(s)
    );
  }, [detail, batchSearch]);

  const renderReportButton = (o: DetailOrder | UserOrderRow) => {
    const isCompleted = o.status === "SUCCESS" || o.status === "COMPLETED";
    const hasReports = (o.deliveryReports && o.deliveryReports.length > 0) || o._hasReportedLocally;

    if (!isCompleted && !hasReports) return null;

    const rep = (o.deliveryReports && o.deliveryReports[0]) || (o._hasReportedLocally ? { id: "", status: "UNDER_REVIEW" } : null);
    const isSubmitting = submittingReportId === o.id;

    if (rep) {
      const isDelivered = rep.status === "DELIVERED" || rep.status === "CONFIRM_SENT";
      const isResolved = rep.status === "RESOLVED";
      const isRefunded = rep.status === "REFUNDED";
      const hasProof = Boolean((rep as any).proofImageMime);

      let badgeText = "Under Review";
      let badgeCls = "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20";
      if (isDelivered) {
        badgeText = hasProof ? "Confirmed Sent (Proof)" : "Confirm Sent";
        badgeCls = "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      } else if (isResolved) {
        badgeText = "Resolved";
        badgeCls = "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
      } else if (isRefunded) {
        badgeText = "Refunded";
        badgeCls = "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20";
      } else if (rep.status === "REJECTED") {
        badgeText = "Rejected";
        badgeCls = "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
      }

      return (
        <button
          type="button"
          disabled={!rep.id}
          onClick={() => { if (rep.id) setViewReportId(rep.id); }}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${badgeCls} ${
            rep.id ? "cursor-pointer hover:opacity-80" : "cursor-default opacity-80"
          }`}
          title={rep.id ? "Click to view review status and delivery proof" : "Under Review"}
        >
          <Clock className="h-3 w-3" />
          <span>{badgeText}</span>
          {hasProof && <Eye className="h-3 w-3 ml-0.5" />}
        </button>
      );
    }

    if (!isCompleted) return null;

    return (
      <Button
        size="sm"
        variant="ghost"
        className="text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10"
        onClick={() => directReportOrder(o)}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <Spinner className="h-3.5 w-3.5 mr-1" />
        ) : (
          <FileWarning className="h-3.5 w-3.5 mr-1" />
        )}
        {isSubmitting ? "Submitting…" : "Report"}
      </Button>
    );
  };

  const currentOrders = viewMode === "api" ? apiOrders : singleOrders;
  const metrics = React.useMemo(() => {
    const totalCount = viewMode === "api" ? apiTotal : singleTotal;
    const totalGb = currentOrders.reduce((sum, o) => sum + (o.gbAmount || 0), 0);
    const totalAmount = currentOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    const deliveredCount = currentOrders.filter((o) => o.status === "SUCCESS" || o.status === "COMPLETED").length;
    const successRate = currentOrders.length > 0 ? Math.round((deliveredCount / currentOrders.length) * 100) : 100;
    return { totalCount, totalGb, totalAmount, successRate };
  }, [currentOrders, viewMode, apiTotal, singleTotal]);

  return (
    <div className="space-y-6">
      {/* ── RULED ORDERS HEADER & TELEMETRY STRIP ─────────────────────────── */}
      <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] p-4 sm:p-5 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-semibold text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/25 dark:text-[#52B788]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#52B788]" />
                Orders &amp; Dispatch Stream
              </span>
              <span>· Live Manifest</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
              Order Fulfillment Hub
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5A54] dark:text-[#9A968C] max-w-2xl leading-relaxed">
              Real-time audit log of dispatched data packages. Inspect delivery timestamps, carrier networks, and re-order in one click.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/buy-now"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] px-4 text-xs font-semibold text-white transition-colors"
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={1.75} />
              New Dispatch
            </Link>
          </div>
        </div>

        {/* Telemetry Metrics Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 mt-4 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
          <div className="space-y-0.5">
            <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Query Total</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{metrics.totalCount} orders</p>
          </div>
          <div className="space-y-0.5">
            <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Volume</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{metrics.totalGb} GB</p>
          </div>
          <div className="space-y-0.5">
            <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Avg Order Value</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#1F5C45] dark:text-[#52B788]">
              {formatGHS(metrics.totalCount > 0 ? metrics.totalAmount / metrics.totalCount : 0)}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Total Value</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">{formatGHS(metrics.totalAmount)}</p>
          </div>
        </div>
      </div>

      {/* View mode toggle + Search + Layout Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
        {/* View mode toggle */}
        <div className="flex items-center gap-0.5 w-full sm:w-auto overflow-x-auto rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-1 text-xs font-semibold dark:border-[#2E2D28] dark:bg-[#181815]">
          <button
            type="button"
            onClick={() => {
              setViewMode("single");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 rounded-sm px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "single"
                ? "bg-[#C84B2A] dark:bg-[#E2603C] text-white"
                : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
            }`}
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>All Orders</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("api");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 rounded-sm px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "api"
                ? "bg-[#C84B2A] dark:bg-[#E2603C] text-white"
                : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>API Orders</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("batches");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 rounded-sm px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "batches"
                ? "bg-[#C84B2A] dark:bg-[#E2603C] text-white"
                : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Batches</span>
          </button>
        </div>

        {/* Search box */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
          <input
            className="w-full h-9 rounded-md bg-[#FFFFFF] dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] pl-9 pr-4 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C] transition-colors"
            placeholder="Search phone, batch code, or reference…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {/* Cards vs Table Layout Switcher */}
        <div className="flex items-center gap-0.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setDisplayStyle("cards")}
            className={`p-1.5 rounded-sm transition-colors cursor-pointer ${
              displayStyle === "cards"
                ? "bg-[#141413] dark:bg-[#F2EFE9] text-[#F6F4EF] dark:text-[#10100E]"
                : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
            }`}
            title="Cards View"
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => setDisplayStyle("table")}
            className={`p-1.5 rounded-sm transition-colors cursor-pointer ${
              displayStyle === "table"
                ? "bg-[#141413] dark:bg-[#F2EFE9] text-[#F6F4EF] dark:text-[#10100E]"
                : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
            }`}
            title="Table View"
          >
            <List className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Filter chips row */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {["", ...NETWORKS].map((n) => (
              <button
                key={n || "all"}
                onClick={() => {
                  setNetwork(n);
                  setPage(1);
                }}
                className={
                  "rounded-sm border px-2.5 h-8 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer " +
                  (network === n
                    ? "border-[#141413] bg-[#141413] text-[#F6F4EF] dark:border-[#F2EFE9] dark:bg-[#F2EFE9] dark:text-[#10100E]"
                    : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]")
                }
              >
                {n ? (n === "AIRTELTIGO" ? "AT iShare" : n === "AIRTELTIGO_BIGTIME" ? "AT Big Time" : n) : "All"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <OrderDateFilter
              value={dateFilter}
              onChange={(df) => {
                setDateFilter(df);
                setPage(1);
              }}
            />
            {viewMode === "single" && (
              <select
                className={selectCls}
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value as "" | "DIRECT" | "BATCH" | "API");
                  setPage(1);
                }}
                aria-label="Filter by order source"
              >
                <option value="">All sources</option>
                <option value="DIRECT">Direct</option>
                <option value="BATCH">Batch</option>
                <option value="API">API</option>
              </select>
            )}
            <select
              className={selectCls}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {BATCH_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] py-12">
          <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
        </div>
      ) : viewMode === "single" ? (
        /* ── Single Orders View ── */
        singleOrders.length === 0 ? (
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815]">
            <EmptyState
              icon={Search}
              title={q ? `No orders found for "${q}"` : "No individual orders found"}
              description={
                q
                  ? "Check the phone number or adjust your date filter to find this order."
                  : "Orders you send will appear here individually."
              }
              action={
                dateFilter.mode !== "all" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDateFilter(getAllTimeRange());
                      setPage(1);
                    }}
                  >
                    View All Time Orders
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : displayStyle === "cards" ? (
          /* ── Visual Telemetry Cards Grid ── */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {singleOrders.map((o) => {
              const isMtn = o.network.includes("MTN");
              const isTelecel = o.network.includes("TELECEL");
              const carrierColor = isMtn ? "#B8860B" : isTelecel ? "#B3261E" : "#1F4E79";

              return (
                <div
                  key={o.id}
                  className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-5 shadow-sm transition hover:border-[#C84B2A] dark:hover:border-[#E2603C] hover:shadow-lg flex flex-col justify-between gap-4 group"
                >
                  {/* Top Row: Carrier tag + Order Code + Source Stamp + Status */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: carrierColor }}
                      />
                      <span className="font-mono text-xs font-semibold text-[#C84B2A] dark:text-[#E2603C] truncate">
                        {orderCode(o.id)}
                      </span>
                      {o.source === "API" ? (
                        <span className="inline-flex items-center rounded-sm border border-[#1F4E79]/30 bg-[#1F4E79]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1F4E79] dark:border-[#5B9BD5]/30 dark:text-[#7EB5E4] shrink-0">
                          API{o.apiCredential?.keyPrefix ? ` · ${o.apiCredential.keyPrefix}` : ""}
                        </span>
                      ) : o.batch ? (
                        <button
                          type="button"
                          onClick={() => openDetail(o.batch!.id)}
                          className="inline-flex items-center rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#8F6700] dark:border-[#E5B842]/30 dark:text-[#E5B842] hover:underline shrink-0 cursor-pointer"
                        >
                          BATCH · {o.batch.batchCode}
                        </button>
                      ) : (
                        <span className="inline-flex items-center rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#5C5A54] dark:text-[#9A968C] shrink-0">
                          DIRECT
                        </span>
                      )}
                    </div>
                    <StatusBadge status={o.status} />
                  </div>

                  {/* Middle Row: Phone Number + Bundle Allocation */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PhoneCall className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C] transition-colors" strokeWidth={1.75} />
                        <span className="font-mono text-base font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-wide">
                          {o.phoneNumber}
                        </span>
                      </div>
                      <span
                        className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: `${carrierColor}20`,
                          color: carrierColor,
                        }}
                      >
                        {o.network}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between pt-1">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {o.gbAmount} GB Non-Expiry
                      </span>
                      <span className="text-base font-semibold text-[#C84B2A] dark:text-[#E2603C] font-mono">
                        {formatGHS(o.amount)}
                      </span>
                    </div>

                    {o.failureReason && (
                      <p
                        className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-2 text-[11px] text-rose-400 font-medium truncate"
                        title={sanitizeCustomerRefundNote(o.failureReason, o.amount) ?? o.failureReason}
                      >
                        {sanitizeCustomerRefundNote(o.failureReason, o.amount)}
                      </p>
                    )}
                  </div>

                  {/* Bottom Row: Timestamp + Action Buttons */}
                  <div className="pt-3 border-t border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between text-xs">
                    <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      {formatDateTime(o.createdAt)}
                    </span>

                    <div className="flex items-center gap-2">
                      {renderReportButton(o)}
                      <Link
                        href={`/dashboard/buy-now?phone=${encodeURIComponent(o.phoneNumber)}&network=${encodeURIComponent(o.network)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C84B2A]/30 dark:border-[#E2603C]/30 bg-[#C84B2A]/10 dark:bg-[#E2603C]/15 px-2.5 py-1 text-xs font-semibold text-[#C84B2A] dark:text-[#E2603C] hover:bg-[#C84B2A] dark:hover:bg-[#E2603C] hover:text-white transition"
                        title="Re-order to this recipient"
                      >
                        <Repeat className="h-3 w-3" />
                        <span>Re-order</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── Compact Table ── */
          <div className="overflow-hidden rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white shadow-sm dark:bg-[#181815]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 text-xs font-bold uppercase tracking-wider text-[#5C5A54] dark:bg-[#10100E] dark:text-[#9A968C]">
                  <tr>
                    <th className="px-5 py-3.5">Order</th>
                    <th className="px-4 py-3.5">Phone Number</th>
                    <th className="px-4 py-3.5">Network</th>
                    <th className="px-4 py-3.5">Bundle</th>
                    <th className="px-4 py-3.5">Amount</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Delivered At</th>
                    <th className="px-4 py-3.5">Source</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                  {singleOrders.map((o) => (
                    <tr key={o.id} className="transition-colors hover:bg-[#F6F4EF] dark:hover:bg-white/[0.03]">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-bold text-slate-900 dark:text-[#E2603C]">
                          {orderCode(o.id)}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5C5A54] dark:text-[#9A968C]">{formatDateTime(o.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {o.phoneNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-lg bg-[#EDEAE2] px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                          {o.network}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                        {o.gbAmount} GB
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#141413] dark:text-[#F2EFE9] font-mono text-[#C84B2A] dark:text-[#E2603C]">
                        {formatGHS(o.amount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={o.status} />
                        {o.failureReason && (
                          <p
                            className="mt-1 max-w-[170px] truncate text-[11px] text-red-500"
                            title={sanitizeCustomerRefundNote(o.failureReason, o.amount) ?? o.failureReason}
                          >
                            {sanitizeCustomerRefundNote(o.failureReason, o.amount)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                        {o.status === "SUCCESS" || o.status === "COMPLETED" ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#1F5C45] dark:text-[#52B788]">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            {formatDateTime(o.completedAt ?? o.updatedAt ?? o.createdAt)}
                          </span>
                        ) : o.status === "PROCESSING" ? (
                          <span className="text-[11px] font-medium text-sky-600 dark:text-sky-400">In progress…</span>
                        ) : o.status === "FAILED" ? (
                          <span className="text-[11px] font-medium text-red-500 dark:text-red-400">Failed</span>
                        ) : (
                          <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {o.source === "API" ? (
                          <div className="flex flex-col items-start gap-0.5">
                            <span className="inline-flex items-center rounded-sm border border-[#1F4E79]/30 bg-[#1F4E79]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1F4E79] dark:border-[#5B9BD5]/30 dark:text-[#7EB5E4]">
                              API
                            </span>
                            {(o.apiCredential?.name || o.apiCredential?.keyPrefix) && (
                              <span className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C] truncate max-w-[120px]">
                                {o.apiCredential?.name || o.apiCredential?.keyPrefix}
                              </span>
                            )}
                          </div>
                        ) : o.batch ? (
                          <div className="flex flex-col items-start gap-0.5">
                            <span className="inline-flex items-center rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#8F6700] dark:border-[#E5B842]/30 dark:text-[#E5B842]">
                              BATCH
                            </span>
                            <button
                              type="button"
                              onClick={() => openDetail(o.batch!.id)}
                              className="font-mono text-[10px] font-semibold text-[#C84B2A] dark:text-[#E2603C] underline-offset-2 hover:underline cursor-pointer"
                              title="View batch containing this order"
                            >
                              {o.batch.batchCode}
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#5C5A54] dark:text-[#9A968C]">
                            DIRECT
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">{renderReportButton(o)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : viewMode === "api" ? (
        /* ── API Orders View ── */
        apiOrders.length === 0 ? (
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-12 text-center">
            <EmptyState
              icon={Code2}
              title={q ? `No API orders found for "${q}"` : "No API orders found"}
              description={
                q
                  ? "Check the phone number, reference, or adjust your date filter."
                  : "Orders placed via your Developer API keys will appear here with an API- reference."
              }
              action={
                dateFilter.mode !== "all" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDateFilter(getAllTimeRange());
                      setPage(1);
                    }}
                    className="border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#10100E] text-slate-800 dark:text-white hover:border-[#C84B2A] dark:hover:border-[#E2603C]"
                  >
                    View All Time API Orders
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile card list */}
            <div className="flex flex-col gap-3 sm:hidden">
              {apiOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#1F4E79] dark:text-[#7EB5E4]">
                        {`API-${o.id}`}
                      </p>
                      {o.externalReference && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C] truncate" title={o.externalReference}>
                          Ref: {o.externalReference}
                        </p>
                      )}
                      <p className="mt-0.5 text-[11px] text-[#5C5A54]">{formatDateTime(o.createdAt)}</p>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[#5C5A54] uppercase text-[10px] font-bold">Recipient</span>
                      <p className="font-mono font-bold text-[#141413] dark:text-[#F2EFE9] truncate">
                        {o.phoneNumber}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#5C5A54] uppercase text-[10px] font-bold">Carrier</span>
                      <p>
                        <span className="inline-flex rounded-md bg-[#EDEAE2] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          {o.network}
                        </span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[#5C5A54] uppercase text-[10px] font-bold">Volume</span>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{o.gbAmount} GB</p>
                    </div>
                    <div>
                      <span className="text-[#5C5A54] uppercase text-[10px] font-bold">Amount</span>
                      <p className="font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">{formatGHS(o.amount)}</p>
                    </div>
                  </div>

                  {o.failureReason && (
                    <p
                      className="mt-2 truncate text-[11px] text-rose-500 dark:text-rose-400 bg-rose-500/10 p-1.5 rounded-lg border border-rose-500/20"
                      title={sanitizeCustomerRefundNote(o.failureReason, o.amount) ?? o.failureReason}
                    >
                      {sanitizeCustomerRefundNote(o.failureReason, o.amount)}
                    </p>
                  )}

                  {(o.status === "SUCCESS" || o.status === "COMPLETED") && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] font-mono text-[#C84B2A] dark:text-[#E2603C]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Delivered: {formatDateTime(o.completedAt ?? o.updatedAt ?? o.createdAt)}
                    </p>
                  )}

                  <div className="mt-3 flex justify-end">{renderReportButton(o)}</div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815]  sm:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#10100E] text-xs font-bold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    <tr>
                      <th className="px-5 py-3.5">API Order</th>
                      <th className="px-4 py-3.5">Client Reference</th>
                      <th className="px-4 py-3.5">Phone Number</th>
                      <th className="px-4 py-3.5">Network</th>
                      <th className="px-4 py-3.5">Bundle</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Delivered At</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                    {apiOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#EDEAE2]/60 dark:hover:bg-white/[0.03] transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-bold text-[#1F4E79] dark:text-[#7EB5E4]">
                            {`API-${o.id}`}
                          </p>
                          <p className="text-[11px] text-[#5C5A54] font-mono">{formatDateTime(o.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                          {o.externalReference ? (
                            <span className="rounded bg-[#EDEAE2] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] px-2 py-0.5">
                              {o.externalReference}
                            </span>
                          ) : (
                            <span className="text-[#5C5A54] dark:text-[#9A968C] dark:text-slate-600">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-[#141413] dark:text-[#F2EFE9]">
                          {o.phoneNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                              o.network === "MTN"
                                ? "bg-amber-400/15 text-amber-700 dark:text-amber-300 border border-amber-400/30"
                                : o.network === "TELECEL"
                                ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                                : "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30"
                            }`}
                          >
                            {o.network}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                          {o.gbAmount} GB
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                          {formatGHS(o.amount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={o.status} />
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          {o.status === "SUCCESS" || o.status === "COMPLETED" ? (
                            <span className="text-[11px] font-mono text-[#C84B2A] dark:text-[#E2603C]">
                              {formatDateTime(o.completedAt ?? o.updatedAt ?? o.createdAt)}
                            </span>
                          ) : o.status === "FAILED" ? (
                            <span className="text-[11px] font-medium text-rose-500 dark:text-rose-400">Failed</span>
                          ) : (
                            <span className="text-[11px] text-[#5C5A54]">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-1.5">{renderReportButton(o)}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )
      ) : rows.length === 0 ? (
        /* ── Batches Empty State ── */
        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-12 text-center">
          {dateFilter.mode !== "all" ? (
            <EmptyState
              icon={Layers}
              title={`No batches found for ${dateFilter.label}`}
              description="No order batches were created on this date. You can pick another date using the calendar or view all time."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDateFilter(getAllTimeRange());
                    setPage(1);
                  }}
                  className="border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#10100E] text-slate-800 dark:text-white hover:border-[#C84B2A] dark:hover:border-[#E2603C]"
                >
                  View All Time Batches
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Layers}
              title="No batches yet"
              description="Batches from previous dispatches are archived here."
            />
          )}
        </div>
      ) : (
        /* ── Batches View ── */
        <>
          {/* Mobile card list */}
          <div className="flex flex-col gap-3 sm:hidden">
            {rows.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => openDetail(b.id)}
                className="w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-4 text-left shadow-sm transition active:scale-[0.99] hover:border-[#C84B2A] dark:hover:border-[#E2603C]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#C84B2A] dark:text-[#E2603C]">{b.batchCode}</p>
                    <p className="mt-0.5 text-[11px] text-[#5C5A54]">Sent: {formatDateTime(b.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <BatchStatusBadge status={b.status} />
                    <span className="inline-flex rounded-lg bg-[#EDEAE2] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                      {b.network}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[#5C5A54] uppercase text-[10px]">Recipients</span>
                    <p className="font-bold text-[#141413] dark:text-[#F2EFE9]">
                      {b.stats.total || b.totalRecipients}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#5C5A54] uppercase text-[10px]">Total GB</span>
                    <p className="font-bold text-[#141413] dark:text-[#F2EFE9]">{b.totalGb} GB</p>
                  </div>
                  <div>
                    <span className="text-[#5C5A54] uppercase text-[10px]">Value</span>
                    <p className="font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">{formatGHS(b.totalAmount)}</p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center gap-2">
                    <ProgressBar value={b.stats.completed + b.stats.cancelled} total={b.stats.total} />
                    <span className="text-xs font-bold text-[#C84B2A] dark:text-[#E2603C] font-mono">{b.progress}%</span>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-end gap-1 text-[11px] font-bold text-[#C84B2A] dark:text-[#E2603C]">
                  View details <ChevronRight className="h-3 w-3" />
                </div>
              </button>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815]  sm:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#10100E] text-xs font-bold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  <tr>
                    <th className="px-5 py-3.5">Batch Code</th>
                    <th className="px-4 py-3.5">Network</th>
                    <th className="px-4 py-3.5">Recipients</th>
                    <th className="px-4 py-3.5">Total GB</th>
                    <th className="px-4 py-3.5">Total Value</th>
                    <th className="px-4 py-3.5">Progress</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                  {rows.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => openDetail(b.id)}
                      className="cursor-pointer transition-colors hover:bg-[#EDEAE2]/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-bold text-[#C84B2A] dark:text-[#E2603C]">
                          {b.batchCode}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5C5A54] font-mono">Sent: {formatDateTime(b.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-lg bg-[#EDEAE2] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                          {b.network}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#141413] dark:text-[#F2EFE9]">
                        {b.stats.total || b.totalRecipients}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#141413] dark:text-[#F2EFE9]">
                        {b.totalGb} GB
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                        {formatGHS(b.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex w-32 items-center gap-2">
                          <ProgressBar value={b.stats.completed + b.stats.cancelled} total={b.stats.total} />
                          <span className="text-xs font-bold text-[#C84B2A] dark:text-[#E2603C] font-mono">{b.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <BatchStatusBadge status={b.status} />
                        {(b.status === "COMPLETED" || b.completedAt) && (
                          <span className="mt-1 block text-[11px] text-[#5C5A54] font-mono">
                            {formatDateTime(b.completedAt ?? b.updatedAt ?? b.createdAt)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDetail(b.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#10100E] px-3 py-1 text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors hover:border-[#C84B2A] dark:hover:border-[#E2603C] hover:text-[#C84B2A] dark:hover:text-[#E2603C]"
                        >
                          Details <ChevronRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#5C5A54]">Page {page} of {pages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      <Dialog
        open={!!detail || detailLoading}
        onClose={() => setDetail(null)}
        title={detail ? <span className="font-mono">{detail.batch.batchCode}</span> : "Batch"}
        description={
          detail
            ? `${detail.batch.network} · ${formatDateTime(detail.batch.createdAt)} · ${detail.batch.totalGb} GB · ${formatGHS(detail.batch.totalAmount)}`
            : undefined
        }
        className="max-w-4xl"
      >
        {detailLoading || !detail ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BatchStatusBadge status={detail.batch.status} />
                  <ProgressBar
                    value={detail.stats.completed + detail.stats.cancelled}
                    total={detail.stats.total}
                    className="max-w-xs"
                  />
                  <span className="text-xs font-bold font-mono text-[#C84B2A] dark:text-[#E2603C]">{detail.progress}%</span>
                </div>
                {(detail.batch.status === "COMPLETED" || detail.batch.completedAt) && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-[#15803D]/10 dark:bg-[#22C55E]/15 border border-[#15803D]/25 dark:border-[#22C55E]/30 px-3 py-1 text-xs font-semibold text-[#15803D] dark:text-[#22C55E]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D] dark:text-[#22C55E]" />
                    <span>Delivered at {formatDateTime(detail.batch.completedAt ?? detail.batch.updatedAt ?? detail.batch.createdAt)}</span>
                  </div>
                )}
              </div>
              <BatchStatsChips stats={detail.stats} className="mt-2" />
            </div>

            {/* In-batch search / filter */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" />
                <input
                  className={selectCls + " h-8 w-full pl-8 text-xs"}
                  placeholder="Filter phone number in batch…"
                  value={batchSearch}
                  onChange={(e) => setBatchSearch(e.target.value)}
                />
              </div>
              {batchSearch.trim() && (
                <div className="flex items-center gap-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  <span>
                    Showing {filteredModalOrders.length} of {detail.orders.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBatchSearch("")}
                    className="font-bold text-[#C84B2A] dark:text-[#E2603C] hover:underline"
                  >
                    Clear filter
                  </button>
                </div>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto rounded-xl border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#10100E]">
              {filteredModalOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#5C5A54] dark:text-[#9A968C] font-mono">
                  No orders in this batch match &quot;{batchSearch}&quot;.
                  <button
                    type="button"
                    onClick={() => setBatchSearch("")}
                    className="ml-1.5 font-bold text-[#C84B2A] dark:text-[#E2603C] hover:underline"
                  >
                    Clear filter
                  </button>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-[#EDEAE2]/60 dark:bg-[#10100E] border-b border-[#DFDBD2] dark:border-[#2E2D28]">
                    <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      <th className="px-3 py-2">Order</th>
                      <th className="px-3 py-2">Phone</th>
                      <th className="px-3 py-2">Size</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Delivered At</th>
                      <th className="px-3 py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                    {filteredModalOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#EDEAE2]/60 dark:hover:bg-white/[0.03]">
                        <td className="px-3 py-2 font-mono text-xs font-bold text-[#C84B2A] dark:text-[#E2603C]">{orderCode(o.id)}</td>
                        <td className="px-3 py-2 font-mono font-bold text-[#141413] dark:text-[#F2EFE9]">{o.phoneNumber}</td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">{o.gbAmount} GB</td>
                        <td className="px-3 py-2">
                          <StatusBadge status={o.status} />
                          {o.failureReason && (
                            <p
                              className="mt-0.5 max-w-[150px] truncate text-[11px] text-rose-500 dark:text-rose-400"
                              title={sanitizeCustomerRefundNote(o.failureReason, o.amount) ?? o.failureReason}
                            >
                              {sanitizeCustomerRefundNote(o.failureReason, o.amount)}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-2 text-xs whitespace-nowrap">
                          {o.status === "SUCCESS" || o.status === "COMPLETED" ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[#C84B2A] dark:text-[#E2603C]">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              {formatDateTime(o.completedAt ?? o.updatedAt ?? o.createdAt)}
                            </span>
                          ) : o.status === "PROCESSING" ? (
                            <span className="text-[11px] font-medium text-cyan-400">In progress…</span>
                          ) : o.status === "FAILED" ? (
                            <span className="text-[11px] font-medium text-rose-400">Failed</span>
                          ) : (
                            <span className="text-[11px] text-[#5C5A54] font-mono">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-1.5">
                            {renderReportButton(o)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {detail.exports.length > 0 && (
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Processed in {detail.exports.length} export file{detail.exports.length === 1 ? "" : "s"}:{" "}
                {detail.exports.map((e) => e.exportCode).join(", ")}
              </p>
            )}
          </div>
        )}
      </Dialog>

      <NotReceivedReportDetailDialog
        reportId={viewReportId}
        open={!!viewReportId}
        onClose={() => setViewReportId(null)}
      />
    </div>
  );
}

