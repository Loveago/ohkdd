"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, History } from "lucide-react";
import { fromPesewas } from "@/lib/storefront-utils";

export interface ResellerTransactionItem {
  id: string;
  type: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  pendingBefore: number | null;
  pendingAfter: number | null;
  reference: string | null;
  description: string | null;
  createdAt: string;
}

const TYPE_STYLES: Record<string, { cls: string; dot: string }> = {
  COMMISSION: {
    cls: "border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]",
    dot: "bg-[#B8860B] dark:bg-[#D4A22A]",
  },
  COMMISSION_RELEASE: {
    cls: "border border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]",
    dot: "bg-[#1F5C45] dark:bg-[#4FA685]",
  },
  COMMISSION_REVERSAL: {
    cls: "border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400",
    dot: "bg-red-700 dark:bg-red-400",
  },
  WITHDRAWAL: {
    cls: "border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]",
    dot: "bg-[#C84B2A] dark:bg-[#E2603C]",
  },
  WITHDRAWAL_REVERSAL: {
    cls: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]",
    dot: "bg-[#141413] dark:bg-[#F2EFE9]",
  },
  ADJUSTMENT: {
    cls: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]",
    dot: "bg-[#5C5A54] dark:bg-[#9A968C]",
  },
};

export function WalletLedgerView({
  transactions,
  total,
  page,
  pageSize = 15,
}: {
  transactions: ResellerTransactionItem[];
  total: number;
  page: number;
  pageSize?: number;
}) {
  const router = useRouter();
  const totalPages = Math.ceil(total / pageSize) || 1;

  function goToPage(p: number) {
    const next = Math.max(1, Math.min(totalPages, p));
    const url = new URL(window.location.href);
    url.searchParams.set("txPage", String(next));
    router.push(url.pathname + url.search);
  }

  if (total === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-12 text-center text-xs text-[#5C5A54] dark:text-[#9A968C]">
        <History className="mx-auto h-7 w-7 text-[#5C5A54] dark:text-[#9A968C] mb-2" strokeWidth={1.75} />
        <p className="font-mono uppercase tracking-wider text-[11px]">No settlement transactions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815]">
      {/* Mobile Receipt Cards (sm:hidden) */}
      <div className="divide-y divide-dashed divide-[#DFDBD2] dark:divide-[#2E2D28] sm:hidden">
        {transactions.map((t) => {
          const isPositive = t.amount >= 0;
          const style = TYPE_STYLES[t.type] || {
            cls: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]",
            dot: "bg-[#5C5A54] dark:bg-[#9A968C]",
          };

          return (
            <div key={t.id} className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider ${style.cls}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                  {t.type}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                  {new Date(t.createdAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </div>

              <div className="flex items-end justify-between border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-2.5">
                <div className="min-w-0 pr-2">
                  <p
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      isPositive ? "text-[#1F5C45] dark:text-[#4FA685]" : "text-[#C84B2A] dark:text-[#E2603C]"
                    }`}
                  >
                    {isPositive ? "+" : "−"}GHS {fromPesewas(Math.abs(t.amount)).toFixed(2)}
                  </p>
                  {t.description && (
                    <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">{t.description}</p>
                  )}
                  {t.reference && (
                    <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5 truncate">
                      REF: <span className="text-[#141413] dark:text-[#F2EFE9]">{t.reference}</span>
                    </p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-mono text-[#5C5A54] dark:text-[#9A968C] uppercase tracking-wider block">
                    Balance
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    GHS {fromPesewas(t.balanceAfter).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Ledger Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#22221E]/60 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              <th className="px-4 py-3">Type &amp; Description</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Reference ID</th>
              <th className="px-4 py-3 text-right">Settled Balance</th>
              <th className="px-4 py-3 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed divide-[#DFDBD2] dark:divide-[#2E2D28] font-mono tabular-nums">
            {transactions.map((t) => {
              const isPositive = t.amount >= 0;
              const style = TYPE_STYLES[t.type] || {
                cls: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]",
                dot: "bg-[#5C5A54] dark:bg-[#9A968C]",
              };

              return (
                <tr key={t.id} className="hover:bg-[#F6F4EF]/80 dark:hover:bg-[#22221E]/50 transition-colors">
                  <td className="px-4 py-3 font-sans">
                    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider ${style.cls}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {t.type}
                    </span>
                    {t.description && (
                      <p className="mt-1 text-xs text-[#141413] dark:text-[#F2EFE9]">{t.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`font-semibold text-xs ${
                        isPositive ? "text-[#1F5C45] dark:text-[#4FA685]" : "text-[#C84B2A] dark:text-[#E2603C]"
                      }`}
                    >
                      {isPositive ? "+" : "−"}GHS {fromPesewas(Math.abs(t.amount)).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#5C5A54] dark:text-[#9A968C] font-medium">
                    {t.reference || "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-[#141413] dark:text-[#F2EFE9] font-semibold">
                    GHS {fromPesewas(t.balanceAfter).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-[#5C5A54] dark:text-[#9A968C] text-[11px]">
                    {new Date(t.createdAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF]/50 dark:bg-[#10100E]/40 px-4 py-3 text-xs font-mono">
          <span className="text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
            Page <strong className="text-[#141413] dark:text-[#F2EFE9]">{page}</strong> /{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">{totalPages}</strong> ({total} entries)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
              className="flex items-center gap-1 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => goToPage(page + 1)}
              className="flex items-center gap-1 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
