"use client";

import * as React from "react";
import { EmptyState, Spinner } from "@/components/shared";
import { NotReceivedReportDetailDialog } from "@/components/orders/not-received-report-dialog";
import { DeliveryReportStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { orderCode } from "@/lib/utils";
import { deliveryReportCode, formatDateTime, sanitizeCustomerRefundNote } from "@/lib/types";
import { OrderDateFilter, getTodayRange, getAllTimeRange, type DateFilterValue } from "@/components/orders/order-date-filter";
import {
  CheckCircle2,
  CheckCheck,
  ClipboardList,
  Clock,
  FileWarning,
  Search,
  RotateCcw,
} from "lucide-react";

interface MyReportRow {
  id: string;
  seq: number;
  code: string;
  status: string;
  reason: string | null;
  adminResponse: string | null;
  createdAt: string;
  order: {
    id: number;
    phoneNumber: string;
    network: string;
    gbAmount: number;
    amount: number;
    status: string;
  };
}

interface Stats {
  total: number;
  underReview?: number;
  confirmSent?: number;
  resolved?: number;
  refunded?: number;
  open?: number;
  investigating?: number;
  closed?: number;
}

const statusInputCls =
  "h-9 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] outline-none transition-colors focus:border-[#C84B2A] dark:focus:border-[#E2603C] [&>option]:bg-white dark:[&>option]:bg-[#181815]";

export default function NotReceivedPage() {
  const { toast } = useToast();
  const [myReports, setMyReports] = React.useState<MyReportRow[]>([]);
  const [myStats, setMyStats] = React.useState<Stats>({ total: 0, underReview: 0, confirmSent: 0, resolved: 0, refunded: 0 });
  const [windowHours, setWindowHours] = React.useState<number>(24);
  const [total, setTotal] = React.useState(0);
  const [pages, setPages] = React.useState(1);
  const [page, setPage] = React.useState(1);
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState<DateFilterValue>(getTodayRange());
  const [loading, setLoading] = React.useState(true);
  const [viewReportId, setViewReportId] = React.useState<string | null>(null);

  const loadMyReports = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ view: "reports", page: String(page), pageSize: "15" });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (dateFilter.from) params.set("from", dateFilter.from);
    if (dateFilter.to) params.set("to", dateFilter.to);
    try {
      const res = await fetch(`/api/reports/not-received?${params}`);
      const json = await res.json();
      setMyReports(json.reports ?? []);
      setMyStats(json.stats ?? { total: 0, underReview: 0, confirmSent: 0, resolved: 0, refunded: 0 });
      if (typeof json.windowHours === "number" && json.windowHours > 0) {
        setWindowHours(json.windowHours);
      }
      setTotal(json.total ?? 0);
      setPages(json.pages ?? 1);
    } catch {
      toast("Failed to load reports", "error");
    } finally {
      setLoading(false);
    }
  }, [page, q, status, dateFilter, toast]);

  React.useEffect(() => {
    const t = setTimeout(loadMyReports, 250);
    return () => clearTimeout(t);
  }, [loadMyReports]);

  const tiles = [
    { label: "Total Reports", value: String(myStats.total), icon: ClipboardList, topRule: "border-t-[#141413] dark:border-t-[#F2EFE9]", cls: "text-[#141413] dark:text-[#F2EFE9]" },
    { label: "Under Review", value: String(myStats.underReview ?? myStats.open ?? 0), icon: Clock, topRule: "border-t-[#B8860B]", cls: "text-[#8F6700] dark:text-[#E5B842]" },
    { label: "Confirm Sent", value: String(myStats.confirmSent ?? 0), icon: CheckCheck, topRule: "border-t-[#1F4E79] dark:border-t-[#5B9BD5]", cls: "text-[#1F4E79] dark:text-[#7EB5E4]" },
    { label: "Resolved", value: String(myStats.resolved ?? 0), icon: CheckCircle2, topRule: "border-t-[#1F5C45] dark:border-t-[#52B788]", cls: "text-[#1F5C45] dark:text-[#52B788]" },
    { label: "Refunded", value: String(myStats.refunded ?? 0), icon: RotateCcw, topRule: "border-t-[#C84B2A] dark:border-t-[#E2603C]", cls: "text-[#C84B2A] dark:text-[#E2603C]" },
  ];

  return (
    <div className="space-y-5">
      {/* Ruled Header Banner */}
      <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] dark:border-[#2E2D28] dark:border-t-[#E2603C] bg-[#FFFFFF] dark:bg-[#181815] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[10px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-semibold text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/25 dark:text-[#52B788] whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#52B788]" />
                Delivery Resolution
              </span>
              <span className="whitespace-nowrap">· {windowHours}h Inquiry Window</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
              Order Dispute &amp; Delivery Reports
            </h1>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-2xl leading-relaxed">
              Track filed delivery inquiries, carrier investigation status, proof images, and wallet refunds.
            </p>
          </div>
        </div>
      </div>

      {/* Stats ledger strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tiles.map((t) => (
          <div
            key={t.label}
            className={`flex items-center gap-3 rounded-md border border-[#DFDBD2] border-t-2 dark:border-[#2E2D28] ${t.topRule} bg-[#FFFFFF] dark:bg-[#181815] p-3.5`}
          >
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] ${t.cls}`}>
              <t.icon className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className={`font-mono text-lg font-semibold tabular-nums tracking-tight ${t.cls}`}>{t.value}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest font-medium text-[#5C5A54] dark:text-[#9A968C] truncate">
                {t.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters + manifest list */}
      <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/50 dark:bg-[#22221E]/60 px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search phone or reason..."
              className="h-9 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#10100E] pl-9 pr-3 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 outline-none transition-colors focus:border-[#C84B2A] dark:focus:border-[#E2603C]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <OrderDateFilter
              value={dateFilter}
              onChange={(df) => {
                setDateFilter(df);
                setPage(1);
              }}
            />
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className={`${statusInputCls} w-36`}
            >
              <option value="">All Status</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="CONFIRM_SENT">Confirm Sent</option>
              <option value="RESOLVED">Resolved</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            {(q || status || dateFilter.mode !== "today") && (
              <button
                onClick={() => {
                  setQ("");
                  setStatus("");
                  setDateFilter(getAllTimeRange());
                  setPage(1);
                }}
                className="h-9 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 font-mono text-[11px] font-medium text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9] cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : myReports.length === 0 ? (
          dateFilter.mode !== "all" ? (
            <EmptyState
              icon={FileWarning}
              title={`No reports found for ${dateFilter.label}`}
              description="No delivery reports were filed on this date. Select another date or view all time."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDateFilter(getAllTimeRange());
                    setPage(1);
                  }}
                >
                  View All Time Reports
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={FileWarning}
              title="No reports yet"
              description="Reports you submit from a completed order will appear here."
            />
          )
        ) : (
          <ul className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
            {myReports.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {deliveryReportCode(r.seq)}
                    </p>
                    <DeliveryReportStatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-xs font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {r.order.network} · {r.order.phoneNumber} · {r.order.gbAmount} GB
                    <span className="ml-2 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      {orderCode(r.order.id)}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                    Reported {formatDateTime(r.createdAt)}
                    {r.reason ? ` · ${r.reason}` : ""}
                    {r.adminResponse
                      ? ` · Response: ${sanitizeCustomerRefundNote(r.adminResponse, r.order.amount)}`
                      : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => setViewReportId(r.id)}
                    className="inline-flex h-8 items-center rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] px-3.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    View Report
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-[#DFDBD2] px-4 py-3 text-xs font-mono dark:border-[#2E2D28]">
            <span className="text-[#5C5A54] dark:text-[#9A968C]">
              Page {page} of {pages} · {total} report(s)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md border border-[#DFDBD2] px-3 py-1.5 font-medium transition-colors hover:bg-[#F6F4EF] disabled:opacity-40 dark:border-[#2E2D28] dark:hover:bg-[#22221E] cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md border border-[#DFDBD2] px-3 py-1.5 font-medium transition-colors hover:bg-[#F6F4EF] disabled:opacity-40 dark:border-[#2E2D28] dark:hover:bg-[#22221E] cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <NotReceivedReportDetailDialog
        reportId={viewReportId}
        open={!!viewReportId}
        onClose={() => setViewReportId(null)}
      />
    </div>
  );
}
