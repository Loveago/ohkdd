"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Wallet,
  CreditCard,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { useToast } from "@/components/toast";
import { formatGHS } from "@/lib/types";

interface AfaRegistrationItem {
  id: string;
  fullName: string;
  phone: string;
  ghanaCard: string;
  location: string;
  feePesewas: number;
  status: string;
  adminNote: string | null;
  createdAt: string;
}

export default function DashboardAfaPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [feeGHS, setFeeGHS] = useState<number>(11);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [registrations, setRegistrations] = useState<AfaRegistrationItem[]>([]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [ghanaCard, setGhanaCard] = useState("");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await fetch("/api/afa", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setEnabled(Boolean(data.enabled));
        setFeeGHS(typeof data.feeGHS === "number" ? data.feeGHS : 11);
        setWalletBalance(typeof data.walletBalance === "number" ? data.walletBalance : 0);
        setRegistrations(Array.isArray(data.registrations) ? data.registrations : []);
      }
    } catch {
      toast("Failed to load AFA registration details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!enabled) {
      setErrorMsg("AFA Registration is currently disabled by administrator.");
      return;
    }

    if (walletBalance < feeGHS) {
      setErrorMsg(
        `Insufficient wallet balance. Requires ${formatGHS(feeGHS)}, available ${formatGHS(walletBalance)}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/afa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim().replace(/\D/g, "").slice(0, 10),
          ghanaCard: ghanaCard.trim().toUpperCase(),
          location: location.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit AFA registration.");
        return;
      }

      toast("AFA registration submitted!", "success");
      setSuccessMsg(`Registration submitted for ${fullName.trim()} (${phone.trim()}).`);
      setFullName("");
      setPhone("");
      setGhanaCard("");
      setLocation("");
      loadData();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const insufficientBalance = walletBalance < feeGHS;

  return (
    <div className="space-y-6">
      <div className="max-w-xl mx-auto rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white overflow-hidden dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
        {/* Header */}
        <div className="border-b border-[#DFDBD2] bg-[#F6F4EF] px-5 py-4 dark:border-[#2E2D28] dark:bg-[#22221E]">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
            <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
            <span>MTN AFA / Registration Desk</span>
          </div>
          <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            AFA Registration
          </h1>
          <p className="mt-0.5 text-xs text-[#5C5A54] dark:text-[#9A968C]">
            Submit customer details and settle the registration fee from your wallet.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 strokeWidth={1.75} className="h-6 w-6 animate-spin text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : (
          <div className="p-5 space-y-4">
            {/* Wallet Balance & Registration Fee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#22221E]">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  <Wallet strokeWidth={1.75} className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA886]" />
                  <span>Wallet Balance</span>
                </div>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {formatGHS(walletBalance)}
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#22221E]">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  <CreditCard strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                  <span>Registration Fee</span>
                </div>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {formatGHS(feeGHS)}
                </p>
              </div>
            </div>

            {!enabled && (
              <div className="flex items-center gap-2.5 rounded-md border border-[#B8860B]/40 bg-[#B8860B]/10 px-3.5 py-2.5 text-xs text-[#966D07] dark:text-[#E0A921]">
                <Clock strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                <span>AFA Registration is currently disabled by administrator.</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-center gap-2.5 rounded-md border border-[#1F5C45]/40 bg-[#1F5C45]/10 px-3.5 py-2.5 text-xs text-[#1F5C45] dark:text-[#4FA886]">
                <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center gap-2.5 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 px-3.5 py-2.5 text-xs text-[#A93A1E] dark:text-[#E2603C]">
                <AlertCircle strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter customer full name"
                  className="w-full h-11 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-sm text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Phone
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0241234567"
                  className="w-full h-11 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-sm tabular-nums text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Ghana Card (GHA-#########-&#35;)
                </label>
                <input
                  type="text"
                  required
                  value={ghanaCard}
                  onChange={(e) => setGhanaCard(e.target.value.toUpperCase())}
                  placeholder="GHA-123456789-0"
                  className="w-full h-11 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-sm tabular-nums text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City / Town / Region"
                  className="w-full h-11 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-sm text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="pt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
                {insufficientBalance ? (
                  <Link
                    href="/dashboard/billing"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#B8860B] hover:bg-[#966D07] font-mono text-xs font-semibold uppercase tracking-wider text-white transition"
                  >
                    <CreditCard strokeWidth={1.75} className="h-4 w-4" />
                    <span className="tabular-nums">Top Up Wallet (Requires {formatGHS(feeGHS)})</span>
                  </Link>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting || !enabled}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 strokeWidth={1.75} className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span className="tabular-nums">Pay {formatGHS(feeGHS)} &amp; Register</span>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Submitted History */}
      {registrations.length > 0 && (
        <div className="max-w-4xl mx-auto rounded-lg border border-[#DFDBD2] bg-white overflow-hidden dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="px-5 py-3.5 border-b border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              Your AFA Registrations
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              {registrations.length} records
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <tr>
                  <th className="px-4 py-2.5">Full Name</th>
                  <th className="px-4 py-2.5">Phone</th>
                  <th className="px-4 py-2.5">Ghana Card</th>
                  <th className="px-4 py-2.5">Location</th>
                  <th className="px-4 py-2.5">Fee</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                {registrations.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F6F4EF]/60 dark:hover:bg-[#22221E]/50">
                    <td className="px-4 py-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      {r.fullName}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {r.phone}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {r.ghanaCard}
                    </td>
                    <td className="px-4 py-3 text-[#5C5A54] dark:text-[#9A968C]">{r.location}</td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {formatGHS(r.feePesewas / 100)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                          r.status === "COMPLETED"
                            ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                            : ["FAILED", "CANCELLED", "REFUNDED", "REJECTED"].includes(r.status)
                            ? "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]"
                            : "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
