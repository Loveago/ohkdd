"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { BATCH_STATUS_META } from "@/lib/types";

export function BatchStatusBadge({ status, className }: { status: string; className?: string }) {
  const upper = typeof status === "string" ? status.toUpperCase() : status;
  const meta =
    BATCH_STATUS_META[status] ||
    BATCH_STATUS_META[upper] ||
    (status === "COMPLETED" ? BATCH_STATUS_META["Processed"] : undefined);
  if (!meta) {
    return (
      <Badge variant="muted" className={cn("rounded-sm font-mono text-[10px] uppercase tracking-wider", className)}>
        {status}
      </Badge>
    );
  }
  return (
    <Badge
      variant="muted"
      className={cn("rounded-sm font-mono text-[10px] uppercase tracking-wider", meta.className, className)}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </Badge>
  );
}

export interface BatchStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  cancelled: number;
}

export function BatchStatsChips({ stats, className }: { stats: BatchStats; className?: string }) {
  const chips = [
    { label: "pending", value: stats.pending, cls: "text-[#8F6700] dark:text-[#E5B842]" },
    { label: "processing", value: stats.processing, cls: "text-[#1F4E79] dark:text-[#7EB5E4]" },
    { label: "processed", value: stats.completed, cls: "text-[#1F5C45] dark:text-[#52B788]" },
    { label: "failed", value: stats.failed, cls: "text-[#B3261E] dark:text-[#E05A4F]" },
    { label: "refund", value: stats.cancelled, cls: "text-[#5C5A54] dark:text-[#9A968C]" },
  ];
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums", className)}>
      {chips.map((c) => (
        <span key={c.label} className={cn("font-medium", c.cls, c.value === 0 && "opacity-40")}>
          {c.value} {c.label}
        </span>
      ))}
    </div>
  );
}

/** Triggers a client-side download of a base64-encoded file (Excel workbook). */
export function downloadBase64(fileName: string, base64: string) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
