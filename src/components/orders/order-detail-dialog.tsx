"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { formatGHS, formatDateTime, sanitizeCustomerRefundNote } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import { FileWarning } from "lucide-react";
import {
  ReportWindowBanner,
  type ReportWindowInfo,
} from "@/components/orders/not-received-form";
import { NotReceivedReportDetailDialog } from "@/components/orders/not-received-report-dialog";

interface HistoryItem {
  id: number;
  status: string;
  note: string | null;
  changedBy: string;
  createdAt: string;
}

interface LightReport {
  id: string;
  seq: number;
  code?: string;
  status: string;
}

interface OrderDetail {
  id: number;
  phoneNumber: string;
  network: string;
  gbAmount: number;
  amount: number;
  status: string;
  source: string;
  providerReference: string | null;
  failureReason: string | null;
  history?: HistoryItem[];
  deliveryReport?: LightReport | null;
  reportWindow?: ReportWindowInfo | null;
}

export function OrderDetailDialog({
  order,
  open,
  onClose,
  onOrderChanged,
}: {
  order: OrderDetail | null;
  open: boolean;
  onClose: () => void;
  onOrderChanged?: () => void;
}) {
  const [submitting, setSubmitting] = React.useState(false);
  const [viewReportId, setViewReportId] = React.useState<string | null>(null);
  const [localReport, setLocalReport] = React.useState<LightReport | null>(null);

  React.useEffect(() => {
    setViewReportId(null);
    setLocalReport(null);
  }, [order?.id, open]);

  const report = localReport ?? order?.deliveryReport ?? null;
  const canReport =
    order?.status === "SUCCESS" &&
    !!order?.reportWindow?.open &&
    !report;

  const handleDirectReport = async () => {
    if (!order) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports/not-received", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, reason: "Data not received" }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error ?? "Failed to file report");
        return;
      }
      setLocalReport({
        id: json.report?.id ?? json.id ?? "",
        seq: json.report?.seq ?? 0,
        status: "UNDER_REVIEW",
      });
      onOrderChanged?.();
    } catch {
      alert("Error filing report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={order ? <span className="font-mono">{`Order ${orderCode(order.id)}`}</span> : "Order details"}
      >
        {order && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3.5">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Phone</p>
                <p className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{order.phoneNumber}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Network</p>
                <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9]">{order.network}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Size</p>
                <p className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{order.gbAmount}GB</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Amount</p>
                <p className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{formatGHS(order.amount)}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Source</p>
                <p className="font-mono text-xs text-[#141413] dark:text-[#F2EFE9]">{order.source}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C] mb-0.5">Status</p>
                <StatusBadge status={order.status} />
              </div>
            </div>
            {order.failureReason && (
              <div className="rounded-sm border border-[#B3261E]/30 bg-[#B3261E]/10 px-3 py-2 text-xs text-[#B3261E] dark:text-[#E05A4F]">
                {sanitizeCustomerRefundNote(order.failureReason, order.amount)}
              </div>
            )}

            {order.status === "SUCCESS" && <ReportWindowBanner reportWindow={order.reportWindow ?? null} />}

            {(canReport || report) && (
              <div className="flex flex-wrap justify-end gap-2">
                {canReport && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-[#B8860B]/40 text-[#8F6700] dark:text-[#E5B842] hover:bg-[#B8860B]/10"
                    disabled={submitting}
                    onClick={handleDirectReport}
                  >
                    <FileWarning className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {submitting ? "Sending Report…" : "Report Not Received"}
                  </Button>
                )}
                {report && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-[#B8860B]/40 text-[#8F6700] dark:text-[#E5B842]"
                    onClick={() => setViewReportId(report.id)}
                  >
                    Under Review · View Report {report.code ? `(${report.code})` : ""}
                  </Button>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
              <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                Status History
              </p>
              <ol className="space-y-2.5">
                {(order.history ?? []).map((h) => (
                  <li key={h.id} className="flex items-start gap-2.5">
                    <StatusBadge status={h.status} />
                    <div className="min-w-0 flex-1">
                      {h.note && <p className="text-xs text-[#141413] dark:text-[#F2EFE9]">{h.note}</p>}
                      <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                        {formatDateTime(h.createdAt)} · by {h.changedBy}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Dialog>

      <NotReceivedReportDetailDialog
        reportId={viewReportId}
        open={!!viewReportId}
        onClose={() => setViewReportId(null)}
      />
    </>
  );
}
