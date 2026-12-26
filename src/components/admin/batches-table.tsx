"use client";

import { EmptyState, Spinner } from "@/components/shared";
import { BatchStatusBadge, BatchStatsChips, type BatchStats } from "@/components/batches/batch-ui";
import { ProgressBar } from "@/components/ui/progress";
import { formatDateTime, formatGHS } from "@/lib/types";
import { Layers } from "lucide-react";

export interface BatchRow {
  id: string;
  batchCode: string;
  network: string;
  status: string;
  totalRecipients: number;
  totalGb: number;
  totalAmount: number;
  createdAt: string;
  user?: { name: string; email: string } | null;
  stats: BatchStats;
  progress: number;
}

export function BatchesTable({
  data,
  loading,
  onOpen,
  selectedIds,
  onToggleSelectRow,
  onToggleSelectAll,
  onChangeStatus,
}: {
  data: BatchRow[];
  loading: boolean;
  onOpen: (b: BatchRow) => void;
  selectedIds?: Set<string>;
  onToggleSelectRow?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onChangeStatus?: (batchId: string, action: string) => void;
}) {
  if (loading) {
    return (
      <div className="flex justify-center rounded-lg border border-[#DFDBD2] bg-white py-12 dark:border-[#2E2D28] dark:bg-[#181815]">
        <Spinner className="h-6 w-6 text-brand-600" />
      </div>
    );
  }

  const allSelected = selectedIds && selectedIds.size === data.length && data.length > 0;

  return (
    <div className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
      {data.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No batches found"
          description="Batches group orders per network. Adjust the filters or wait for new orders."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm text-left">
            <thead>
              <tr className="border-b border-[#DFDBD2] text-xs text-[#5C5A54] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E]">
                {onToggleSelectRow && (
                  <th className="px-3 py-3 w-8 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={onToggleSelectAll}
                      className="rounded border-[#DFDBD2] dark:border-[#3A3832]"
                    />
                  </th>
                )}
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Batch</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">User</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Network</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Recipients</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Value</th>
                <th className="min-w-[180px] px-4 py-3 font-semibold whitespace-nowrap">Progress</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                {onChangeStatus && <th className="px-4 py-3 font-semibold whitespace-nowrap">Change Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
              {data.map((b) => (
                <tr
                  key={b.id}
                  className="cursor-pointer hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]"
                  onClick={() => onOpen(b)}
                >
                  {onToggleSelectRow && (
                    <td className="px-3 py-3" onClick={(ev) => ev.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds?.has(b.id)}
                        onChange={() => onToggleSelectRow(b.id)}
                        className="rounded border-[#DFDBD2] dark:border-[#3A3832]"
                      />
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold tracking-wide text-brand-600 dark:text-brand-400">
                      {b.batchCode}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C5A54]">{formatDateTime(b.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    {b.user ? (
                      <>
                        <p className="font-medium">{b.user.name}</p>
                        <p className="text-xs text-[#5C5A54]">{b.user.email}</p>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">{b.network}</td>
                  <td className="px-4 py-3">{b.stats.total || b.totalRecipients}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{b.totalGb} GB</p>
                    <p className="text-xs text-[#5C5A54]">{formatGHS(b.totalAmount)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        value={b.stats.completed + b.stats.cancelled}
                        total={b.stats.total}
                        className="w-24"
                      />
                      <span className="text-xs font-semibold text-[#5C5A54]">{b.progress}%</span>
                    </div>
                    <BatchStatsChips stats={b.stats} className="mt-1.5" />
                  </td>
                  <td className="px-4 py-3">
                    <BatchStatusBadge status={b.status} />
                  </td>
                  {onChangeStatus && (
                    <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}>
                      <select
                        defaultValue=""
                        onChange={(ev) => {
                          if (ev.target.value) {
                            onChangeStatus(b.id, ev.target.value);
                            ev.target.value = "";
                          }
                        }}
                        className="h-8 rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] px-2 text-xs font-semibold text-[#141413] outline-none transition hover:border-brand-500 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] [&>option]:bg-white [&>option]:text-[#141413] dark:[&>option]:bg-[#181815] dark:[&>option]:text-[#F2EFE9] cursor-pointer"
                      >
                        <option value="" disabled>Change Status ▾</option>
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Processed">Processed</option>
                        <option value="Refund">Refund</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}