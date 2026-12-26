"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  Check,
  AlertCircle,
  Filter,
  RefreshCw,
  ExternalLink,
  Store,
  DollarSign,
  ArrowDownToLine,
  Phone,
  User,
} from "lucide-react";
import { EmptyState, Spinner } from "@/components/shared";

export interface WithdrawalItem {
  id: string;
  seq: number;
  reference: string;
  userId: string;
  userName: string;
  userEmail: string;
  storefrontSlug: string | null;
  storefrontName: string | null;
  storefrontStatus: string | null;
  amount: number; // pesewas
  fee: number; // pesewas
  netAmount: number; // pesewas
  amountGHS: number;
  feeGHS: number;
  netAmountGHS: number;
  network: string;
  momoNumber: string;
  accountName: string;
  status: string;
  note: string | null;
  adminNote: string | null;
  processedBy: string | null;
  requestedAt: string;
  processedAt: string | null;
}

export interface WithdrawalStats {
  pendingCount: number;
  pendingAmountGHS: number;
  pendingNetAmountGHS: number;
  approvedCount: number;
  approvedAmountGHS: number;
  approvedNetAmountGHS: number;
  rejectedCount: number;
  totalFeeCollectedGHS: number;
}

const NETWORK_BADGES: Record<string, string> = {
  MTN: "bg-[#B8860B]/10 text-[#7A5900] border-[#B8860B]/30 dark:bg-[#B8860B]/15 dark:text-[#E5B842] dark:border-[#E5B842]/30",
  TELECEL: "bg-[#B3261E]/10 text-[#B3261E] border-[#B3261E]/30 dark:bg-[#B3261E]/20 dark:text-[#E05A4F] dark:border-[#E05A4F]/30",
  AIRTELTIGO: "bg-brand-100 text-brand-900 border-brand-300 dark:bg-brand-500/15 dark:text-brand-300 dark:border-brand-500/30",
};

export function AdminWithdrawalsView({
  initialWithdrawals,
  initialStats,
}: {
  initialWithdrawals: WithdrawalItem[];
  initialStats: WithdrawalStats;
}) {
  const router = useRouter();
  const [withdrawals, setWithdrawals] = React.useState<WithdrawalItem[]>(initialWithdrawals);
  const [stats, setStats] = React.useState<WithdrawalStats>(initialStats);
  const [loading, setLoading] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [networkFilter, setNetworkFilter] = React.useState<string>("ALL");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(initialWithdrawals.length);

  // Modal states for action
  const [selectedWithdrawal, setSelectedWithdrawal] = React.useState<WithdrawalItem | null>(null);
  const [actionType, setActionType] = React.useState<"APPROVE" | "REJECT" | null>(null);
  const [actionNote, setActionNote] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [feedbackMsg, setFeedbackMsg] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Copy tracking
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  function copyToClipboard(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  }

  const fetchWithdrawals = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (networkFilter !== "ALL") params.set("network", networkFilter);
      if (search) params.set("search", search);
      params.set("page", String(page));
      params.set("pageSize", "20");

      const res = await fetch(`/api/admin/storefront-withdrawals?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setWithdrawals(data.withdrawals || []);
        if (data.stats) setStats(data.stats);
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages || 1);
          setTotalCount(data.pagination.total || 0);
        }
      }
    } catch (err) {
      console.error("Failed to load storefront withdrawals:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, networkFilter, search, page]);

  // Reset page to 1 when filters or search change
  React.useEffect(() => {
    setPage(1);
  }, [statusFilter, networkFilter, search]);

  React.useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedWithdrawal || !actionType) return;
    setSubmitting(true);
    setFeedbackMsg(null);

    try {
      const res = await fetch("/api/admin/storefront-withdrawals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedWithdrawal.id,
          action: actionType,
          adminNote: actionNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to ${actionType.toLowerCase()} withdrawal`);

      setFeedbackMsg({
        kind: "ok",
        text: `Withdrawal ${selectedWithdrawal.reference} successfully ${
          actionType === "APPROVE" ? "approved & debited" : "rejected"
        }!`,
      });
      setSelectedWithdrawal(null);
      setActionType(null);
      setActionNote("");

      // Trigger global badge update
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("nav-counts-update"));
      }

      await fetchWithdrawals();
      router.refresh();
    } catch (err: any) {
      setFeedbackMsg({ kind: "err", text: err?.message || "An error occurred" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Alert Banner when pending withdrawals exist */}
      {stats.pendingCount > 0 && (
        <div className="relative overflow-hidden rounded-lg border border-[#B8860B]/30 bg-[#B8860B]/10 p-4 shadow-sm dark:border-[#E5B842]/30 dark:bg-[#B8860B]/15">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B8860B]/20 text-[#7A5900] dark:bg-[#B8860B]/15 dark:text-[#E5B842]">
                <AlertCircle className="h-5 w-5 animate-pulse" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#7A5900] dark:text-[#E5B842]">
                  {stats.pendingCount} Pending Storefront Withdrawal{stats.pendingCount === 1 ? "" : "s"} Awaiting Payout
                </h3>
                <p className="text-xs text-[#7A5900]/80 dark:text-[#E5B842]/80">
                  Total payout to disburse: <span className="font-semibold text-[#7A5900] dark:text-[#F2EFE9]">GHS {stats.pendingNetAmountGHS.toFixed(2)}</span> (after GHS 1.00 fee deduction per withdrawal).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("PENDING");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8860B] px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-[#B8860B] transition-colors"
            >
              Filter Pending ({stats.pendingCount})
            </button>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {feedbackMsg && (
        <div
          className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm ${
            feedbackMsg.kind === "ok"
              ? "bg-forest-500/10 text-forest-500 border border-forest-500/30 dark:bg-forest-500/10 dark:text-[#34966F] dark:border-forest-500/20"
              : "bg-[#B3261E]/10 text-[#B3261E] border border-[#B3261E]/30 dark:bg-[#B3261E]/20 dark:text-[#E05A4F] dark:border-[#E05A4F]/30"
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="text-xs font-bold uppercase hover:opacity-75"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#B8860B]/30 bg-white p-4 shadow-sm dark:border-[#E5B842]/30 dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#7A5900] dark:text-[#E5B842]">Pending Requests</span>
            <Clock className="h-4 w-4 text-[#8F6700] dark:text-[#E5B842]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#7A5900] dark:text-[#E5B842]">{stats.pendingCount}</p>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
            Net payout: GHS {stats.pendingNetAmountGHS.toFixed(2)}
          </p>
        </div>

        <div className="rounded-lg border border-forest-500/30 bg-white p-4 shadow-sm dark:border-forest-500/20 dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-forest-500 dark:text-[#34966F]">Paid Out</span>
            <CheckCircle2 className="h-4 w-4 text-forest-500 dark:text-[#34966F]" />
          </div>
          <p className="mt-2 text-2xl font-black text-forest-500 dark:text-[#34966F]">{stats.approvedCount}</p>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
            Disbursed: GHS {stats.approvedNetAmountGHS.toFixed(2)}
          </p>
        </div>

        <div className="rounded-lg border border-brand-200 bg-white p-4 shadow-sm dark:border-brand-500/20 dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-brand-700 dark:text-brand-400">Platform Fees (GHS 1/wd)</span>
            <DollarSign className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-brand-700 dark:text-brand-400">
            GHS {stats.totalFeeCollectedGHS.toFixed(2)}
          </p>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">Earned from completed payouts</p>
        </div>

        <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#5C5A54]">Rejected Requests</span>
            <XCircle className="h-4 w-4 text-[#5C5A54]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#141413] dark:text-[#F2EFE9]">{stats.rejectedCount}</p>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">Rejected or cancelled</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFDBD2] bg-white p-4 shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === s
                  ? s === "PENDING"
                    ? "bg-[#B8860B] text-white"
                    : s === "APPROVED"
                    ? "bg-forest-500 text-white"
                    : s === "REJECTED"
                    ? "bg-[#B3261E] text-white"
                    : "bg-[#141413] text-white dark:bg-white dark:text-[#141413]"
                  : "bg-[#EDEAE2] text-[#5C5A54] hover:bg-[#DFDBD2] dark:bg-[#22221E] dark:text-[#D4CFC5] dark:hover:bg-[#2E2D28]"
              }`}
            >
              {s === "ALL" ? "All Requests" : s}
              {s === "PENDING" && stats.pendingCount > 0 && (
                <span className="ml-1.5 rounded-full bg-[#B8860B]/20 px-1.5 py-0.2 text-[10px] font-bold text-[#7A5900]">
                  {stats.pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search and Network Filter */}
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <select
            value={networkFilter}
            onChange={(e) => setNetworkFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-xs text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#D4CFC5]"
          >
            <option value="ALL">All Networks</option>
            <option value="MTN">MTN MoMo</option>
            <option value="TELECEL">Telecel Cash</option>
            <option value="AIRTELTIGO">AirtelTigo Money</option>
          </select>

          <div className="relative min-w-48 flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A54]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, MoMo, ref..."
              className="h-9 w-full rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] pl-8 pr-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-brand-500 focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-white dark:placeholder:text-[#9A968C]/60"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchWithdrawals()}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFDBD2] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-white"
            title="Refresh"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-white shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
        {loading && withdrawals.length === 0 ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6 text-brand-600" />
          </div>
        ) : withdrawals.length === 0 ? (
          <EmptyState
            icon={Banknote}
            title="No withdrawals found"
            description={
              statusFilter !== "ALL" || search
                ? "No withdrawal requests match your search or filters."
                : "Reseller withdrawal requests will appear here when submitted."
            }
          />
        ) : (
          <div>
            {/* Mobile Cards View (md:hidden) */}
            <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] md:hidden">
              {withdrawals.map((w) => {
                const netGHSStr = w.netAmountGHS.toFixed(2);
                const isPending = w.status === "PENDING";
                const isApproved = w.status === "APPROVED";
                const isRejected = w.status === "REJECTED";

                return (
                  <div key={w.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-mono font-bold text-xs text-[#141413] dark:text-white">
                        <span>{w.reference}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(w.reference, `ref-${w.id}`)}
                          className="text-[#5C5A54] hover:text-[#5C5A54] dark:hover:text-[#F2EFE9]"
                        >
                          {copiedKey === `ref-${w.id}` ? (
                            <Check className="h-3 w-3 text-forest-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isApproved
                            ? "bg-forest-500/10 text-forest-500 dark:bg-forest-500/15 dark:text-[#34966F]"
                            : isRejected
                            ? "bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#B3261E]/20 dark:text-[#E05A4F]"
                            : "bg-[#B8860B]/10 text-[#7A5900] dark:bg-[#B8860B]/15 dark:text-[#E5B842]"
                        }`}
                      >
                        {isPending && <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] animate-ping" />}
                        {w.status}
                      </span>
                    </div>

                    <div className="text-xs">
                      <p className="font-semibold text-[#141413] dark:text-white">{w.userName}</p>
                      <p className="text-[11px] text-[#5C5A54]">{w.userEmail}</p>
                      {w.storefrontSlug && (
                        <span className="mt-1 inline-block rounded-md bg-brand-100 px-1.5 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                          /store/{w.storefrontSlug}
                        </span>
                      )}
                      <p className="text-[10px] text-[#5C5A54] mt-1">
                        {new Date(w.requestedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-white/[0.02] space-y-1.5 text-xs">
                      <div className="flex justify-between text-[#5C5A54]">
                        <span>Gross Requested:</span>
                        <span className="font-medium text-[#141413] dark:text-[#D4CFC5]">GHS {w.amountGHS.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[#5C5A54]">
                        <span>Platform Fee:</span>
                        <span className="font-semibold text-[#B3261E]">- GHS {w.feeGHS.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
                        <span className="font-bold text-[#141413] dark:text-white">Net Payout to Send:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-sm text-forest-500 dark:text-[#34966F]">
                            GHS {netGHSStr}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(netGHSStr, `net-${w.id}`)}
                            title="Copy exact net amount for MoMo transfer"
                            className="rounded bg-forest-500/10 p-1 text-forest-500 hover:bg-forest-500 dark:bg-forest-500/20 dark:text-[#34966F]"
                          >
                            {copiedKey === `net-${w.id}` ? <Check className="h-3 w-3 text-forest-500" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${NETWORK_BADGES[w.network] || "bg-[#EDEAE2]"}`}>
                          {w.network}
                        </span>
                        <span className="font-mono font-bold text-[#141413] dark:text-white">{w.momoNumber}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(w.momoNumber, `momo-${w.id}`)}
                          className="text-[#5C5A54] hover:text-[#5C5A54]"
                        >
                          {copiedKey === `momo-${w.id}` ? <Check className="h-3 w-3 text-forest-500" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                      <span className="text-[11px] font-medium text-[#5C5A54] dark:text-[#9A968C]">{w.accountName}</span>
                    </div>

                    {w.adminNote && (
                      <p className="text-[11px] text-[#5C5A54] italic dark:text-[#9A968C]">{w.adminNote}</p>
                    )}

                    {isPending && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedWithdrawal(w);
                            setActionType("APPROVE");
                            setActionNote("");
                          }}
                          className="flex-1 rounded-lg bg-forest-500 py-2 text-center text-xs font-semibold text-white shadow hover:bg-forest-500"
                        >
                          Approve &amp; Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedWithdrawal(w);
                            setActionType("REJECT");
                            setActionNote("");
                          }}
                          className="rounded-lg bg-[#B3261E] px-4 py-2 text-center text-xs font-semibold text-white shadow hover:bg-[#B3261E]"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (hidden md:block) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#DFDBD2] bg-[#F6F4EF] text-[11px] font-bold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                  <tr>
                    <th className="px-4 py-3">Reference / Date</th>
                    <th className="px-4 py-3">Reseller</th>
                    <th className="px-4 py-3">Gross Requested</th>
                    <th className="px-4 py-3">Fee</th>
                    <th className="px-4 py-3">Net Payout to Send</th>
                    <th className="px-4 py-3">MoMo Recipient</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                  {withdrawals.map((w) => {
                    const netGHSStr = w.netAmountGHS.toFixed(2);
                    const isPending = w.status === "PENDING";
                    const isApproved = w.status === "APPROVED";
                    const isRejected = w.status === "REJECTED";

                    return (
                      <tr
                        key={w.id}
                        className={`transition-colors hover:bg-[#F6F4EF] dark:hover:bg-white/[0.02] ${
                          isPending ? "bg-[#B8860B]/10 dark:bg-[#B8860B]/15/[0.02]" : ""
                        }`}
                      >
                        {/* Ref & Date */}
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-[#141413] dark:text-white">
                            <span>{w.reference}</span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(w.reference, `ref-${w.id}`)}
                              title="Copy reference"
                              className="text-[#5C5A54] hover:text-[#5C5A54] dark:hover:text-[#F2EFE9]"
                            >
                              {copiedKey === `ref-${w.id}` ? (
                                <Check className="h-3 w-3 text-forest-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#5C5A54]">
                            {new Date(w.requestedAt).toLocaleString("en-GB", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </td>

                        {/* Reseller Info */}
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-[#141413] dark:text-white">{w.userName}</p>
                          <p className="text-[11px] text-[#5C5A54]">{w.userEmail}</p>
                          {w.storefrontSlug && (
                            <div className="mt-1 flex items-center gap-1">
                              <span className="rounded-md bg-brand-100 px-1.5 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                                /store/{w.storefrontSlug}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Gross Amount */}
                        <td className="px-4 py-3 align-top">
                          <span className="font-medium text-[#5C5A54] dark:text-[#D4CFC5]">
                            GHS {w.amountGHS.toFixed(2)}
                          </span>
                        </td>

                        {/* Fee */}
                        <td className="px-4 py-3 align-top">
                          <span className="inline-flex items-center rounded-full bg-[#B3261E]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B3261E] dark:bg-[#B3261E]/20 dark:text-[#E05A4F]">
                            - GHS {w.feeGHS.toFixed(2)}
                          </span>
                        </td>

                        {/* Net Payout */}
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-black text-forest-500 dark:text-[#34966F]">
                              GHS {netGHSStr}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(netGHSStr, `net-${w.id}`)}
                              title="Copy exact net amount for MoMo transfer"
                              className="rounded bg-forest-500/10 p-1 text-forest-500 hover:bg-forest-500 dark:bg-forest-500/20 dark:text-[#34966F] dark:hover:bg-forest-500/30"
                            >
                              {copiedKey === `net-${w.id}` ? (
                                <Check className="h-3 w-3 text-forest-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                          <p className="text-[10px] text-[#5C5A54]">Exact transfer amount</p>
                        </td>

                        {/* MoMo Recipient */}
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                                NETWORK_BADGES[w.network] || "bg-[#EDEAE2] text-[#141413]"
                              }`}
                            >
                              {w.network}
                            </span>
                            <span className="font-mono font-bold text-[#141413] dark:text-white">
                              {w.momoNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(w.momoNumber, `momo-${w.id}`)}
                              title="Copy MoMo number"
                              className="text-[#5C5A54] hover:text-[#5C5A54] dark:hover:text-[#F2EFE9]"
                            >
                              {copiedKey === `momo-${w.id}` ? (
                                <Check className="h-3 w-3 text-forest-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                          <p className="mt-0.5 font-medium text-[#141413] dark:text-[#D4CFC5]">
                            {w.accountName}
                          </p>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3 align-top">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              isApproved
                                ? "bg-forest-500/10 text-forest-500 dark:bg-forest-500/15 dark:text-[#34966F]"
                                : isRejected
                                ? "bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#B3261E]/20 dark:text-[#E05A4F]"
                                : "bg-[#B8860B]/10 text-[#7A5900] dark:bg-[#B8860B]/15 dark:text-[#E5B842]"
                            }`}
                          >
                            {isPending && <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] animate-ping" />}
                            {w.status}
                          </span>

                          {w.adminNote && (
                            <p className="mt-1 max-w-xs text-[11px] text-[#5C5A54] dark:text-[#9A968C] italic">
                              {w.adminNote}
                            </p>
                          )}
                          {w.processedBy && (
                            <p className="mt-0.5 text-[10px] text-[#5C5A54]">
                              by {w.processedBy}
                              {w.processedAt && ` · ${new Date(w.processedAt).toLocaleDateString("en-GB")}`}
                            </p>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 align-top text-right">
                          {isPending ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                 setSelectedWithdrawal(w);
                                 setActionType("APPROVE");
                                 setActionNote("");
                                }}
                                className="rounded-lg bg-forest-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-forest-500 transition-colors"
                              >
                                Approve &amp; Pay
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedWithdrawal(w);
                                  setActionType("REJECT");
                                  setActionNote("");
                                }}
                                className="rounded-lg bg-[#B3261E] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#B3261E] transition-colors"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#5C5A54]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDBD2] p-4 dark:border-[#2E2D28] text-xs">
                <span className="text-[#5C5A54] dark:text-[#9A968C]">
                  Page {page} of {totalPages} ({totalCount} total)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-[#DFDBD2] bg-white px-3 py-1.5 font-semibold text-[#141413] shadow-sm hover:bg-[#F6F4EF] disabled:opacity-50 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#D4CFC5] dark:hover:bg-[#22221E]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages || loading}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg border border-[#DFDBD2] bg-white px-3 py-1.5 font-semibold text-[#141413] shadow-sm hover:bg-[#F6F4EF] disabled:opacity-50 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#D4CFC5] dark:hover:bg-[#22221E]"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirmation & Note Modal */}
      {selectedWithdrawal && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] bg-white p-6 shadow-xs dark:border-[#2E2D28] dark:bg-[#181815]">
            <h3 className="text-base font-bold text-[#141413] dark:text-white">
              {actionType === "APPROVE" ? "Confirm Payout Approval" : "Reject Withdrawal Request"}
            </h3>
            <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Reference: <span className="font-mono font-bold text-[#141413] dark:text-[#F2EFE9]">{selectedWithdrawal.reference}</span>
            </p>

            {actionType === "APPROVE" ? (
              <div className="mt-4 space-y-3 rounded-lg border border-forest-500/30 bg-forest-500/50 p-3.5 text-xs dark:border-forest-500/20 dark:bg-forest-500/5">
                <div className="flex justify-between">
                  <span className="text-[#5C5A54]">Reseller:</span>
                  <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">{selectedWithdrawal.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5A54]">Destination:</span>
                  <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    {selectedWithdrawal.network} · {selectedWithdrawal.momoNumber} ({selectedWithdrawal.accountName})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5A54]">Gross Debited from Wallet:</span>
                  <span className="font-medium text-[#141413] dark:text-[#F2EFE9]">GHS {selectedWithdrawal.amountGHS.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5A54]">Platform Fee Retained:</span>
                  <span className="font-semibold text-[#B3261E]">- GHS {selectedWithdrawal.feeGHS.toFixed(2)}</span>
                </div>
                <div className="border-t border-forest-500/30 pt-2 dark:border-forest-500/20 flex justify-between text-sm font-black text-forest-500 dark:text-[#34966F]">
                  <span>Transfer to Reseller MoMo:</span>
                  <span>GHS {selectedWithdrawal.netAmountGHS.toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-[#B3261E]/30 bg-[#B3261E]/10 p-3.5 text-xs text-[#B3261E] dark:border-[#E05A4F]/30 dark:bg-[#B3261E]/20 dark:text-[#E05A4F]">
                Rejecting will keep the funds in the reseller's wallet balance. You can provide a reason below.
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#141413] dark:text-[#D4CFC5]">
                  {actionType === "APPROVE" ? "Admin Note / Payment Reference (Optional)" : "Reason for Rejection"}
                </label>
                <input
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder={
                    actionType === "APPROVE"
                      ? "e.g. Paid via MTN MoMo terminal, Trans ID: 12345"
                      : "e.g. Invalid account name or wrong MoMo number"
                  }
                  required={actionType === "REJECT"}
                  className="mt-1 h-10 w-full rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-brand-500 focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setSelectedWithdrawal(null);
                    setActionType(null);
                  }}
                  className="rounded-lg border border-[#DFDBD2] px-4 py-2 text-xs font-semibold text-[#5C5A54] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:text-[#D4CFC5] dark:hover:bg-[#22221E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`rounded-lg px-5 py-2 text-xs font-semibold text-white shadow transition-colors ${
                    actionType === "APPROVE"
                      ? "bg-forest-500 hover:bg-forest-500"
                      : "bg-[#B3261E] hover:bg-[#B3261E]"
                  }`}
                >
                  {submitting ? "Processing…" : actionType === "APPROVE" ? "Confirm & Mark Paid" : "Confirm Reject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
