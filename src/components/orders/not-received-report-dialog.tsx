"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { StatusBadge, DeliveryReportStatusBadge } from "@/components/status-badge";
import { formatGHS, formatDateTime, sanitizeCustomerRefundNote } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import { ShieldCheck, Image as ImageIcon } from "lucide-react";

export interface NotReceivedReportDetail {
  id: string;
  seq: number;
  code: string;
  status: string;
  reason: string | null;
  message: string | null;
  adminNote: string | null;
  adminResponse: string | null;
  respondedAt: string | null;
  respondedBy?: string | null;
  proofImageMime: string | null;
  proofImageUploadedAt: string | null;
  resolvedAt: string | null;
  resolvedBy?: string | null;
  createdAt: string;
  events: { id: number; type: string; message: string | null; actorLabel: string; createdAt: string }[];
  order: {
    id: number;
    phoneNumber: string;
    network: string;
    gbAmount: number;
    amount: number;
    status: string;
    createdAt: string;
    completedAt: string | null;
    batch: { batchCode: string } | null;
  };
}

export const EVENT_LABELS: Record<string, string> = {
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

/** User-facing Not Received report view (§15): report info, order info, response, evidence, timeline. */
export function NotReceivedReportDetailDialog({
  reportId,
  open,
  onClose,
}: {
  reportId: string | null;
  open: boolean;
  onClose: () => void;
}) {
  const [report, setReport] = React.useState<NotReceivedReportDetail | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [proofOpen, setProofOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open || !reportId) {
      setReport(null);
      setProofOpen(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/reports/not-received/${reportId}`)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setReport(json.report ?? null);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, reportId]);

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={report ? <span className="font-mono">{`Order Report ${report.code}`}</span> : "Order Report"}
        className="max-w-xl max-h-[82vh] sm:max-h-[85vh]"
      >
        {loading || !report ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : (
          <div className="space-y-4 text-sm pr-1">
            <ReportInfoSection report={report} />
            <OrderInfoSection order={report.order} />
            {report.adminResponse && <AdminResponseSection report={report} />}
            {report.proofImageMime && (
              <EvidenceSection
                uploadedAt={report.proofImageUploadedAt}
                onView={() => setProofOpen(true)}
              />
            )}
          </div>
        )}
      </Dialog>

      <Dialog open={proofOpen} onClose={() => setProofOpen(false)} title="Delivery proof" className="max-w-2xl max-h-[85vh]">
        {reportId && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/reports/not-received/${reportId}/proof`}
              alt="Delivery proof"
              className="max-h-[60vh] w-full rounded-md object-contain bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28]"
            />
            <div className="flex justify-end">
              <a
                href={`/api/reports/not-received/${reportId}/proof`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
              >
                Open full image in new tab ↗
              </a>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}

function ReportInfoSection({ report }: { report: NotReceivedReportDetail }) {
  return (
    <section>
      <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
        01 / Report Information
      </p>
      <div className="grid grid-cols-2 gap-3 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3.5">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Report</p>
          <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9]">{report.code}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C] mb-0.5">Status</p>
          <DeliveryReportStatusBadge status={report.status} />
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Reason</p>
          <p className="text-xs text-[#141413] dark:text-[#F2EFE9]">{report.reason ?? "—"}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Reported</p>
          <p className="font-mono text-xs text-[#141413] dark:text-[#F2EFE9]">{formatDateTime(report.createdAt)}</p>
        </div>
      </div>
      {report.message && (
        <p className="mt-2 rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 py-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
          {report.message}
        </p>
      )}
    </section>
  );
}

function OrderInfoSection({ order }: { order: NotReceivedReportDetail["order"] }) {
  return (
    <section>
      <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
        02 / Order Information
      </p>
      <div className="grid grid-cols-2 gap-3 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3.5">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Order</p>
          <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9]">{orderCode(order.id)}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C] mb-0.5">Order status</p>
          <StatusBadge status={order.status} />
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Recipient</p>
          <p className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">{order.phoneNumber}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Network</p>
          <p className="font-mono text-[#141413] dark:text-[#F2EFE9]">{order.network}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Size</p>
          <p className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">{order.gbAmount} GB</p>
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">Amount</p>
          <p className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">{formatGHS(order.amount)}</p>
        </div>
      </div>
    </section>
  );
}

function AdminResponseSection({ report }: { report: NotReceivedReportDetail }) {
  return (
    <section className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-3.5 py-3 dark:border-[#52B788]/30 dark:bg-[#1F5C45]/20">
      <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#1F5C45] dark:text-[#52B788]">
        <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} /> Administrative Response
      </p>
      <p className="mt-1.5 text-xs text-[#141413] dark:text-[#F2EFE9]">
        {sanitizeCustomerRefundNote(report.adminResponse, report.order?.amount)}
      </p>
      {report.respondedAt && (
        <p className="mt-1 font-mono text-[10px] text-[#1F5C45]/80 dark:text-[#52B788]/80">
          {formatDateTime(report.respondedAt)}
          {report.respondedBy ? ` · by ${report.respondedBy.toLowerCase().includes("bigwin") ? "Support Team" : report.respondedBy}` : ""}
        </p>
      )}
    </section>
  );
}

function EvidenceSection({
  uploadedAt,
  onView,
}: {
  uploadedAt: string | null;
  onView: () => void;
}) {
  return (
    <section>
      <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
        03 / Delivery Evidence
      </p>
      <div className="flex items-center justify-between rounded-md border border-[#DFDBD2] px-3 py-2.5 dark:border-[#2E2D28]">
        <p className="flex items-center gap-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
          <ImageIcon className="h-4 w-4" strokeWidth={1.75} />
          Proof image uploaded
          {uploadedAt ? ` · ${formatDateTime(uploadedAt)}` : ""}
        </p>
        <Button size="sm" variant="outline" onClick={onView}>
          View Proof Image
        </Button>
      </div>
    </section>
  );
}
