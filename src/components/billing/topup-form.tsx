"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import { CreditCard } from "lucide-react";

export function TopupForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [amount, setAmount] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast("Enter a valid amount", "error");

    setSubmitting(true);
    try {
      const res = await fetch("/api/billing/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amt }),
      });
      const json = await res.json();
      if (!res.ok) return toast(json.error ?? "Failed to start Paystack payment", "error");
      toast("Redirecting to secure Paystack checkout…", "success");
      window.location.href = json.authorizationUrl;
      return;
    } finally {
      setSubmitting(false);
    }
  };

  const numAmount = Number(amount) || 0;
  const fee = numAmount > 0 ? Math.round(numAmount * 0.02 * 100) / 100 : 0;
  const total = numAmount > 0 ? Math.round((numAmount + fee) * 100) / 100 : 0;

  const quickPresets = [20, 50, 100, 200, 500];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="rounded-md border border-[#DFDBD2] border-l-2 border-l-[#C84B2A] bg-[#F6F4EF] p-3.5 text-left dark:border-[#2E2D28] dark:border-l-[#E2603C] dark:bg-[#22221E]">
        <div className="flex items-center gap-2">
          <CreditCard strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#141413] dark:text-[#F2EFE9]">
            Paystack Instant Checkout
          </p>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
          Deposit via MTN MoMo, Telecel Cash, AT Money, or debit/credit card with automatic wallet settlement (2% gateway fee).
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="amount"
            className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]"
          >
            Amount to Deposit (GHS)
          </Label>
          <span className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
            MIN ₵1.00
          </span>
        </div>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-[#5C5A54] dark:text-[#9A968C]">
            ₵
          </span>
          <Input
            id="amount"
            type="number"
            min="1"
            step="0.01"
            placeholder="50.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="pl-8 font-mono font-bold tabular-nums text-base h-11 rounded-md border-[#DFDBD2] bg-[#F6F4EF] focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:focus:border-[#E2603C]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {quickPresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(String(preset))}
              className={`rounded-md border px-3 py-1 font-mono text-xs font-semibold tabular-nums transition cursor-pointer ${
                Number(amount) === preset
                  ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-[#10100E]"
                  : "border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] hover:border-[#141413]/40 dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]"
              }`}
            >
              ₵{preset}
            </button>
          ))}
        </div>
      </div>

      {numAmount > 0 && (
        <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF]/70 p-3.5 font-mono text-xs space-y-2 dark:border-[#2E2D28] dark:bg-[#22221E]/60">
          <div className="flex justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span>Credited to Wallet</span>
            <span className="font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              GHS {numAmount.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span>Paystack Fee (2%)</span>
            <span className="tabular-nums text-[#966D07] dark:text-[#E0A921]">
              +GHS {fee.toFixed(2)}
            </span>
          </div>
          <div className="border-t border-dashed border-[#DFDBD2] pt-2 flex justify-between font-bold text-[#141413] dark:text-[#F2EFE9] dark:border-[#2E2D28]">
            <span>Total Payable</span>
            <span className="tabular-nums text-sm text-[#C84B2A] dark:text-[#E2603C]">
              GHS {total.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      <Button
        type="submit"
        className="w-full h-11 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white transition cursor-pointer"
        disabled={submitting || numAmount <= 0}
      >
        {submitting && <Spinner className="mr-2 h-4 w-4" />}
        {numAmount > 0 ? `Pay GHS ${total.toFixed(2)} with Paystack` : "Pay with Paystack"}
      </Button>
      <p className="text-center font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
        256-bit SSL · Instant automated wallet crediting
      </p>
    </form>
  );
}
