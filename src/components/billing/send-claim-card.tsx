"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import { formatGHS } from "@/lib/types";
import { Copy, Check, Smartphone, CheckCircle2, AlertCircle, ArrowRight, Hash } from "lucide-react";

interface SendClaimSettings {
  enabled: boolean;
  network: string;
  momoNumber: string;
  accountName: string;
  instructions: string | null;
  minimumAmount: number;
  maximumAmount: number;
}

interface ClaimResult {
  amount: number;
  network: string;
  transactionReference: string;
  newBalance: number;
  creditedAt: string;
}

export function SendClaimCard({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [settings, setSettings] = React.useState<SendClaimSettings | null>(null);
  const [loadingSettings, setLoadingSettings] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  // Form state: only Transaction ID is needed
  const [reference, setReference] = React.useState("");
  const [claiming, setClaiming] = React.useState(false);
  const [claimStatusText, setClaimStatusText] = React.useState<string | null>(null);
  const [claimResult, setClaimResult] = React.useState<ClaimResult | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/wallet/send-claim/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings(d.settings);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSettings(false));
  }, []);

  const copyNumber = () => {
    if (!settings?.momoNumber) return;
    navigator.clipboard.writeText(settings.momoNumber);
    setCopied(true);
    toast("MoMo number copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setClaimResult(null);

    const cleanRef = reference.trim();
    if (!cleanRef) {
      setErrorMessage("Please enter the Transaction ID from your MoMo SMS");
      return;
    }

    setClaiming(true);
    setClaimStatusText("Verifying Transaction ID... Crediting wallet...");

    try {
      const res = await fetch("/api/wallet/send-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionReference: cleanRef,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setErrorMessage(
          json.error ??
            "We couldn't find a matching Mobile Money transaction with this Transaction ID. Please verify the ID from your confirmation SMS."
        );
        return;
      }

      setClaimResult(json.claim);
      toast("Payment verified and credited to wallet!", "success");
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("balance-update", { detail: { balance: json.claim?.newBalance } })
        );
      }
      onSuccess();
    } catch {
      setErrorMessage("An unexpected error occurred while claiming. Please try again.");
    } finally {
      setClaiming(false);
      setClaimStatusText(null);
    }
  };

  if (loadingSettings) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
      </div>
    );
  }

  if (settings && !settings.enabled) {
    return (
      <div className="rounded-lg border border-[#B8860B]/40 bg-[#B8860B]/10 p-6 text-center">
        <AlertCircle strokeWidth={1.75} className="mx-auto h-7 w-7 text-[#966D07] dark:text-[#E0A921]" />
        <h3 className="mt-2 text-base font-semibold text-[#141413] dark:text-[#F2EFE9]">
          Send &amp; Claim is currently unavailable
        </h3>
        <p className="mt-1 text-sm text-[#5C5A54] dark:text-[#9A968C]">
          Mobile Money Send &amp; Claim is temporarily disabled by the administrator. Please use Paystack or contact support.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Instructions and Admin MoMo Details Card */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-start gap-3.5 pb-4 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]">
            <Smartphone strokeWidth={1.75} className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="inline-flex items-center rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
              Direct MoMo Clearing
            </span>
            <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Manual Send &amp; Instant Claim
            </h3>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed mt-0.5">
              {settings?.instructions ||
                "Transfer funds directly to the designated Mobile Money wallet below, then submit your SMS Transaction ID for automated clearing."}
            </p>
          </div>
        </div>

        {/* Display MoMo Account details */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#22221E]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Network
            </span>
            <p className="mt-1 text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">
              {settings?.network ?? "MTN"} Mobile Money
            </p>
          </div>

          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#22221E]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Account Name
            </span>
            <p className="mt-1 text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">
              {settings?.accountName ?? "okdata"}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/5 p-3.5 dark:border-[#E2603C]/40 dark:bg-[#E2603C]/10">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C]">
                MoMo Number
              </span>
              <p className="font-mono text-base font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9] mt-0.5">
                {settings?.momoNumber ?? "024XXXXXXX"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={copyNumber}
              className="border-[#DFDBD2] bg-white hover:bg-[#EDEAE2] text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] font-mono text-xs"
            >
              {copied ? (
                <Check strokeWidth={1.75} className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA886]" />
              ) : (
                <Copy strokeWidth={1.75} className="h-3.5 w-3.5" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>

        {settings && (
          <p className="mt-3 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
            MIN {formatGHS(settings.minimumAmount)} · MAX {formatGHS(settings.maximumAmount)}
          </p>
        )}
      </div>

      {/* Verified Success Result Card */}
      {claimResult && (
        <div className="rounded-lg border border-[#1F5C45]/40 border-t-2 border-t-[#1F5C45] bg-white p-5 sm:p-6 dark:bg-[#181815]">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#1F5C45] text-white">
              <CheckCircle2 strokeWidth={1.75} className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                Payment Verified &amp; Wallet Credited
              </h4>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                {formatGHS(claimResult.amount)} has been added to your okdata available balance.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-4 text-xs sm:grid-cols-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Amount Credited
              </span>
              <p className="font-mono text-sm font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886] mt-0.5">
                {formatGHS(claimResult.amount)}
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Network
              </span>
              <p className="text-sm font-semibold text-[#141413] dark:text-[#F2EFE9] mt-0.5">
                {claimResult.network}
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Transaction ID
              </span>
              <p className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9] mt-0.5">
                {claimResult.transactionReference}
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                New Balance
              </span>
              <p className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9] mt-0.5">
                {formatGHS(claimResult.newBalance)}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-5 font-mono text-xs uppercase tracking-wider"
            onClick={() => {
              setClaimResult(null);
              setReference("");
            }}
          >
            Claim Another Payment <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      )}

      {/* Claim Form: ONLY Transaction ID */}
      {!claimResult && (
        <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center gap-2 pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
            <Hash strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              02 / Claim with Transaction ID
            </h4>
          </div>
          <p className="mt-3 text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
            From your Mobile Money SMS receipt, copy the <strong>Transaction ID</strong> (e.g.{" "}
            <code className="rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-1.5 py-0.5 font-mono text-[11px] dark:border-[#2E2D28] dark:bg-[#22221E]">
              87441563372
            </code>
            ) and paste it below for instant reconciliation.
          </p>

          {errorMessage && (
            <div className="mt-4 flex items-start gap-2.5 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 p-3.5 text-xs font-medium text-[#A93A1E] dark:text-[#E2603C]">
              <AlertCircle strokeWidth={1.75} className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleClaim} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="txRef" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Transaction ID *
              </Label>
              <Input
                id="txRef"
                placeholder="e.g. 87441563372"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="font-mono text-base tabular-nums tracking-wider uppercase h-11 rounded-md border-[#DFDBD2] bg-[#F6F4EF] focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:focus:border-[#E2603C]"
                required
                autoFocus
              />
              <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                Paste the transaction reference ID received in your MoMo confirmation SMS.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full sm:w-auto px-8 h-11 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white transition"
              disabled={claiming || !reference.trim()}
            >
              {claiming ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" /> {claimStatusText || "Reconciling payment..."}
                </>
              ) : (
                "Claim Payment Now"
              )}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
