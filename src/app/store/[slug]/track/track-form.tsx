"use client";

import * as React from "react";
import {
  Clock,
  CheckCircle2,
  FileWarning,
  Eye,
  ShieldCheck,
  Image as ImageIcon,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { sanitizeCustomerRefundNote, sanitizeCustomerFacingText } from "@/lib/types";

interface DeliveryReportSummary {
  id: string;
  seq: number;
  code: string;
  status: string;
  reason?: string | null;
  adminResponse?: string | null;
  hasProof?: boolean;
  createdAt: string;
}

interface TrackedOrder {
  code: string;
  reference: string;
  phone?: string;
  email?: string | null;
  network: string;
  size: string;
  amount: number; // GHS
  status: string;
  createdAt: string;
  canReport?: boolean;
  deliveryReport?: DeliveryReportSummary | null;
  _hasReportedLocally?: boolean;
}

interface ReportDetailData {
  id: string;
  seq: number;
  code: string;
  status: string;
  reason: string | null;
  message: string | null;
  adminResponse: string | null;
  respondedAt: string | null;
  hasProof: boolean;
  proofImageUploadedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  events: {
    id: number;
    type: string;
    message: string | null;
    actorLabel: string;
    createdAt: string;
  }[];
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "border-[#B8860B]/40 bg-[#B8860B]/10 text-[#7A5900] dark:border-[#D9A626]/35 dark:text-[#D9A626]",
  PROCESSING: "border-[#C84B2A]/40 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/35 dark:text-[#E2603C]",
  COMPLETED: "border-[#1F5C45]/40 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4BB089]/35 dark:text-[#4BB089]",
  SUCCESS: "border-[#1F5C45]/40 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4BB089]/35 dark:text-[#4BB089]",
  FAILED: "border-[#B42318]/40 bg-[#B42318]/10 text-[#B42318] dark:border-[#F06454]/35 dark:text-[#F06454]",
  REFUNDED: "border-[#B8860B]/40 bg-[#B8860B]/10 text-[#7A5900] dark:border-[#D9A626]/35 dark:text-[#D9A626]",
};

const EVENT_LABELS: Record<string, string> = {
  SUBMITTED: "Report submitted",
  INVESTIGATION_STARTED: "Investigation started",
  RESPONSE_ADDED: "Administrative response added",
  EVIDENCE_UPLOADED: "Delivery evidence uploaded",
  MARKED_DELIVERED: "Marked as delivered",
  KEEP_INVESTIGATING: "Still investigating",
  REJECTED: "Report rejected",
  RESOLVED: "Report resolved",
  RESEND: "Order queued for resend",
  REFUND: "Order refunded",
  MARKED_UNDER_REVIEW: "Marked as under review",
  REFUNDED: "Report closed — refunded",
  CONFIRM_SENT: "Report closed — data confirmed sent",
};

function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTomorrowDateString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return getLocalDateString(d);
}

type DatePreset = "today" | "yesterday" | "past7" | "custom" | "all";

export function TrackForm({ slug }: { slug: string }) {
  const [query, setQuery] = React.useState("");
  const [datePreset, setDatePreset] = React.useState<DatePreset>("today");
  const [date, setDate] = React.useState(getLocalDateString);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const maxDate = React.useMemo(() => getTomorrowDateString(), []);

  const handlePresetChange = (preset: DatePreset) => {
    setDatePreset(preset);
    const now = new Date();
    if (preset === "all") {
      setDate("");
      setStartDate("");
      setEndDate("");
    } else if (preset === "today") {
      setDate(getLocalDateString(now));
      setStartDate("");
      setEndDate("");
    } else if (preset === "yesterday") {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      setDate(getLocalDateString(y));
      setStartDate("");
      setEndDate("");
    } else if (preset === "past7") {
      const past = new Date(now);
      past.setDate(past.getDate() - 7);
      setDate("");
      setStartDate(getLocalDateString(past));
      setEndDate(getLocalDateString(now));
    } else if (preset === "custom") {
      if (!date) setDate(getLocalDateString(now));
      setStartDate("");
      setEndDate("");
    }
  };

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [results, setResults] = React.useState<TrackedOrder[] | null>(null);

  const [submittingReference, setSubmittingReference] = React.useState<string | null>(null);
  const [reportSuccessMessage, setReportSuccessMessage] = React.useState("");
  const [reportErrorMessage, setReportErrorMessage] = React.useState("");

  const [viewReportOrder, setViewReportOrder] = React.useState<TrackedOrder | null>(null);
  const [viewReportId, setViewReportId] = React.useState<string | null>(null);
  const [reportDetail, setReportDetail] = React.useState<ReportDetailData | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);
  const [proofModalOpen, setProofModalOpen] = React.useState(false);

  async function track(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 4) {
      setError("Enter recipient phone number (e.g. 024 XXX XXXX), order ID, or payment reference.");
      return;
    }
    const digits = q.replace(/\D/g, "");
    const isPhone = !/[a-zA-Z]/.test(q) && digits.length >= 9;
    if (isPhone && datePreset === "custom" && !date) {
      setError("Please select the date the order was placed when tracking by phone number.");
      return;
    }
    setBusy(true);
    setError("");
    setResults(null);
    setReportSuccessMessage("");
    setReportErrorMessage("");

    const payload: { query: string; date?: string; startDate?: string; endDate?: string } = {
      query: q,
    };
    if (datePreset === "past7") {
      payload.startDate = startDate;
      payload.endDate = endDate;
    } else if (datePreset === "today" || datePreset === "yesterday" || datePreset === "custom") {
      if (date) payload.date = date;
    }

    try {
      const res = await fetch(`/api/store/${slug}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not look up that order");
      setResults(data.orders as TrackedOrder[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not look up that order");
    } finally {
      setBusy(false);
    }
  }

  async function directReportOrder(order: TrackedOrder) {
    setSubmittingReference(order.reference);
    setReportErrorMessage("");
    setReportSuccessMessage("");

    setResults((prev) =>
      prev
        ? prev.map((o) =>
            o.reference === order.reference
              ? {
                  ...o,
                  _hasReportedLocally: true,
                  canReport: false,
                  deliveryReport: {
                    id: "",
                    seq: 0,
                    code: "NR-PENDING",
                    status: "UNDER_REVIEW",
                    createdAt: new Date().toISOString(),
                  },
                }
              : o
          )
        : prev
    );

    try {
      const res = await fetch(`/api/store/${slug}/track/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: order.reference,
          reason: "Data not received",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit report");
      }

      setResults((prev) =>
        prev
          ? prev.map((o) =>
              o.reference === order.reference
                ? {
                    ...o,
                    _hasReportedLocally: true,
                    canReport: false,
                    deliveryReport: {
                      id: data.report?.id || "",
                      seq: data.report?.seq || 0,
                      code: data.report?.code || "NR-00000",
                      status: data.report?.status || "UNDER_REVIEW",
                      createdAt: data.report?.createdAt || new Date().toISOString(),
                    },
                  }
                : o
            )
          : prev
      );

      setReportSuccessMessage("Report submitted — our team and network provider will investigate.");
    } catch (err) {
      setResults((prev) =>
        prev
          ? prev.map((o) =>
              o.reference === order.reference
                ? {
                    ...o,
                    _hasReportedLocally: false,
                    canReport: true,
                    deliveryReport: null,
                  }
                : o
            )
          : prev
      );
      setReportErrorMessage(err instanceof Error ? err.message : "Failed to submit report");
    } finally {
      setSubmittingReference(null);
    }
  }

  async function openReportDetail(order: TrackedOrder, reportId: string) {
    if (!reportId) return;
    setViewReportOrder(order);
    setViewReportId(reportId);
    setLoadingDetail(true);
    setReportDetail(null);
    try {
      const res = await fetch(
        `/api/store/${slug}/track/report/${reportId}?reference=${encodeURIComponent(order.reference)}`
      );
      const data = await res.json();
      if (res.ok && data.report) {
        setReportDetail(data.report);
      }
    } catch (err) {
      console.error("Failed to load report detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  }

  function renderReportElement(o: TrackedOrder) {
    const isCompleted = o.status === "COMPLETED" || o.status === "SUCCESS";
    const rep = o.deliveryReport;
    const isSubmitting = submittingReference === o.reference;

    if (rep || o._hasReportedLocally) {
      const status = rep?.status || "UNDER_REVIEW";
      const isDelivered = status === "DELIVERED" || status === "CONFIRM_SENT";
      const isResolved = status === "RESOLVED";
      const isRefunded = status === "REFUNDED";
      const isRejected = status === "REJECTED";

      let badgeText = "Under Review";
      let badgeCls =
        "border-[#DFDBD2] bg-[#EDEAE2] text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]";
      if (isDelivered) {
        badgeText = rep?.hasProof ? "Confirmed Sent (Proof)" : "Confirm Sent";
        badgeCls =
          "border-[#1F5C45]/35 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4BB089]/35 dark:text-[#4BB089]";
      } else if (isResolved) {
        badgeText = "Resolved";
        badgeCls =
          "border-[#C84B2A]/35 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/35 dark:text-[#E2603C]";
      } else if (isRefunded) {
        badgeText = "Refunded";
        badgeCls =
          "border-[#B8860B]/35 bg-[#B8860B]/10 text-[#7A5900] dark:border-[#D9A626]/35 dark:text-[#D9A626]";
      } else if (isRejected) {
        badgeText = "Rejected";
        badgeCls =
          "border-[#B42318]/35 bg-[#B42318]/10 text-[#B42318] dark:border-[#F06454]/35 dark:text-[#F06454]";
      }

      return (
        <button
          type="button"
          disabled={!rep?.id}
          onClick={() => {
            if (rep?.id) openReportDetail(o, rep.id);
          }}
          className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition ${badgeCls} ${
            rep?.id ? "cursor-pointer hover:opacity-80" : "cursor-default"
          }`}
          title={rep?.id ? "Click to view review status and delivery proof" : "Under Review"}
        >
          <Clock className="h-3 w-3 shrink-0" strokeWidth={1.75} />
          <span>{badgeText}</span>
          {rep?.hasProof && <Eye className="ml-0.5 h-3 w-3 shrink-0" strokeWidth={1.75} />}
        </button>
      );
    }

    if (isCompleted && o.canReport !== false) {
      return (
        <button
          type="button"
          onClick={() => directReportOrder(o)}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[#B8860B]/40 bg-[#B8860B]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A5900] transition hover:bg-[#B8860B]/20 disabled:opacity-50 dark:border-[#D9A626]/35 dark:text-[#D9A626]"
          title="Report this order as data not received"
        >
          {isSubmitting ? (
            <RefreshCw className="h-3 w-3 shrink-0 animate-spin" strokeWidth={1.75} />
          ) : (
            <FileWarning className="h-3 w-3 shrink-0" strokeWidth={1.75} />
          )}
          <span>{isSubmitting ? "Submitting…" : "Report"}</span>
        </button>
      );
    }

    return null;
  }

  return (
    <>
      <form onSubmit={track} className="space-y-4">
        <div>
          <label
            htmlFor="track-query"
            className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]"
          >
            01 / Phone, Email, or Order Reference
          </label>
          <div className="relative mt-2">
            <input
              id="track-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="024 XXX XXXX · you@example.com · REF..."
              className="h-11 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-4 font-mono text-sm text-[#141413] outline-none transition-colors placeholder:font-sans placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
            <span className="uppercase tracking-wider">Accepts:</span>
            <span className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2 py-0.5 text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              10-digit Phone
            </span>
            <span className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2 py-0.5 text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              Receipt Email
            </span>
            <span className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2 py-0.5 text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              Order Ref
            </span>
          </div>
        </div>

        <div className="border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              02 / Order Date Window
            </label>
            <span className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
              Narrows ledger lookup
            </span>
          </div>

          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {[
              { id: "today", label: "Today" },
              { id: "yesterday", label: "Yesterday" },
              { id: "past7", label: "Past 7 Days" },
              { id: "custom", label: "Custom Date" },
              { id: "all", label: "All Dates" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetChange(p.id as DatePreset)}
                className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                  datePreset === p.id
                    ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                    : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {datePreset === "custom" && (
            <input
              id="track-date"
              type="date"
              value={date}
              max={maxDate}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 font-mono text-xs text-[#141413] outline-none transition-colors focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
            />
          )}

          {datePreset === "today" && (
            <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Filtering orders placed today ({date}).
            </p>
          )}
          {datePreset === "yesterday" && (
            <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Filtering orders placed yesterday ({date}).
            </p>
          )}
          {datePreset === "past7" && (
            <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Filtering orders placed between {startDate} and {endDate}.
            </p>
          )}
          {datePreset === "all" && (
            <p className="font-mono text-[11px] text-[#8A6406] dark:text-[#D9A626]">
              Showing all historical orders for this lookup.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="h-11 w-full cursor-pointer rounded-md bg-[#C84B2A] font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
        >
          {busy ? "Querying Dispatch Ledger…" : "Track Delivery Status"}
        </button>

        {error && (
          <p className="rounded-md border border-[#B42318]/30 bg-[#B42318]/10 px-3.5 py-2 text-xs text-[#B42318] dark:text-[#F06454]">
            {error}
          </p>
        )}
      </form>

      {reportSuccessMessage && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-[#1F5C45]/35 bg-[#1F5C45]/10 p-3 text-xs text-[#1F5C45] dark:border-[#4BB089]/35 dark:text-[#4BB089]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{reportSuccessMessage}</span>
        </div>
      )}

      {reportErrorMessage && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-[#B42318]/35 bg-[#B42318]/10 p-3 text-xs text-[#B42318] dark:border-[#F06454]/35 dark:text-[#F06454]">
          <FileWarning className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{reportErrorMessage}</span>
        </div>
      )}

      {results && (
        <div className="mt-6 space-y-3 border-t border-dashed border-[#DFDBD2] pt-5 dark:border-[#2E2D28]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
            {results.length === 0
              ? "No dispatch records found."
              : `${results.length} dispatch record${results.length === 1 ? "" : "s"} found`}
          </p>
          {results.map((o) => (
            <div
              key={o.reference}
              className="flex flex-col justify-between gap-3 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {o.network} {o.size} — ₵{o.amount.toFixed(2)}
                  </p>
                  {o.phone && (
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                      ({o.phone})
                    </span>
                  )}
                  {o.email && (
                    <span
                      className="max-w-[180px] truncate font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]"
                      title={o.email}
                    >
                      · {o.email}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                  REF: {o.code} · {new Date(o.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span
                  className={`rounded-sm border px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-widest ${
                    STATUS_STYLES[o.status] ?? STATUS_STYLES.REFUNDED
                  }`}
                >
                  {o.status}
                </span>

                {renderReportElement(o)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Report Detail Modal */}
      {viewReportId && viewReportOrder && (
        <Dialog
          open={Boolean(viewReportId)}
          onClose={() => {
            setViewReportId(null);
            setViewReportOrder(null);
            setProofModalOpen(false);
          }}
          title={reportDetail ? `Report ${reportDetail.code}` : "Report Status"}
          description="Review status and investigation details for this delivery report."
          className="max-w-lg"
        >
          <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4 sm:p-5">
            {loadingDetail ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-5 w-5 animate-spin text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
              </div>
            ) : reportDetail ? (
              <>
                <div className="flex items-center justify-between rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
                  <div>
                    <div className="font-mono text-xs font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {reportDetail.code}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      Submitted: {new Date(reportDetail.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                      reportDetail.status === "DELIVERED" || reportDetail.status === "CONFIRM_SENT"
                        ? "border-[#1F5C45]/35 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4BB089]"
                        : reportDetail.status === "RESOLVED"
                        ? "border-[#C84B2A]/35 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]"
                        : reportDetail.status === "REFUNDED"
                        ? "border-[#B8860B]/35 bg-[#B8860B]/10 text-[#7A5900] dark:text-[#D9A626]"
                        : reportDetail.status === "REJECTED"
                        ? "border-[#B42318]/35 bg-[#B42318]/10 text-[#B42318] dark:text-[#F06454]"
                        : "border-[#DFDBD2] bg-[#EDEAE2] text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                    }`}
                  >
                    {reportDetail.status.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Reason:{" "}
                    </span>
                    <span className="text-[#141413] dark:text-[#F2EFE9]">
                      {reportDetail.reason || "Data not received"}
                    </span>
                  </div>
                  {reportDetail.adminResponse && (
                    <div className="rounded-md border border-[#DFDBD2] border-l-2 border-l-[#C84B2A] bg-[#F6F4EF] p-3 text-xs dark:border-[#2E2D28] dark:border-l-[#E2603C] dark:bg-[#10100E]">
                      <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C]">
                        <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Investigation Response
                      </div>
                      <p className="text-[#141413] dark:text-[#F2EFE9]">
                        {sanitizeCustomerRefundNote(reportDetail.adminResponse, viewReportOrder?.amount)}
                      </p>
                    </div>
                  )}
                </div>

                {reportDetail.hasProof && (
                  <div className="rounded-md border border-[#1F5C45]/35 bg-[#1F5C45]/10 p-3 dark:border-[#4BB089]/35">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1F5C45] dark:text-[#4BB089]">
                        <ImageIcon className="h-4 w-4" strokeWidth={1.75} />
                        <span>Delivery Evidence Attached</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProofModalOpen(true)}
                        className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] underline hover:opacity-80 dark:text-[#4BB089]"
                      >
                        <Eye className="h-3 w-3" strokeWidth={1.75} />
                        View
                      </button>
                    </div>
                  </div>
                )}

                {reportDetail.events && reportDetail.events.length > 0 && (
                  <div className="space-y-2 border-t border-dashed border-[#DFDBD2] pt-3 dark:border-[#2E2D28]">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                      Activity Timeline
                    </div>
                    <div className="space-y-2">
                      {reportDetail.events.map((evt) => (
                        <div
                          key={evt.id}
                          className="flex items-start gap-2.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-xs bg-[#C84B2A] dark:bg-[#E2603C]" />
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                              {sanitizeCustomerFacingText(EVENT_LABELS[evt.type] || evt.type)}
                            </span>
                            {evt.message && (
                              <p className="text-[#5C5A54] dark:text-[#9A968C]">
                                {sanitizeCustomerFacingText(evt.message)}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-[10px] tabular-nums">
                            {new Date(evt.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="py-4 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Report information not available.
              </p>
            )}
          </div>
        </Dialog>
      )}

      {/* Proof Image Viewer Dialog */}
      {proofModalOpen && viewReportId && viewReportOrder && (
        <Dialog
          open={proofModalOpen}
          onClose={() => setProofModalOpen(false)}
          title="Delivery Evidence Proof"
          description="Network confirmation receipt provided for this delivery."
          className="max-w-2xl"
        >
          <div className="flex flex-col items-center justify-center space-y-3 p-4 sm:p-5">
            <div className="max-h-[60vh] overflow-auto rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-2 dark:border-[#2E2D28] dark:bg-[#10100E]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/store/${slug}/track/report/${viewReportId}/proof?reference=${encodeURIComponent(
                  viewReportOrder.reference
                )}`}
                alt="Delivery proof"
                className="max-h-[55vh] w-auto rounded-sm object-contain"
              />
            </div>
            <a
              href={`/api/store/${slug}/track/report/${viewReportId}/proof?reference=${encodeURIComponent(
                viewReportOrder.reference
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:underline dark:text-[#E2603C]"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              Open full-resolution image
            </a>
          </div>
        </Dialog>
      )}
    </>
  );
}
