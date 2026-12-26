"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Wallet,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Receipt,
  ShieldAlert,
  ArrowLeft,
  Search,
  Download,
  Copy,
  Check,
  Calendar,
} from "lucide-react";
import { formatGHS, formatDateTime } from "@/lib/types";
import { Spinner } from "@/components/shared";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  reference: string | null;
  note: string | null;
  createdAt: string;
  balanceBefore: number;
  balanceAfter: number;
}

interface Summary {
  totalCredits: number;
  totalDebits: number;
  netFlow?: number;
  transactionCount: number;
}

type FilterType = "ALL" | "CREDIT" | "DEBIT";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getCategoryMeta(
  type: string,
  amount: number,
  note?: string | null,
  reference?: string | null
) {
  const lowerNote = (note ?? "").toLowerCase();
  const isClaim = lowerNote.includes("claim") || reference?.startsWith("CLM");
  const isAffiliate = lowerNote.includes("affiliate") || lowerNote.includes("commission");

  if (type === "TOPUP") {
    return {
      tag: isClaim ? "CLAIM" : "TOP-UP",
      label: isClaim ? "MoMo Claim Credit" : "Wallet Top-up",
      tagClass: "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]",
      isCredit: true,
      isNeutral: false,
    };
  }
  if (type === "REFUND") {
    return {
      tag: "REFUND",
      label: "Order Refund",
      tagClass: "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]",
      isCredit: true,
      isNeutral: false,
    };
  }
  if (type === "DEBIT") {
    return {
      tag: "ORDER",
      label: "Bundle Dispatch Debit",
      tagClass: "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]",
      isCredit: false,
      isNeutral: false,
    };
  }
  if (type === "SIGNUP_FEE") {
    return {
      tag: "FEE",
      label: "Registration Fee",
      tagClass: "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]",
      isCredit: false,
      isNeutral: true,
    };
  }
  if (isAffiliate) {
    return {
      tag: "AFFILIATE",
      label: amount >= 0 ? "Affiliate Credit" : "Affiliate Debit",
      tagClass: "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]",
      isCredit: amount >= 0,
      isNeutral: false,
    };
  }
  if (type === "ADJUSTMENT") {
    const isOpening =
      reference === "INITIAL-BALANCE" ||
      lowerNote.includes("opening") ||
      lowerNote.includes("initial");
    return {
      tag: isOpening ? "OPENING" : "ADJUST",
      label: isOpening
        ? "Opening Balance"
        : amount >= 0
        ? "Manual Credit Adjustment"
        : "Manual Debit Adjustment",
      tagClass:
        amount >= 0
          ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
          : "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]",
      isCredit: amount >= 0,
      isNeutral: false,
    };
  }
  return {
    tag: type,
    label: type,
    tagClass: "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]",
    isCredit: amount >= 0,
    isNeutral: false,
  };
}

function StatusStamp({ status }: { status: string }) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
        <CheckCircle2 strokeWidth={1.75} className="h-3 w-3" />
        SETTLED
      </span>
    );
  }
  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#966D07] dark:text-[#E0A921]">
        <Clock strokeWidth={1.75} className="h-3 w-3" />
        PENDING
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A93A1E] dark:text-[#E2603C]">
        <XCircle strokeWidth={1.75} className="h-3 w-3" />
        DECLINED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
      <AlertCircle strokeWidth={1.75} className="h-3 w-3" />
      {status}
    </span>
  );
}

function CopyRefButton({ reference }: { reference: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(reference);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="inline-flex items-center gap-1 font-mono text-[10px] tabular-nums text-[#5C5A54] hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C] transition cursor-pointer"
      title="Copy reference"
    >
      <span className="truncate max-w-[140px]">{reference}</span>
      {copied ? (
        <Check strokeWidth={1.75} className="h-3 w-3 text-[#1F5C45] dark:text-[#4FA886] shrink-0" />
      ) : (
        <Copy strokeWidth={1.75} className="h-3 w-3 opacity-60 shrink-0" />
      )}
    </button>
  );
}

// ─── Main Page Content ────────────────────────────────────────────────────────

function TransactionsContent() {
  const searchParams = useSearchParams();
  const userIdParam = searchParams?.get("userId") || null;

  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [summary, setSummary] = React.useState<Summary>({
    totalCredits: 0,
    totalDebits: 0,
    transactionCount: 0,
  });
  const [balance, setBalance] = React.useState(0);
  const [targetUser, setTargetUser] = React.useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<FilterType>("ALL");
  const [dateFilter, setDateFilter] = React.useState("");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const pageSize = 20;

  const fetchData = React.useCallback(
    async (f: FilterType, p: number) => {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(p),
        pageSize: String(pageSize),
      });
      if (f !== "ALL") params.set("type", f);
      if (userIdParam) params.set("userId", userIdParam);
      try {
        const res = await fetch(`/api/transactions?${params}`);
        const json = await res.json();
        setTransactions(json.data ?? []);
        setSummary(
          json.summary ?? { totalCredits: 0, totalDebits: 0, transactionCount: 0 }
        );
        setBalance(json.balance ?? 0);
        setTargetUser(json.user ?? null);
        setTotalPages(json.pages ?? 1);
        setTotal(json.total ?? 0);
      } catch (err) {
        console.error("Error loading transactions:", err);
      } finally {
        setLoading(false);
      }
    },
    [userIdParam]
  );

  React.useEffect(() => {
    fetchData(filter, page);
  }, [filter, page, fetchData]);

  const handleFilter = (f: FilterType) => {
    setFilter(f);
    setPage(1);
  };

  const filteredTransactions = React.useMemo(() => {
    return transactions.filter((tx) => {
      if (dateFilter && !tx.createdAt.startsWith(dateFilter)) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        tx.reference?.toLowerCase().includes(q) ||
        tx.note?.toLowerCase().includes(q) ||
        tx.type.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, dateFilter]);

  const netChange = summary.totalCredits - summary.totalDebits;

  const exportCSV = () => {
    if (transactions.length === 0) return;
    const headers = [
      "ID",
      "Type",
      "Amount (GHS)",
      "Status",
      "Reference",
      "Note",
      "Balance Before",
      "Balance After",
      "Date",
    ];
    const rows = transactions.map((t) => [
      t.id,
      t.type,
      t.amount.toFixed(2),
      t.status,
      t.reference || "",
      `"${(t.note || "").replace(/"/g, '""')}"`,
      t.balanceBefore.toFixed(2),
      t.balanceAfter.toFixed(2),
      t.createdAt,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `okdata_ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Admin Audit Banner */}
      {targetUser && userIdParam && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#B8860B]/40 bg-[#B8860B]/10 px-4 py-3 text-[#141413] dark:text-[#F2EFE9]">
          <div className="flex items-center gap-2 text-xs font-medium">
            <ShieldAlert strokeWidth={1.75} className="h-4 w-4 shrink-0 text-[#966D07] dark:text-[#E0A921]" />
            <span>
              Admin Audit View: Inspecting journal for <strong>{targetUser.name}</strong> (
              {targetUser.email})
            </span>
          </div>
          <Link
            href={`/admin/wallets?userId=${targetUser.id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#B8860B]/40 bg-white px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#966D07] hover:bg-[#EDEAE2] dark:bg-[#181815] dark:text-[#E0A921]"
          >
            <ArrowLeft strokeWidth={1.75} className="h-3 w-3" />
            Admin Wallets
          </Link>
        </div>
      )}

      {/* Compact Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
            okdata. / Accounting Journal
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            {targetUser && userIdParam ? `${targetUser.name}'s Ledger` : "Transactions"}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#C84B2A] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] transition"
          >
            <Wallet strokeWidth={1.75} className="h-3.5 w-3.5" />
            Fund Wallet
          </Link>
        </div>
      </div>

      {/* Compact 4-Cell Hairline Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-lg border border-[#DFDBD2] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DFDBD2] dark:border-[#2E2D28] dark:bg-[#181815] dark:divide-[#2E2D28]">
        <div className="px-4 py-3.5 border-r lg:border-r-0 border-[#DFDBD2] dark:border-[#2E2D28]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
            Credits In
          </span>
          <p className="mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
            +{formatGHS(summary.totalCredits)}
          </p>
        </div>

        <div className="px-4 py-3.5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
            Debits Out
          </span>
          <p className="mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
            −{formatGHS(summary.totalDebits)}
          </p>
        </div>

        <div className="px-4 py-3.5 border-r lg:border-r-0 border-[#DFDBD2] dark:border-[#2E2D28]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
            Net Delta
          </span>
          <p
            className={`mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums ${
              netChange >= 0
                ? "text-[#141413] dark:text-[#F2EFE9]"
                : "text-[#C84B2A] dark:text-[#E2603C]"
            }`}
          >
            {netChange >= 0 ? "+" : "−"}
            {formatGHS(Math.abs(netChange))}
          </p>
        </div>

        <div className="px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
              Transactions
            </span>
            <span className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              BAL {formatGHS(balance)}
            </span>
          </div>
          <p className="mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {total.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Tight Single-Row Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 rounded-lg border border-[#DFDBD2] bg-white p-2.5 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="relative flex-1 min-w-0">
          <Search
            strokeWidth={1.75}
            className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]"
          />
          <input
            type="text"
            placeholder="Search reference, note, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] pl-9 pr-10 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-semibold uppercase text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9] cursor-pointer"
            >
              CLR
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <div className="inline-flex rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-0.5 dark:border-[#2E2D28] dark:bg-[#10100E]">
            {(["ALL", "CREDIT", "DEBIT"] as FilterType[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => handleFilter(f)}
                className={`rounded-sm px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition cursor-pointer ${
                  filter === f
                    ? "bg-[#141413] text-[#F2EFE9] dark:bg-[#F2EFE9] dark:text-[#10100E]"
                    : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative">
            <Calendar
              strokeWidth={1.75}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]"
            />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by date"
              className="h-9 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] pl-8 pr-2 font-mono text-[11px] text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
            />
          </div>

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              className="h-9 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2 font-mono text-[10px] font-semibold uppercase text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C] cursor-pointer"
            >
              × Date
            </button>
          )}

          <button
            type="button"
            onClick={() => fetchData(filter, page)}
            disabled={loading}
            title="Sync ledger"
            className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-50 transition cursor-pointer"
          >
            <RefreshCw strokeWidth={1.75} className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={exportCSV}
            disabled={transactions.length === 0}
            className="h-9 inline-flex items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-40 transition cursor-pointer"
          >
            <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* ── ACCOUNTING JOURNAL LEDGER ───────────────────────────────────────── */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white overflow-hidden dark:border-[#2E2D28] dark:bg-[#181815]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2.5">
            <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              Loading journal entries...
            </p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
              <Receipt strokeWidth={1.75} className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">
                No journal entries found
              </p>
              <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-sm">
                {searchQuery || dateFilter
                  ? "No entries match your active search or date filter."
                  : filter !== "ALL"
                  ? "No entries match the selected type filter."
                  : "Your ledger will record every deposit, order debit, and refund automatically."}
              </p>
            </div>
            {(filter !== "ALL" || searchQuery || dateFilter) && (
              <button
                type="button"
                onClick={() => {
                  handleFilter("ALL");
                  setSearchQuery("");
                  setDateFilter("");
                }}
                className="rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:bg-[#C84B2A] hover:text-white dark:border-[#E2603C]/40 dark:text-[#E2603C] dark:hover:bg-[#E2603C] dark:hover:text-[#10100E] transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Accounting Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                    <th className="px-4 py-3 whitespace-nowrap">Date / Ref</th>
                    <th className="px-4 py-3">Entry &amp; Category</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">Debit</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">Credit</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFDBD2] text-xs dark:divide-[#2E2D28]">
                  {filteredTransactions.map((tx) => {
                    const meta = getCategoryMeta(tx.type, tx.amount, tx.note, tx.reference);
                    const absAmt = Math.abs(tx.amount);
                    const isDebit = !meta.isCredit && !meta.isNeutral;
                    const isCredit = meta.isCredit && !meta.isNeutral;

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-[#F6F4EF]/60 dark:hover:bg-[#22221E]/50 transition"
                      >
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <div className="font-mono text-[11px] tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                            {formatDateTime(tx.createdAt)}
                          </div>
                          {tx.reference && (
                            <div className="mt-0.5">
                              <CopyRefButton reference={tx.reference} />
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 align-top min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span
                              className={`shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${meta.tagClass}`}
                            >
                              {meta.tag}
                            </span>
                            <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                              {meta.label}
                            </span>
                          </div>
                          {tx.note && (
                            <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C] truncate max-w-md">
                              {tx.note}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <StatusStamp status={tx.status} />
                        </td>

                        <td className="px-4 py-3 align-top text-right font-mono font-bold tabular-nums whitespace-nowrap text-[#C84B2A] dark:text-[#E2603C]">
                          {isDebit ? formatGHS(absAmt) : <span className="font-normal text-[#DFDBD2] dark:text-[#2E2D28]">—</span>}
                        </td>

                        <td className="px-4 py-3 align-top text-right font-mono font-bold tabular-nums whitespace-nowrap text-[#1F5C45] dark:text-[#4FA886]">
                          {isCredit ? formatGHS(absAmt) : <span className="font-normal text-[#DFDBD2] dark:text-[#2E2D28]">—</span>}
                        </td>

                        <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                          <div className="font-mono font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                            {tx.status === "APPROVED" && !meta.isNeutral
                              ? formatGHS(tx.balanceAfter)
                              : "—"}
                          </div>
                          {tx.status === "APPROVED" && !meta.isNeutral && (
                            <div className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                              from {formatGHS(tx.balanceBefore)}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Receipt-Row View */}
            <div className="md:hidden divide-y divide-dashed divide-[#DFDBD2] dark:divide-[#2E2D28]">
              {filteredTransactions.map((tx) => {
                const meta = getCategoryMeta(tx.type, tx.amount, tx.note, tx.reference);
                const absAmt = Math.abs(tx.amount);
                const isDebit = !meta.isCredit && !meta.isNeutral;

                return (
                  <div key={tx.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-sm border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${meta.tagClass}`}
                          >
                            {meta.tag}
                          </span>
                          <StatusStamp status={tx.status} />
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
                          {tx.note || meta.label}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                          meta.isNeutral
                            ? "text-[#5C5A54] dark:text-[#9A968C]"
                            : isDebit
                            ? "text-[#C84B2A] dark:text-[#E2603C]"
                            : "text-[#1F5C45] dark:text-[#4FA886]"
                        }`}
                      >
                        {meta.isNeutral ? "" : isDebit ? "−" : "+"}
                        {formatGHS(absAmt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      <span>{formatDateTime(tx.createdAt)}</span>
                      {tx.status === "APPROVED" && !meta.isNeutral && (
                        <span>
                          BAL{" "}
                          <strong className="text-[#141413] dark:text-[#F2EFE9]">
                            {formatGHS(tx.balanceAfter)}
                          </strong>
                        </span>
                      )}
                    </div>
                    {tx.reference && <CopyRefButton reference={tx.reference} />}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#DFDBD2] bg-white px-4 py-3 dark:border-[#2E2D28] dark:bg-[#181815]">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
            className="flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1.5 font-mono text-[11px] font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-40 transition cursor-pointer"
          >
            <ChevronLeft strokeWidth={1.75} className="h-3.5 w-3.5" />
            Prev
          </button>

          <p className="font-mono text-xs tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
            Page <span className="font-semibold text-[#C84B2A] dark:text-[#E2603C]">{page}</span> of{" "}
            <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">{totalPages}</span>
          </p>

          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || loading}
            className="flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1.5 font-mono text-[11px] font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-40 transition cursor-pointer"
          >
            Next
            <ChevronRight strokeWidth={1.75} className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex justify-center py-24">
          <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
        </div>
      }
    >
      <TransactionsContent />
    </React.Suspense>
  );
}
