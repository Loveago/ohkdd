"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { StatusBadge, DeliveryReportStatusBadge } from "@/components/status-badge";
import { formatGHS, formatDateTime } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import { type NotReceivedReportDetail } from "@/components/orders/not-received-report-dialog";
import { useToast } from "@/components/toast";
import {
  Image as ImageIcon,
  Upload,
  Eye,
  CheckCircle2,
  MessageSquarePlus,
  Clipboard,
} from "lucide-react";
const MAX_PROOF_BYTES = 4 * 1024 * 1024; // 4 MB — mirrors the proof API limit

export type ReportStatusAction =
  | "RESOLVE_CONFIRM_SENT"
  | "RESOLVE"
  | "RESOLVE_REFUNDED"
  | "REJECT";

interface StatusOption {
  action: ReportStatusAction;
  label: string;
  activeCls: string;
}

const STATUS_OPTIONS: StatusOption[] = [
  {
    action: "RESOLVE_CONFIRM_SENT",
    label: "Confirm Sent",
    activeCls: "bg-forest-500 text-white shadow-sm",
  },
  {
    action: "RESOLVE",
    label: "Resolved",
    activeCls: "bg-brand-600 text-white shadow-sm",
  },
  {
    action: "RESOLVE_REFUNDED",
    label: "Refunded",
    activeCls: "bg-brand-600 text-white shadow-sm",
  },
  {
    action: "REJECT",
    label: "Reject",
    activeCls: "bg-[#B3261E] text-white shadow-sm",
  },
];

/**
 * Admin "Manage report" dialog:
 *  1. Order Details & Report Time (Compact)
 *  2. Actions First (Minimalist: Confirm Sent, Resolved, Refunded, Reject)
 *  3. Delivery Evidence (Upload / Clipboard Paste)
 *  4. Optional Message / Note
 */
export function DeliveryReportManageDialog({
  reportId,
  open,
  onClose,
  onChanged,
}: {
  reportId: string | null;
  open: boolean;
  onClose: () => void;
  onChanged?: () => void;
}) {
  const { toast } = useToast();
  const [report, setReport] = React.useState<NotReceivedReportDetail | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [proofUrl, setProofUrl] = React.useState<string | null>(null);
  const [selectedAction, setSelectedAction] = React.useState<ReportStatusAction>("RESOLVE_CONFIRM_SENT");
  const [message, setMessage] = React.useState("");

  const load = React.useCallback(async () => {
    if (!reportId) {
      setReport(null);
      setProofUrl(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/reports/not-received/${reportId}`);
      const json = await res.json();
      setReport(json.report ?? null);
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  React.useEffect(() => {
    if (open) {
      setMessage("");
      setSelectedAction("RESOLVE_CONFIRM_SENT");
      load();
    } else {
      setReport(null);
      setProofUrl(null);
    }
  }, [open, load]);

  const act = async (action: string, extra: Record<string, unknown> = {}) => {
    if (!reportId) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/delivery-reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, action, ...extra }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Action failed", "error");
        return;
      }
      toast(
        json.orderUpdated
          ? `Report updated — order moved to ${json.orderUpdated}`
          : "Report updated",
        "success"
      );
      setMessage("");
      await load();
      onChanged?.();
    } finally {
      setBusy(false);
    }
  };

  const handleApplyAction = () => {
    const trimmed = message.trim();
    act(selectedAction, {
      resolutionNote: trimmed || undefined,
      adminResponse: trimmed || undefined,
    });
  };

  const handleSendResponseOnly = () => {
    const trimmed = message.trim();
    if (!trimmed) {
      toast("Please enter a response message", "error");
      return;
    }
    act("ADD_RESPONSE", { adminResponse: trimmed });
  };

  const viewProof = async () => {
    if (!reportId || proofUrl) return;
    const res = await fetch(`/api/reports/not-received/${reportId}/proof`);
    if (!res.ok) {
      toast("Failed to load proof image", "error");
      return;
    }
    setProofUrl(URL.createObjectURL(await res.blob()));
  };

  const uploadProof = React.useCallback(async (file: File) => {
    if (!reportId) return;
    if (file.size > MAX_PROOF_BYTES) {
      toast("Proof image must be 4 MB or smaller", "error");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`/api/admin/delivery-reports/${reportId}/proof`, {
        method: "POST",
        body: form,
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Upload failed", "error");
        return;
      }
      toast("Delivery evidence uploaded", "success");
      setProofUrl(null);
      await load();
      onChanged?.();
    } finally {
      setUploading(false);
    }
  }, [reportId, load, onChanged, toast]);

  // Global clipboard paste listener for proof image
  React.useEffect(() => {
    if (!open || !reportId) return;

    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        const textData = e.clipboardData?.getData("text/plain");
        if (textData) return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            toast("Pasting proof image from clipboard…", "info");
            uploadProof(file);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [open, reportId, uploadProof, toast]);

  const isClosed =
    report
      ? report.status === "RESOLVED" ||
        report.status === "REJECTED" ||
        report.status === "REFUNDED" ||
        report.status === "CONFIRM_SENT"
      : false;

  const currentOption = STATUS_OPTIONS.find((s) => s.action === selectedAction) ?? STATUS_OPTIONS[0];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={report ? `Manage Report ${report.code}` : "Manage Report"}
      className="max-w-xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto"
    >
      {loading || !report ? (
        <div className="flex justify-center py-12">
          <Spinner className="h-6 w-6 text-brand-600" />
        </div>
      ) : (
        <div className="space-y-3.5 text-sm pr-1">
          {/* 1. COMPACT ORDER DETAILS & REPORT TIME */}
          <section className="rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-white/[0.02] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFDBD2] pb-2 dark:border-[#2E2D28] text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#141413] dark:text-white">
                  {report.code}
                </span>
                <DeliveryReportStatusBadge status={report.status} />
              </div>
              <span className="text-[#5C5A54] dark:text-[#9A968C]">
                Filed: <strong className="text-[#141413] dark:text-[#F2EFE9]">{formatDateTime(report.createdAt)}</strong>
              </span>
            </div>

            {/* Minimalist order info grid */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#5C5A54]">Order</p>
                <p className="font-mono font-bold text-[#141413] dark:text-[#F2EFE9]">{orderCode(report.order.id)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#5C5A54]">Recipient</p>
                <p className="font-medium text-[#141413] dark:text-[#F2EFE9]">{report.order.phoneNumber}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#5C5A54]">Bundle</p>
                <p className="font-medium text-[#141413] dark:text-[#F2EFE9]">
                  {report.order.network} {report.order.gbAmount}GB ({formatGHS(report.order.amount)})
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#5C5A54]">Order Status</p>
                <div className="mt-0.5"><StatusBadge status={report.order.status} /></div>
              </div>
              {report.order.createdAt && (
                <div className="col-span-2 sm:col-span-4">
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54]">Purchased</p>
                  <p className="font-medium text-[#141413] dark:text-[#F2EFE9]">
                    {formatDateTime(report.order.createdAt)}
                  </p>
                </div>
              )}
            </div>

            {/* Customer reason / message */}
            {(report.reason || report.message) && (
              <div className="rounded-lg bg-[#B8860B]/10 border border-[#B8860B]/30 px-2.5 py-1.5 text-xs text-[#7A5900] dark:border-[#E5B842]/30 dark:bg-[#B8860B]/15 dark:text-[#E5B842]">
                <span className="font-semibold">{report.reason || "Not received"}</span>
                {report.message && <span className="text-[#5C5A54] dark:text-[#D4CFC5]"> — {report.message}</span>}
              </div>
            )}

            {/* Current response if any */}
            {report.adminResponse && (
              <div className="rounded-lg border border-forest-500/30 bg-forest-500/80 px-2.5 py-1.5 text-xs text-forest-500 dark:border-forest-500/20 dark:bg-forest-500/10 dark:text-[#34966F]">
                <span className="font-semibold text-forest-500 dark:text-[#34966F]">Previous Response: </span>
                {report.adminResponse}
              </div>
            )}
          </section>

          {/* 2. MINIMALIST STATUS ACTIONS */}
          <section className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Status Action
              </p>
              {isClosed && (
                <span className="text-[11px] font-semibold text-[#8F6700] dark:text-[#E5B842]">
                  Closed ({report.status})
                </span>
              )}
            </div>

            {!isClosed ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#EDEAE2] dark:bg-[#22221E] border border-[#DFDBD2] dark:border-[#2E2D28]">
                {STATUS_OPTIONS.map((opt) => {
                  const isSelected = selectedAction === opt.action;
                  return (
                    <button
                      key={opt.action}
                      type="button"
                      onClick={() => setSelectedAction(opt.action)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all text-center ${
                        isSelected
                          ? opt.activeCls
                          : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#D4CFC5]">
                This report is already closed ({report.status}). You can send an additional response to the customer below.
              </div>
            )}
          </section>

          {/* 3. DELIVERY EVIDENCE (COMPACT PASTE / UPLOAD) */}
          <section className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Delivery Evidence
              </p>
              {report.proofImageMime && (
                <span className="text-[11px] font-semibold text-forest-500 dark:text-[#34966F]">
                  ✓ Proof Attached
                </span>
              )}
            </div>

            <EvidenceBox
              reportId={report.id}
              hasProof={!!report.proofImageMime}
              uploadedAt={report.proofImageUploadedAt}
              proofUrl={proofUrl}
              uploading={uploading}
              onView={viewProof}
              onUpload={uploadProof}
            />
          </section>

          {/* 4. OPTIONAL MESSAGE & ACTION BUTTON */}
          <section className="space-y-2 pt-0.5">
            <textarea
              className="h-16 w-full rounded-lg border border-[#DFDBD2] bg-white p-2.5 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 outline-none transition focus:border-brand-500 caret-brand-600 dark:border-[#2E2D28] dark:bg-white/[0.04] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:caret-brand-400"
              placeholder="Optional message to customer or internal resolution note..."
              value={message}
              maxLength={1000}
              onChange={(e) => setMessage(e.target.value)}
            />

            <div className="flex items-center justify-end gap-2">
              {isClosed ? (
                <Button
                  size="sm"
                  disabled={busy || !message.trim()}
                  onClick={handleSendResponseOnly}
                  className="gap-1.5 text-xs"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" /> Send Message
                </Button>
              ) : (
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={handleApplyAction}
                  className={`gap-1.5 text-xs font-semibold text-white ${
                    selectedAction === "RESOLVE_CONFIRM_SENT"
                      ? "bg-forest-500 hover:bg-forest-500"
                      : selectedAction === "RESOLVE"
                      ? "bg-brand-600 hover:bg-brand-700"
                      : selectedAction === "RESOLVE_REFUNDED"
                      ? "bg-brand-600 hover:bg-brand-700"
                      : "bg-[#B3261E] hover:bg-[#B3261E]"
                  }`}
                >
                  {busy ? <Spinner className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  {currentOption.label}
                </Button>
              )}
            </div>
          </section>
        </div>
      )}
    </Dialog>
  );
}

function EvidenceBox({
  reportId,
  hasProof,
  uploadedAt,
  proofUrl,
  uploading,
  onView,
  onUpload,
}: {
  reportId: string;
  hasProof: boolean;
  uploadedAt: string | null;
  proofUrl: string | null;
  uploading: boolean;
  onView: () => Promise<void>;
  onUpload: (file: File) => Promise<void>;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = React.useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      onUpload(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          onUpload(file);
          break;
        }
      }
    }
  };

  return (
    <div className="space-y-1.5">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onPaste={handlePaste}
        tabIndex={0}
        onClick={() => fileRef.current?.click()}
        className={`relative flex items-center justify-center gap-2 rounded-lg border-2 border-dashed px-3 py-2.5 text-center transition cursor-pointer outline-none focus:border-brand-500 ${
          dragActive
            ? "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10"
            : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#DFDBD2] dark:border-[#2E2D28] dark:bg-white/[0.02] dark:hover:border-white/20"
        }`}
      >
        <Clipboard className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0" />
        <span className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
          Paste screenshot (Ctrl+V) or click to browse
        </span>
        <span className="text-[10px] text-[#5C5A54] hidden sm:inline">(JPG, PNG, WEBP)</span>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onUpload(file);
        }}
      />

      {hasProof && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1.5 dark:border-[#2E2D28] dark:bg-[#22221E]">
          <p className="flex items-center gap-1.5 text-xs text-[#5C5A54] dark:text-[#D4CFC5]">
            <ImageIcon className="h-3.5 w-3.5 text-forest-500" />
            <span>Proof attached {uploadedAt ? `(${formatDateTime(uploadedAt)})` : ""}</span>
          </p>
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="outline" className="h-7 text-xs px-2" disabled={uploading} onClick={onView}>
              <Eye className="mr-1 h-3 w-3" /> View
            </Button>
            <Button size="sm" variant="outline" className="h-7 text-xs px-2" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <Upload className="mr-1 h-3 w-3" /> {uploading ? "..." : "Replace"}
            </Button>
          </div>
        </div>
      )}

      {proofUrl && (
        <div className="mt-1.5 space-y-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={proofUrl}
            alt={`Delivery proof for report ${reportId}`}
            className="max-h-44 w-full rounded-lg border border-[#DFDBD2] object-contain dark:border-[#2E2D28]"
          />
          <a
            href={proofUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block text-[11px] font-medium text-brand-600 hover:underline"
          >
            Open full size ↗
          </a>
        </div>
      )}
    </div>
  );
}