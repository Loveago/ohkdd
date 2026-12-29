"use client";

import * as React from "react";
import Link from "next/link";
import { formatGHS } from "@/lib/types";
import { isMtnPrefix } from "@/lib/phone-utils";
import {
  Check,
  Copy,
  Send,
  ShoppingBag,
  Trash2,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Wallet,
  Search,
  ArrowUpRight,
  Loader2,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Line {
  phoneNumber: string;
  network: string;
  gbAmount: number;
  price: number | null;
  verificationStatus?: "verified" | "unverified" | "checking";
  isDuplicate?: boolean;
  source?: "paste" | "manual";
}

export function QueueList({
  lines,
  unavailableIndices,
  onRemoveUnavailable,
  onRemove,
  onClear,
}: {
  lines: Line[];
  unavailableIndices?: Set<number>;
  onRemoveUnavailable?: () => void;
  onRemove: (i: number) => void;
  onClear: () => void;
}) {
  const [copied, setCopied] = React.useState(false);
  const [filterQuery, setFilterQuery] = React.useState("");

  const copyAll = async () => {
    if (!lines.length) return;
    const text = lines.map((l) => `${l.phoneNumber} ${l.gbAmount}gb`).join("\n");
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const filteredLines = React.useMemo(() => {
    if (!filterQuery.trim()) return lines.map((line, originalIndex) => ({ line, originalIndex }));
    const q = filterQuery.toLowerCase().trim();
    return lines
      .map((line, originalIndex) => ({ line, originalIndex }))
      .filter(({ line }) => line.phoneNumber.includes(q) || line.network.toLowerCase().includes(q));
  }, [lines, filterQuery]);

  const totalGb = lines.reduce((acc, l) => acc + l.gbAmount, 0);
  const hasUnavailable = (unavailableIndices?.size ?? 0) > 0;

  return (
    <div className="overflow-hidden rounded-md border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
      {/* Queue Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFDBD2] bg-[#EDEAE2]/60 px-4 py-3 dark:border-[#2E2D28] dark:bg-[#22221E]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]">
            <Layers className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                Dispatch Queue Ledger
              </h3>
              <span className="rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
                {lines.length} {lines.length === 1 ? "ORDER" : "ORDERS"}
              </span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              {lines.length > 0
                ? `${totalGb} GB total volume queued`
                : "Recipients waiting for dispatch"}
            </p>
          </div>
        </div>

        {lines.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={copyAll}
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#141413] hover:bg-[#F6F4EF] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#10100E] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                  <span className="text-[#1F5C45] dark:text-[#52B788]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
                  <span>Copy lines</span>
                </>
              )}
            </button>
            <button
              onClick={onClear}
              type="button"
              className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#B3261E]/30 bg-[#B3261E]/10 px-2.5 text-xs font-medium text-[#B3261E] hover:bg-[#B3261E]/15 dark:border-[#E05A4F]/30 dark:bg-[#E05A4F]/15 dark:text-[#E05A4F] transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      {/* Disabled / Inactive Network Banner */}
      {hasUnavailable && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B3261E]/30 bg-[#B3261E]/10 px-4 py-3 text-xs text-[#B3261E] dark:text-[#E05A4F]">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="leading-relaxed">
              <strong>{unavailableIndices?.size} order(s)</strong> belong to disabled carrier networks or unavailable packages and cannot be dispatched.
            </span>
          </div>
          {onRemoveUnavailable && (
            <button
              type="button"
              onClick={onRemoveUnavailable}
              className="shrink-0 rounded-sm bg-[#B3261E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              Remove Disabled ({unavailableIndices?.size})
            </button>
          )}
        </div>
      )}

      {/* Filter bar if many items */}
      {lines.length > 6 && (
        <div className="border-b border-[#DFDBD2] bg-[#F6F4EF] px-4 py-2.5 dark:border-[#2E2D28] dark:bg-[#10100E]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search phone number in queue..."
              className="h-8 w-full rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] pl-9 pr-3 font-mono text-xs text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
            />
          </div>
        </div>
      )}

      {/* Queue Body */}
      {lines.length === 0 ? (
        <div className="py-12 text-center px-4 space-y-2.5">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
              Your dispatch queue is empty
            </p>
            <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-sm mx-auto">
              Choose your network carrier above and enter recipient numbers to populate this manifest.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] max-h-[520px] overflow-y-auto">
          {filteredLines.map(({ line: l, originalIndex }) => {
            const isMtn = l.network === "MTN";
            const isTelecel = l.network === "TELECEL";
            const isBigTime = l.network === "AIRTELTIGO_BIGTIME";
            const isPorted = isMtn && !isMtnPrefix(l.phoneNumber);
            const isUnavailable = unavailableIndices?.has(originalIndex);
            const isVerified = l.verificationStatus === "verified";
            const isUnverified = l.verificationStatus === "unverified";
            const isChecking = l.verificationStatus === "checking";
            const isDuplicate = Boolean(l.isDuplicate);

            return (
              <div
                key={`${l.phoneNumber}-${originalIndex}`}
                className={cn(
                  "group flex items-center gap-3 px-4 py-2.5 text-xs transition-colors",
                  isUnavailable
                    ? "bg-[#B3261E]/[0.06] dark:bg-[#E05A4F]/10"
                    : isUnverified
                    ? "bg-[#EAB308]/[0.08] dark:bg-[#EAB308]/[0.10]"
                    : isVerified
                    ? "bg-[#16A34A]/[0.05] dark:bg-[#22C55E]/[0.06]"
                    : "hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/60"
                )}
              >
                {/* Index */}
                <span className="flex h-6 w-7 shrink-0 items-center justify-center rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] font-medium tabular-nums text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                  {String(originalIndex + 1).padStart(2, "0")}
                </span>

                {/* Number & Flags */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span
                      className={cn(
                        "font-mono font-semibold tabular-nums text-xs sm:text-sm",
                        isUnverified
                          ? "text-[#92400E] dark:text-[#FACC15]"
                          : isVerified
                          ? "text-[#166534] dark:text-[#4ADE80]"
                          : "text-[#141413] dark:text-[#F2EFE9]"
                      )}
                    >
                      {l.phoneNumber}
                    </span>
                    {isUnavailable && (
                      <span className="rounded-sm border border-[#B3261E]/30 bg-[#B3261E]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#B3261E] dark:text-[#E05A4F]">
                        Disabled
                      </span>
                    )}
                    {isVerified && !isUnavailable && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#16A34A]/30 bg-[#16A34A]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#166534] dark:border-[#22C55E]/30 dark:bg-[#22C55E]/15 dark:text-[#4ADE80]">
                        <CheckCircle2 className="h-2.5 w-2.5" strokeWidth={2} />
                        Verified
                      </span>
                    )}
                    {isUnverified && !isUnavailable && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#EAB308]/40 bg-[#EAB308]/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#854D0E] dark:border-[#FACC15]/40 dark:bg-[#FACC15]/15 dark:text-[#FACC15]">
                        <AlertTriangle className="h-2.5 w-2.5" strokeWidth={2} />
                        Unverified
                      </span>
                    )}
                    {isChecking && !isUnavailable && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                        <Loader2 className="h-2.5 w-2.5 animate-spin" strokeWidth={2} />
                        Checking
                      </span>
                    )}
                    {isDuplicate && !isUnavailable && (
                      <span className="rounded-sm border border-[#C84B2A]/35 bg-[#C84B2A]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#C84B2A] dark:border-[#E2603C]/35 dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
                        Duplicate
                      </span>
                    )}
                    {isPorted && !isUnavailable && (
                      <span className="rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#8F6700] dark:text-[#E5B842]">
                        Ported MTN
                      </span>
                    )}
                  </div>
                </div>

                {/* Carrier Tag */}
                <span
                  className={cn(
                    "hidden sm:inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                    isMtn
                      ? "bg-[#B8860B]/10 text-[#8F6700] border-[#B8860B]/30 dark:bg-[#B8860B]/20 dark:text-[#E5B842]"
                      : isTelecel
                      ? "bg-[#B3261E]/10 text-[#B3261E] border-[#B3261E]/30 dark:bg-[#E05A4F]/15 dark:text-[#E05A4F]"
                      : "bg-[#1F4E79]/10 text-[#1F4E79] border-[#1F4E79]/30 dark:bg-[#5B9BD5]/15 dark:text-[#7EB5E4]"
                  )}
                >
                  {isBigTime ? "AT+" : l.network === "AIRTELTIGO" ? "AT" : l.network}
                </span>

                {/* Data Volume */}
                <span className="inline-flex items-center rounded-sm border border-[#1F5C45]/25 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/25 dark:text-[#52B788]">
                  {l.gbAmount} GB
                </span>

                {/* Price */}
                <span className="w-20 text-right font-mono font-semibold text-[#141413] dark:text-[#F2EFE9] tabular-nums">
                  {formatGHS(l.price ?? 0)}
                </span>

                {/* Remove Line */}
                <button
                  onClick={() => onRemove(originalIndex)}
                  type="button"
                  className="rounded-sm p-1.5 text-[#5C5A54] hover:bg-[#B3261E]/10 hover:text-[#B3261E] dark:text-[#9A968C] dark:hover:bg-[#E05A4F]/15 dark:hover:text-[#E05A4F] transition-colors cursor-pointer"
                  title="Remove from queue"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SendSummary({
  count,
  total,
  totalGb,
  userBalance,
  submitting,
  submissionEnabled = true,
  unavailableCount = 0,
  onSubmit,
}: {
  count: number;
  total: number;
  totalGb?: number;
  userBalance?: number | null;
  submitting: boolean;
  submissionEnabled?: boolean;
  unavailableCount?: number;
  onSubmit: () => void;
}) {
  const hasInsufficientBalance =
    userBalance !== null && userBalance !== undefined && userBalance < total && total > 0;
  const deficit = hasInsufficientBalance ? total - (userBalance ?? 0) : 0;
  const hasUnavailable = unavailableCount > 0;

  return (
    <div className="rounded-md border border-[#2E2D28] border-t-2 border-t-[#E2603C] bg-[#141413] p-5 text-[#F2EFE9]">
      {/* Terminal Title */}
      <div className="flex items-center justify-between border-b border-[#2E2D28] pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#E2603C]/40 bg-[#E2603C]/15 text-[#E2603C]">
            <Zap className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <h3 className="font-display text-sm font-semibold tracking-tight text-[#F2EFE9]">
              Dispatch Terminal
            </h3>
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#9A968C]">
              Direct Telecom Gateway
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#52B788]/30 bg-[#1F5C45]/25 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#52B788]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#52B788]" />
          Live
        </span>
      </div>

      {/* Metrics Console */}
      <div className="my-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-sm border border-[#2E2D28] bg-[#181815] p-2.5">
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#9A968C] block">
            Orders
          </span>
          <span className="font-mono text-lg font-semibold tabular-nums text-[#F2EFE9]">{count}</span>
        </div>
        <div className="rounded-sm border border-[#2E2D28] bg-[#181815] p-2.5">
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#9A968C] block">
            Volume
          </span>
          <span className="font-mono text-lg font-semibold tabular-nums text-[#E2603C]">
            {totalGb ?? 0}
            <span className="text-[10px] font-normal text-[#9A968C] ml-0.5">GB</span>
          </span>
        </div>
        <div className="rounded-sm border border-[#2E2D28] bg-[#181815] p-2.5">
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#9A968C] block">
            Cost
          </span>
          <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#F2EFE9] block leading-7 whitespace-nowrap">
            {formatGHS(total)}
          </span>
        </div>
      </div>

      {/* Wallet Balance Telemetry + Progress Bar */}
      {userBalance !== null && userBalance !== undefined && (
        <div className="mb-4 rounded-sm border border-[#2E2D28] bg-[#181815] p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[#9A968C] font-medium">
              <Wallet className="h-3.5 w-3.5 text-[#E2603C]" strokeWidth={1.75} />
              Available Balance
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#F2EFE9]">
              {formatGHS(userBalance)}
            </span>
          </div>

          {total > 0 && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-sm bg-[#2E2D28] overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all",
                    hasInsufficientBalance ? "bg-[#E05A4F]" : "bg-[#52B788]"
                  )}
                  style={{
                    width: `${Math.min(100, userBalance > 0 ? Math.round((total / userBalance) * 100) : 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#9A968C] tabular-nums">
                <span>Batch: {formatGHS(total)}</span>
                <span>
                  {userBalance > 0 ? Math.round((total / userBalance) * 100) : 100}% of wallet
                </span>
              </div>
            </div>
          )}

          {hasUnavailable ? (
            <div className="flex items-center justify-between rounded-sm bg-[#E05A4F]/15 border border-[#E05A4F]/30 px-2.5 py-1.5 text-[11px] text-[#E05A4F]">
              <span className="flex items-center gap-1.5 font-medium">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                {unavailableCount} disabled order(s) in queue
              </span>
            </div>
          ) : hasInsufficientBalance ? (
            <div className="flex items-center justify-between rounded-sm bg-[#B8860B]/20 border border-[#E5B842]/30 px-2.5 py-1.5 text-[11px] text-[#E5B842]">
              <span className="flex items-center gap-1.5 font-mono tabular-nums font-medium">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                Shortfall: {formatGHS(deficit)}
              </span>
              <Link
                href="/dashboard/billing"
                className="font-semibold underline hover:text-white inline-flex items-center gap-0.5"
              >
                Top up
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
              </Link>
            </div>
          ) : count > 0 ? (
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52B788]">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Sufficient balance for this batch</span>
            </div>
          ) : null}
        </div>
      )}

      {/* Dispatch Action Button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={submitting || count === 0 || !submissionEnabled || hasUnavailable}
        className={cn(
          "w-full flex h-11 items-center justify-center gap-2 rounded-md px-5 font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer",
          hasUnavailable
            ? "bg-[#B3261E] text-white hover:opacity-90"
            : hasInsufficientBalance
            ? "bg-[#B8860B] text-white hover:opacity-90"
            : "bg-[#E2603C] text-white hover:bg-[#C84B2A]",
          (submitting || count === 0 || !submissionEnabled || hasUnavailable) &&
            "opacity-50 cursor-not-allowed pointer-events-none"
        )}
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
            <span>Processing Dispatch…</span>
          </>
        ) : hasUnavailable ? (
          <>
            <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
            <span>Remove {unavailableCount} Disabled Order{unavailableCount === 1 ? "" : "s"}</span>
          </>
        ) : (
          <>
            <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>
              {count === 0
                ? "Queue Empty — Add Orders"
                : "Send Orders Now"}
            </span>
          </>
        )}
      </button>

      {/* Safety Notice */}
      <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-wider text-[#9A968C]">
        okdata Batch Router · Zero Commission Fees
      </p>
    </div>
  );
}
