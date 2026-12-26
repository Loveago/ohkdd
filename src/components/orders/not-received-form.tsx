"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";
import { formatDateTime, deliveryReportCode, REPORT_WINDOW_HOURS } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import { Clock } from "lucide-react";

export const REPORT_REASONS = [
  "Data not received",
  "Partial data received",
  "Wrong number sent",
  "Other",
];

export interface ReportWindowInfo {
  completedAt: string | null;
  deadline: string | null;
  open: boolean;
  hasReport: boolean;
  windowHours?: number | null;
}

/** Report deadline banner inside the order details window (§6). */
export function ReportWindowBanner({ reportWindow }: { reportWindow: ReportWindowInfo | null }) {
  const [, setNow] = React.useState(Date.now());

  React.useEffect(() => {
    if (!reportWindow?.open || !reportWindow.deadline) return;
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, [reportWindow?.open, reportWindow?.deadline]);

  if (!reportWindow || !reportWindow.completedAt || !reportWindow.deadline) return null;

  const hours = reportWindow.windowHours ?? REPORT_WINDOW_HOURS;

  if (reportWindow.open) {
    const ms = new Date(reportWindow.deadline).getTime() - Date.now();
    const totalMinutes = Math.max(0, Math.floor(ms / 60000));
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return (
      <div className="rounded-sm border border-[#B8860B]/35 bg-[#B8860B]/10 px-3 py-2.5 text-xs">
        <p className="flex items-center gap-1.5 font-semibold text-[#8F6700] dark:text-[#E5B842]">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
          Not Received reporting available
          {reportWindow.hasReport
            ? " · report submitted"
            : ` · ${h > 0 ? `${h}h ${m}m` : `${m}m`} remaining`}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-[#8F6700]/80 dark:text-[#E5B842]/80">
          Open until {formatDateTime(reportWindow.deadline)} ({hours}h window)
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2.5 text-xs dark:border-[#2E2D28] dark:bg-[#22221E]">
      <p className="font-semibold text-[#141413] dark:text-[#F2EFE9]">Reporting period expired</p>
      <p className="mt-0.5 text-[#5C5A54] dark:text-[#9A968C]">
        The {hours}-hour reporting period for this order has ended.
        {reportWindow.hasReport ? " Your submitted report remains available below." : ""}
      </p>
    </div>
  );
}

/** Not Received report creation dialog — posts to the existing report API. */
export function NotReceivedReportFormDialog({
  order,
  open,
  onClose,
  onSubmitted,
}: {
  order: { id: number; phoneNumber: string; gbAmount: number; network: string } | null;
  open: boolean;
  onClose: () => void;
  onSubmitted: (report: { id: string; seq: number }) => void;
}) {
  const { toast } = useToast();
  const [reason, setReason] = React.useState(REPORT_REASONS[0]);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const submit = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const res = await fetch("/api/reports/not-received", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, reason, message: message || undefined }),
      });
      const json = await res.json();
      if (res.ok) {
        toast(`Report ${deliveryReportCode(json.report.seq)} submitted`, "success");
        setMessage("");
        setReason(REPORT_REASONS[0]);
        onSubmitted(json.report);
        onClose();
      } else {
        toast(json.error ?? "Failed to submit report", "error");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Report not received">
      <div className="space-y-4">
        <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
          Reporting <strong className="font-mono text-[#141413] dark:text-[#F2EFE9]">{order ? orderCode(order.id) : ""}</strong> to{" "}
          <span className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">{order?.phoneNumber}</span> ({order?.gbAmount} GB {order?.network}).
        </p>
        <div className="space-y-1.5">
          <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            01 / Issue Reason
          </label>
          <select
            className="h-9 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-xs font-medium text-[#141413] outline-none transition-colors focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            02 / Additional Details (Optional)
          </label>
          <textarea
            className="h-20 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 outline-none transition-colors focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
            placeholder="Describe the issue (optional)"
            value={message}
            maxLength={600}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
          <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={submit}
            disabled={busy}
            className="bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] text-white"
          >
            {busy ? <Spinner className="h-3.5 w-3.5" /> : "Submit Report"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
