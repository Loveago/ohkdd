"use client";

import * as React from "react";
import { Spinner } from "@/components/shared";
import { SendClaimCard } from "@/components/billing/send-claim-card";
import { ClaimHistory } from "@/components/billing/claim-history";
import { useToast } from "@/components/toast";
import { formatGHS, formatDateTime } from "@/lib/types";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Smartphone,
  History,
  CreditCard,
  Zap,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  Lock,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Tx {
  id: string;
  type: string;
  amount: number;
  status: string;
  reference: string | null;
  note: string | null;
  createdAt: string;
}

function txBadge(status: string) {
  const styles: Record<string, string> = {
    PENDING:
      "bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921] border-[#B8860B]/30",
    APPROVED:
      "bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886] border-[#1F5C45]/30",
    REJECTED:
      "bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C] border-[#C84B2A]/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        styles[status] ??
          "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]"
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

type Tab = "paystack" | "send-claim" | "claim-history";

export default function BillingPage() {
  const { toast } = useToast();
  const [tab, setTab] = React.useState<Tab>("paystack");
  const [data, setData] = React.useState<Tx[]>([]);
  const [balance, setBalance] = React.useState(0);
  const [summary, setSummary] = React.useState({ topups: 0, spend: 0 });
  const [sendClaimEnabled, setSendClaimEnabled] = React.useState(true);
  const [loading, setLoading] = React.useState(true);

  // Instant Paystack reload state
  const [amount, setAmount] = React.useState("50");
  const [submittingTopup, setSubmittingTopup] = React.useState(false);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/billing?pageSize=25");
    const json = await res.json();
    setData(json.data ?? []);
    setBalance(json.balance ?? 0);
    setSummary(json.summary ?? { topups: 0, spend: 0 });
    if (json.sendClaimEnabled !== undefined) {
      setSendClaimEnabled(json.sendClaimEnabled);
      if (!json.sendClaimEnabled && (tab === "send-claim" || tab === "claim-history")) {
        setTab("paystack");
      }
    }
    setLoading(false);
  }, [tab]);

  React.useEffect(() => {
    load();
  }, [load]);

  // URL tab query param synchronization
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam === "send-claim" && sendClaimEnabled) setTab("send-claim");
    else if ((tabParam === "history" || tabParam === "claims") && sendClaimEnabled) {
      setTab("claim-history");
    }
  }, [sendClaimEnabled]);

  const [verifyingId, setVerifyingId] = React.useState<string | null>(null);

  const verifyPaystackTx = async (reference: string, id: string) => {
    setVerifyingId(id);
    try {
      const res = await fetch("/api/billing/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, transactionId: id }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Verification check failed", "error");
        return;
      }
      if (json.settled) {
        toast("Top-up confirmed! Your wallet balance has been credited.", "success");
        load();
      } else {
        toast(json.reason ?? `Status on Paystack: ${json.status}`, "info");
      }
    } catch {
      toast("Failed to check status", "error");
    } finally {
      setVerifyingId(null);
    }
  };

  // Paystack redirect-back result
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paystack = params.get("paystack");
    if (!paystack) return;
    if (paystack === "success") {
      toast("Paystack payment successful — your wallet has been credited", "success");
      load();
    } else if (paystack === "pending") {
      toast("Paystack payment is processing. Your balance will update automatically.", "info");
      load();
    } else {
      toast(
        "Paystack payment was not completed. If you were debited, click Verify on the transaction.",
        "error"
      );
      load();
    }
    window.history.replaceState(null, "", window.location.pathname);
  }, [toast, load]);

  const handleTopupSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast("Enter a valid deposit amount", "error");

    setSubmittingTopup(true);
    try {
      const res = await fetch("/api/billing/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amt }),
      });
      const json = await res.json();
      if (!res.ok) return toast(json.error ?? "Failed to initialize Paystack MoMo", "error");
      toast("Redirecting to Paystack MoMo checkout…", "success");
      window.location.href = json.authorizationUrl;
    } finally {
      setSubmittingTopup(false);
    }
  };

  const numAmount = Number(amount) || 0;
  const fee = numAmount > 0 ? Math.round(numAmount * 0.02 * 100) / 100 : 0;
  const totalDue = numAmount > 0 ? Math.round((numAmount + fee) * 100) / 100 : 0;
  const projectedBalance = balance + numAmount;
  const pendingCount = data.filter((tx) => tx.status === "PENDING").length;

  return (
    <div className="space-y-6 pb-8">
      {/* ── COMPACT WORKBENCH TITLE ROW ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#4FA886]" />
            <span>okdata. / Treasury Workbench</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Wallet &amp; Billing
          </h1>
        </div>

        <button
          type="button"
          onClick={() => load()}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-md border border-[#DFDBD2] bg-white px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] transition cursor-pointer"
        >
          <RefreshCw strokeWidth={1.75} className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Sync Ledger
        </button>
      </div>

      {/* ── COMPACT 3-CELL HAIRLINE BALANCE STRIP ───────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 rounded-lg border border-[#DFDBD2] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#DFDBD2] dark:border-[#2E2D28] dark:bg-[#181815] dark:divide-[#2E2D28]">
        <div className="px-5 py-4 border-t-2 sm:border-t-0 sm:border-l-2 border-t-[#C84B2A] sm:border-l-[#C84B2A] dark:border-t-[#E2603C] dark:sm:border-l-[#E2603C]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
              Available Balance
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
              OKD-01
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            {formatGHS(balance)}
          </p>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
              Pending Clearing
            </span>
            <Clock strokeWidth={1.75} className="h-3.5 w-3.5 text-[#966D07] dark:text-[#E0A921]" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <p className="font-mono text-2xl font-bold tabular-nums tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              {pendingCount}
            </p>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              {pendingCount === 1 ? "entry awaiting verify" : "entries awaiting verify"}
            </span>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
              Total Credited / Spend
            </span>
            <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA886]" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-3 font-mono tabular-nums">
            <span className="text-lg sm:text-xl font-bold text-[#1F5C45] dark:text-[#4FA886]">
              +{formatGHS(summary.topups)}
            </span>
            <span className="text-xs text-[#5C5A54] dark:text-[#9A968C]">/</span>
            <span className="text-sm font-semibold text-[#C84B2A] dark:text-[#E2603C]">
              −{formatGHS(summary.spend)}
            </span>
          </div>
        </div>
      </div>

      {/* ── MAIN 2-COLUMN TREASURY WORKBENCH ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* LEFT: TABBED FUNDING DESK */}
        <div className="space-y-5 min-w-0">
          {/* Underline Tab Bar */}
          <div className="flex items-center gap-6 border-b border-[#DFDBD2] dark:border-[#2E2D28] overflow-x-auto">
            <button
              type="button"
              onClick={() => setTab("paystack")}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 pb-3 pt-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition cursor-pointer",
                tab === "paystack"
                  ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                  : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              )}
            >
              <CreditCard strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Instant Paystack</span>
            </button>

            {sendClaimEnabled && (
              <>
                <button
                  type="button"
                  onClick={() => setTab("send-claim")}
                  className={cn(
                    "inline-flex items-center gap-2 border-b-2 pb-3 pt-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition cursor-pointer",
                    tab === "send-claim"
                      ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                      : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                  )}
                >
                  <Smartphone strokeWidth={1.75} className="h-3.5 w-3.5" />
                  <span>MoMo Send &amp; Claim</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("claim-history")}
                  className={cn(
                    "inline-flex items-center gap-2 border-b-2 pb-3 pt-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition cursor-pointer",
                    tab === "claim-history"
                      ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                      : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                  )}
                >
                  <History strokeWidth={1.75} className="h-3.5 w-3.5" />
                  <span>Claim History</span>
                </button>
              </>
            )}
          </div>

          {/* Active Funding Panel */}
          {tab === "paystack" ? (
            <form
              onSubmit={handleTopupSubmit}
              className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815] space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
                <div>
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
                    01 / Deposit Amount
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                    Fund via MTN MoMo, Telecel Cash, AT Money, or Visa/Mastercard.
                  </p>
                </div>
                <span className="rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
                  Auto-Credit
                </span>
              </div>

              {/* Preset Grid */}
              <div className="space-y-2">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  Quick Denominations (GHS)
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[20, 50, 100, 200, 500, 1000].map((preset) => {
                    const active = amount === String(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(String(preset))}
                        className={cn(
                          "rounded-md border py-2.5 font-mono text-xs font-semibold tabular-nums transition cursor-pointer",
                          active
                            ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-[#10100E]"
                            : "border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] hover:border-[#141413]/40 dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:hover:border-[#F2EFE9]/40"
                        )}
                      >
                        GHS {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Amount Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="billing-amount"
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]"
                  >
                    Custom Deposit (GHS)
                  </label>
                  <span className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                    MIN GHS 1.00
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#5C5A54] dark:text-[#9A968C]">
                    GHS
                  </span>
                  <input
                    id="billing-amount"
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="75.00"
                    required
                    className="w-full h-12 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] pl-14 pr-4 font-mono text-lg font-bold tabular-nums text-[#141413] placeholder:text-[#5C5A54]/60 outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C] transition"
                  />
                </div>
              </div>

              {/* Supported Channels Strip */}
              <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                <span>Accepted: MTN MoMo · Telecel Cash · AT Money · Card</span>
                <span>2% Gateway Fee</span>
              </div>

              {/* Mobile-only inline submit (desktop uses sticky slip CTA) */}
              <button
                type="submit"
                disabled={submittingTopup || numAmount <= 0}
                className="lg:hidden w-full h-11 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-2 transition disabled:opacity-40 cursor-pointer"
              >
                {submittingTopup ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    <span>Connecting…</span>
                  </>
                ) : (
                  <>
                    <Zap strokeWidth={1.75} className="h-4 w-4" />
                    <span className="tabular-nums">Pay GHS {totalDue.toFixed(2)} via Paystack</span>
                    <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : tab === "send-claim" ? (
            <SendClaimCard onSuccess={() => setTab("claim-history")} />
          ) : (
            <ClaimHistory />
          )}
        </div>

        {/* RIGHT: STICKY DEPOSIT RECEIPT SLIP */}
        <aside className="lg:sticky lg:top-20 rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
          <div className="px-5 py-3.5 border-b border-dashed border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#141413] dark:text-[#F2EFE9]">
              {tab === "paystack"
                ? "Deposit Receipt Slip"
                : tab === "send-claim"
                ? "Clearing Checklist"
                : "Archive Summary"}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              OKD-SLIP
            </span>
          </div>

          {tab === "paystack" ? (
            <div className="p-5 space-y-4">
              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5A54] dark:text-[#9A968C]">01 / Channel</span>
                  <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    Paystack MoMo / Card
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5A54] dark:text-[#9A968C]">02 / Wallet Credit</span>
                  <span className="font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {formatGHS(numAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5A54] dark:text-[#9A968C]">03 / Gateway Fee (2%)</span>
                  <span className="tabular-nums text-[#966D07] dark:text-[#E0A921]">
                    +{formatGHS(fee)}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-3.5 space-y-2 font-mono">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Total Payable
                  </span>
                  <span className="text-2xl font-bold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                    {formatGHS(totalDue)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                  <span>Projected Balance</span>
                  <span className="font-semibold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                    {formatGHS(projectedBalance)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleTopupSubmit()}
                disabled={submittingTopup || numAmount <= 0}
                className="w-full h-11 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-2 transition disabled:opacity-40 cursor-pointer"
              >
                {submittingTopup ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    <span>Connecting…</span>
                  </>
                ) : (
                  <>
                    <Zap strokeWidth={1.75} className="h-4 w-4" />
                    <span className="tabular-nums">Deposit GHS {totalDue.toFixed(2)}</span>
                    <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] space-y-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                <div className="flex items-center gap-1.5">
                  <Lock strokeWidth={1.75} className="h-3 w-3 text-[#1F5C45] dark:text-[#4FA886]" />
                  <span>256-bit TLS · Paystack Verified</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 strokeWidth={1.75} className="h-3 w-3 text-[#1F5C45] dark:text-[#4FA886]" />
                  <span>Instant automatic wallet settlement</span>
                </div>
              </div>
            </div>
          ) : tab === "send-claim" ? (
            <div className="p-5 space-y-4">
              <div className="space-y-3 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-[10px] font-bold text-[#C84B2A] dark:text-[#E2603C] pt-0.5">
                    01
                  </span>
                  <p>Send Mobile Money directly to the displayed okdata collection wallet.</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-[10px] font-bold text-[#C84B2A] dark:text-[#E2603C] pt-0.5">
                    02
                  </span>
                  <p>Copy the exact Transaction ID from your SMS confirmation receipt.</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-[10px] font-bold text-[#C84B2A] dark:text-[#E2603C] pt-0.5">
                    03
                  </span>
                  <p>Submit to reconcile automatically and credit your available balance.</p>
                </div>
              </div>
              <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] flex items-center justify-between">
                <span>Current Balance</span>
                <span className="font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {formatGHS(balance)}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
                Click any claim row on the left to open its full receipt modal with reference ID, timestamp, and processing notes.
              </p>
              <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] space-y-2">
                <button
                  type="button"
                  onClick={() => setTab("paystack")}
                  className="w-full h-10 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] text-white font-mono text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                >
                  New Instant Deposit
                </button>
                {sendClaimEnabled && (
                  <button
                    type="button"
                    onClick={() => setTab("send-claim")}
                    className="w-full h-10 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] font-mono text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                  >
                    Claim Another Transfer
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* ── RECENT SETTLEMENT LEDGER ────────────────────────────────────────── */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white overflow-hidden dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="px-5 py-3.5 border-b border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              Recent Settlement Ledger
            </h3>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
              Deposits, automated dispatch debits, and reversals.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
            {data.length} {data.length === 1 ? "record" : "records"}
          </span>
        </div>

        <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
            </div>
          ) : data.length === 0 ? (
            <div className="py-14 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <Receipt strokeWidth={1.75} className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                No transactions recorded yet
              </p>
              <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Deposits and bundle debits will populate here automatically.
              </p>
            </div>
          ) : (
            data.map((tx) => {
              const isCredit = tx.type === "CREDIT" || tx.type === "TOPUP" || tx.amount > 0;

              return (
                <div
                  key={tx.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F6F4EF]/70 dark:hover:bg-[#22221E]/60 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        "h-8 w-8 rounded-md border flex items-center justify-center shrink-0",
                        isCredit
                          ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                          : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]"
                      )}
                    >
                      {isCredit ? (
                        <ArrowDownLeft strokeWidth={1.75} className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight strokeWidth={1.75} className="h-4 w-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
                          {tx.note || (isCredit ? "Wallet Deposit" : "Bundle Fulfillment")}
                        </span>
                        {txBadge(tx.status)}
                      </div>
                      <p className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                        {tx.reference ? `REF:${tx.reference} · ` : ""}
                        {formatDateTime(tx.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-center shrink-0">
                    <span
                      className={cn(
                        "font-mono text-sm font-bold tabular-nums",
                        isCredit
                          ? "text-[#1F5C45] dark:text-[#4FA886]"
                          : "text-[#C84B2A] dark:text-[#E2603C]"
                      )}
                    >
                      {isCredit ? "+" : "−"}
                      {formatGHS(Math.abs(tx.amount))}
                    </span>

                    {tx.status === "PENDING" && tx.reference?.startsWith("PSK-") && (
                      <button
                        type="button"
                        onClick={() => verifyPaystackTx(tx.reference!, tx.id)}
                        disabled={verifyingId === tx.id}
                        className="rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:bg-[#C84B2A] hover:text-white dark:border-[#E2603C]/40 dark:bg-[#E2603C]/10 dark:text-[#E2603C] dark:hover:bg-[#E2603C] dark:hover:text-[#10100E] transition cursor-pointer"
                      >
                        {verifyingId === tx.id ? "Checking…" : "Verify"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
