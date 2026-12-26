"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowDownToLine, Loader2 } from "lucide-react";

export interface PendingWithdrawalInfo {
  amountGHS: number;
  feeGHS: number;
  netAmountGHS: number;
  network: string;
  momoNumber: string;
  accountName: string;
  reference: string;
  requestedAt: string;
}

export function WithdrawalForm({
  available,
  pending,
  pendingDetails,
  disabled,
}: {
  available: number; // pesewas
  pending: boolean;
  pendingDetails?: PendingWithdrawalInfo | null;
  disabled: boolean;
}) {
  const router = useRouter();
  const [amount, setAmount] = React.useState("");
  const [network, setNetwork] = React.useState("MTN");
  const [momoNumber, setMomoNumber] = React.useState("");
  const [accountName, setAccountName] = React.useState("");
  const [msg, setMsg] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseFloat(amount || "0"), network, momoNumber, accountName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Withdrawal request failed");
      setMsg({ kind: "ok", text: "Withdrawal requested successfully — queued for administrative MoMo settlement." });
      setAmount("");
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Withdrawal request failed" });
    } finally {
      setBusy(false);
    }
  }

  const isFormLocked = pending || disabled;
  const parsedAmount = parseFloat(amount || "0");
  const showReceipt = !isNaN(parsedAmount) && parsedAmount >= 1;
  const fee = 1.0;
  const netPreview = Math.max(0, parsedAmount - fee);
  void available;

  const inputCls =
    "h-10 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 font-mono text-xs tabular-nums font-medium text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none disabled:opacity-40 transition-colors";
  const labelCls =
    "mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]";

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] p-2 text-[#C84B2A] dark:text-[#E2603C]">
            <ArrowDownToLine className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">
              Request MoMo Payout
            </h2>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Withdraw cleared reseller margins directly to your registered Mobile Money wallet.
            </p>
          </div>
        </div>
        {pending && (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8F6706] dark:text-[#D4A22A]">
            <Lock className="h-3 w-3" strokeWidth={1.75} /> Payout Pending
          </span>
        )}
      </div>

      {msg && (
        <div
          className={`rounded-md border px-4 py-3 text-xs font-medium ${
            msg.kind === "ok"
              ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
              : "border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
          }`}
        >
          {msg.text}
        </div>
      )}

      {pending && (
        <div className="rounded-md border border-dashed border-[#B8860B]/45 dark:border-[#D4A22A]/45 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#B8860B]/35 bg-[#FFFFFF] dark:bg-[#181815] text-[#8F6706] dark:text-[#D4A22A]">
              <Lock className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div className="space-y-1">
              <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#8F6706] dark:text-[#D4A22A]">
                Payout Pipeline Locked — Active Request
              </h3>
              <p className="text-xs text-[#141413] dark:text-[#F2EFE9] leading-relaxed">
                You currently have an active withdrawal awaiting administrative review and carrier disbursement
                {pendingDetails ? (
                  <>
                    : <strong className="font-mono tabular-nums">GHS {pendingDetails.amountGHS.toFixed(2)}</strong>{" "}
                    (Net:{" "}
                    <strong className="text-[#1F5C45] dark:text-[#4FA685] font-mono tabular-nums">
                      GHS {pendingDetails.netAmountGHS.toFixed(2)}
                    </strong>
                    ) to{" "}
                    <span className="font-mono">
                      {pendingDetails.network} {pendingDetails.momoNumber}
                    </span>{" "}
                    (<span className="font-mono text-[#C84B2A] dark:text-[#E2603C]">{pendingDetails.reference}</span>).
                  </>
                ) : (
                  "."
                )}
              </p>
              <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-mono">
                Subsequent requests remain locked until the current settlement clears.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={labelCls}>Amount (GHS)</label>
          <input
            type="number"
            step="0.01"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="50.00"
            disabled={isFormLocked}
            required
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Carrier Network</label>
          <select
            value={network}
            onChange={(e) => setNetwork(e.target.value)}
            disabled={isFormLocked}
            className="h-10 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 font-mono text-xs font-medium text-[#141413] dark:text-[#F2EFE9] focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none disabled:opacity-40 [&>option]:bg-[#FFFFFF] dark:[&>option]:bg-[#181815]"
          >
            <option value="MTN">MTN MoMo</option>
            <option value="TELECEL">Telecel Cash</option>
            <option value="AIRTELTIGO">AirtelTigo Money</option>
          </select>
        </div>

        <div>
          <label className={labelCls}>MoMo Phone Number</label>
          <input
            type="tel"
            inputMode="tel"
            value={momoNumber}
            onChange={(e) => setMomoNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="0241234567"
            maxLength={10}
            disabled={isFormLocked}
            required
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Account Name</label>
          <input
            type="text"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="Official MoMo Name"
            disabled={isFormLocked}
            required
            className="h-10 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 text-xs font-medium text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none disabled:opacity-40 transition-colors"
          />
        </div>
      </div>

      {showReceipt && !pending && (
        <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-3 font-mono text-xs tabular-nums flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-[#5C5A54] dark:text-[#9A968C]">
            <span>
              Gross: <strong className="text-[#141413] dark:text-[#F2EFE9]">GHS {parsedAmount.toFixed(2)}</strong>
            </span>
            <span>
              Fee: <strong className="text-[#141413] dark:text-[#F2EFE9]">−GHS {fee.toFixed(2)}</strong>
            </span>
          </div>
          <span>
            Net Disbursed:{" "}
            <strong className="text-[#1F5C45] dark:text-[#4FA685]">GHS {netPreview.toFixed(2)}</strong>
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-4">
        <p className="text-[11px] font-mono text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
          Flat processing fee: GHS 1.00 per disbursement. Direct transfer to MoMo.
        </p>

        <button
          type="submit"
          disabled={isFormLocked || busy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-5 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
          <span>Submit Payout Order</span>
        </button>
      </div>
    </form>
  );
}
