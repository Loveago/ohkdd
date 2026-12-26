"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Smartphone,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  CreditCard,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Wallet,
  X,
  Check,
  Flame,
  Sparkles,
  Signal,
  Zap,
} from "lucide-react";
import { useToast } from "@/components/toast";
import { formatGHS, type NetworkProvider } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NetworkLogo } from "@/components/store/network-logo";
import { NETWORK_BRANDS } from "@/components/store/brands";

type Network = string;

interface DataPackage {
  id: string;
  network: string;
  name: string;
  gbAmount: number;
  description: string | null;
  price: number | null;
  retailPriceGHS: number | null;
}

const NETWORK_TABS: Array<{ id: Network; label: string }> = [
  { id: "MTN", label: "MTN Ghana" },
  { id: "TELECEL", label: "Telecel" },
  { id: "AIRTELTIGO", label: "AT iShare" },
];

function getCarrierLabel(network: string): string {
  const match = NETWORK_TABS.find((n) => n.id === network);
  if (match) return match.label;
  if (network === "AIRTELTIGO_BIGTIME") return "AT Big Time";
  return NETWORK_BRANDS[network as NetworkProvider]?.label || network;
}

function detectCarrier(phone: string): { network: string; label: string; color: string } | null {
  const clean = phone.trim().replace(/\D/g, "");
  if (clean.length < 3) return null;
  let prefix = clean;
  if (prefix.startsWith("233")) prefix = "0" + prefix.slice(3);
  const sub = prefix.slice(0, 3);
  if (["024", "054", "055", "059", "053", "025"].includes(sub)) {
    return { network: "MTN", label: "MTN", color: "#B8860B" };
  }
  if (["020", "050"].includes(sub)) {
    return { network: "TELECEL", label: "Telecel", color: "#B3261E" };
  }
  if (["027", "057", "026", "056"].includes(sub)) {
    return { network: "AIRTELTIGO", label: "AT", color: "#1F4E79" };
  }
  return null;
}

export default function BuyNowPage() {
  const { toast } = useToast();
  const [packages, setPackages] = useState<DataPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [submissionEnabled, setSubmissionEnabled] = useState(true);
  const [networkAvailability, setNetworkAvailability] = useState<Record<string, boolean>>({});

  const [activeNetwork, setActiveNetwork] = useState<Network>("MTN");
  const [filterTab, setFilterTab] = useState<"all" | "popular" | "light" | "heavy">("all");

  // Checkout Modal state
  const [selectedPkg, setSelectedPkg] = useState<DataPackage | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"PAYSTACK" | "WALLET">("PAYSTACK");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [walletSuccess, setWalletSuccess] = useState<{
    phone: string;
    gbAmount: number;
    network: string;
    price: number;
  } | null>(null);

  // Return status banner after Paystack redirect
  const [paystackReturn, setPaystackReturn] = useState<{
    status: "success" | "pending" | "failed";
    reference: string;
    orderId: string | null;
  } | null>(null);

  const loadPackages = async () => {
    try {
      const res = await fetch("/api/packages", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPackages(data.packages || []);
        if (typeof data.userBalance === "number") setWalletBalance(data.userBalance);
        if (data.submissionEnabled === false) setSubmissionEnabled(false);
        if (data.networkAvailability && typeof data.networkAvailability === "object") {
          setNetworkAvailability(data.networkAvailability);
        }
      }
    } catch {
      toast("Failed to load bundle catalog", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const st = sp.get("paystack");
      if (st === "success" || st === "pending" || st === "failed") {
        setPaystackReturn({
          status: st,
          reference: sp.get("reference") || "",
          orderId: sp.get("orderId"),
        });
        if (st === "success") {
          toast("Payment verified — order queued for dispatch!", "success");
        } else if (st === "pending") {
          toast("Payment pending confirmation from Paystack.", "info");
        } else {
          toast("Paystack payment was not completed.", "error");
        }
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, []);

  const networkTabs = useMemo(() => {
    const baseIds = new Set(NETWORK_TABS.map((t) => t.id));
    const extras = Array.from(
      new Set(packages.map((p) => p.network).filter((n) => !baseIds.has(n)))
    ).map((n) => ({ id: n, label: getCarrierLabel(n) }));
    return [...NETWORK_TABS, ...extras];
  }, [packages]);

  const carrierPackages = useMemo(
    () => packages.filter((p) => p.network === activeNetwork),
    [packages, activeNetwork]
  );

  const filteredPackages = useMemo(() => {
    let list = [...carrierPackages];
    if (filterTab === "popular") {
      list = list.filter((p) => [5, 10, 15, 20].includes(p.gbAmount) || list.length <= 4);
    } else if (filterTab === "light") {
      list = list.filter((p) => p.gbAmount < 5);
    } else if (filterTab === "heavy") {
      list = list.filter((p) => p.gbAmount >= 10);
    }
    return list.sort((a, b) => a.gbAmount - b.gbAmount);
  }, [carrierPackages, filterTab]);

  const activeNetworkEnabled = networkAvailability[activeNetwork] !== false;

  const openCheckout = (pkg: DataPackage) => {
    if (!submissionEnabled || !activeNetworkEnabled) return;
    setSelectedPkg(pkg);
    setFormError(null);
    setModalOpen(true);
    setTimeout(() => phoneInputRef.current?.focus(), 60);
  };

  const closeCheckout = () => {
    if (submitting) return;
    setModalOpen(false);
    setFormError(null);
  };

  const detectedCarrier = useMemo(() => detectCarrier(phone), [phone]);
  const cleanPhone = phone.trim().replace(/\D/g, "").slice(0, 10);
  const phoneValid = cleanPhone.length === 10 && cleanPhone.startsWith("0");

  const targetNetwork = selectedPkg?.network || activeNetwork;
  const targetBrand = NETWORK_BRANDS[targetNetwork as NetworkProvider];
  const carrierMismatch =
    detectedCarrier &&
    targetNetwork &&
    detectedCarrier.network !== targetNetwork &&
    !(targetNetwork === "AIRTELTIGO_BIGTIME" && detectedCarrier.network === "AIRTELTIGO") &&
    phoneValid;

  const selectedPrice = selectedPkg ? selectedPkg.price ?? selectedPkg.retailPriceGHS ?? 0 : 0;
  const basePesewas = Math.round(selectedPrice * 100);
  const feePesewas = Math.round(basePesewas * 0.02);
  const paystackFee = feePesewas / 100;
  const totalPaystackPayable = (basePesewas + feePesewas) / 100;
  const activeFee = paymentMethod === "PAYSTACK" ? paystackFee : 0;
  const totalPayable = paymentMethod === "PAYSTACK" ? totalPaystackPayable : selectedPrice;
  const insufficientWallet = paymentMethod === "WALLET" && walletBalance < selectedPrice;
  const walletAfter = Math.max(0, walletBalance - selectedPrice);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    setFormError(null);

    if (!phoneValid) {
      setFormError("Enter a valid 10-digit Ghana phone number (e.g. 0241234567).");
      return;
    }

    if (paymentMethod === "WALLET") {
      if (walletBalance < selectedPrice) {
        setFormError(
          `Insufficient wallet balance. Requires ${formatGHS(selectedPrice)}, available ${formatGHS(walletBalance)}.`
        );
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orders: [
              {
                phoneNumber: cleanPhone,
                network: selectedPkg.network,
                gbAmount: selectedPkg.gbAmount,
                packageId: selectedPkg.id,
              },
            ],
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Wallet order dispatch failed.");
          setSubmitting(false);
          return;
        }

        toast(`Order dispatched for ${cleanPhone}!`, "success");
        setWalletSuccess({
          phone: cleanPhone,
          gbAmount: selectedPkg.gbAmount,
          network: selectedPkg.network,
          price: selectedPrice,
        });
        if (typeof data.newBalance === "number") {
          setWalletBalance(data.newBalance);
          window.dispatchEvent(
            new CustomEvent("balance-update", { detail: { balance: data.newBalance } })
          );
        } else {
          window.dispatchEvent(new Event("balance-update"));
        }
        setModalOpen(false);
        setPhone("");
        loadPackages();
      } catch {
        setFormError("Network connection error. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders/buy-now/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPkg.id,
          phoneNumber: cleanPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not start Paystack payment.");
        setSubmitting(false);
        return;
      }

      if (!data.authorizationUrl) {
        setFormError("Paystack did not return a checkout link. Please try again.");
        setSubmitting(false);
        return;
      }

      toast("Redirecting to Paystack checkout…", "info");
      window.location.href = data.authorizationUrl;
    } catch {
      setFormError("Network connection error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            okdata. / Direct Paystack Checkout
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Buy Data Bundle
          </h1>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/dashboard/send"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
          >
            <span>Bulk Order</span>
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089]">
            <Zap className="h-3.5 w-3.5" strokeWidth={1.75} /> Pay Directly via Paystack
          </span>
        </div>
      </div>

      {/* Submission Disabled Banner */}
      {!submissionEnabled && (
        <div className="flex items-center gap-3 rounded-md border border-[#B3261E]/30 bg-[#B3261E]/10 px-4 py-3 text-xs font-medium text-[#B3261E] dark:text-[#E05A4F]">
          <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Order placement is currently paused by administrator. Please check back shortly.</span>
        </div>
      )}

      {/* Wallet Success Banner */}
      {walletSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-4 py-3 text-xs text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/20 dark:text-[#52B788]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>
              Dispatched <strong className="font-mono tabular-nums">{walletSuccess.gbAmount}GB</strong>{" "}
              ({getCarrierLabel(walletSuccess.network)}) to{" "}
              <strong className="font-mono tabular-nums">{walletSuccess.phone}</strong> from wallet for{" "}
              <strong className="font-mono tabular-nums">{formatGHS(walletSuccess.price)}</strong> (no fee).
            </span>
            <Link href="/dashboard/orders" className="underline font-semibold underline-offset-2">
              View Orders →
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setWalletSuccess(null)}
            className="rounded-sm p-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Paystack Return Banner */}
      {paystackReturn && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-xs",
            paystackReturn.status === "success"
              ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/20 dark:text-[#52B788]"
              : paystackReturn.status === "pending"
              ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8F6700] dark:border-[#E5B842]/30 dark:text-[#E5B842]"
              : "border-[#B3261E]/30 bg-[#B3261E]/10 text-[#B3261E] dark:text-[#E05A4F]"
          )}
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            {paystackReturn.status === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            )}
            <span>
              {paystackReturn.status === "success" ? (
                <>
                  Paystack payment confirmed — your data order
                  {paystackReturn.orderId ? (
                    <> <strong className="font-mono">#{paystackReturn.orderId}</strong></>
                  ) : null}{" "}
                  is queued for dispatch.
                </>
              ) : paystackReturn.status === "pending" ? (
                <>
                  Payment <strong className="font-mono">{paystackReturn.reference}</strong> is pending confirmation. Your order will dispatch automatically once verified.
                </>
              ) : (
                <>
                  Paystack checkout was not completed
                  {paystackReturn.reference ? (
                    <> (<span className="font-mono">{paystackReturn.reference}</span>)</>
                  ) : null}
                  . No order was placed.
                </>
              )}
            </span>
            {paystackReturn.status === "success" && (
              <Link
                href="/dashboard/orders"
                className="underline font-semibold underline-offset-2"
              >
                View Orders →
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setPaystackReturn(null)}
            className="rounded-sm p-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Carrier Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:pb-0">
        {networkTabs.map((c) => {
          const active = activeNetwork === c.id;
          const isNetOn = networkAvailability[c.id] !== false;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveNetwork(c.id)}
              className={cn(
                "inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors",
                active
                  ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                  : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
              )}
            >
              <span>{c.label}</span>
              {!isNetOn && (
                <span className="rounded-sm bg-[#B3261E] px-1 py-0.5 font-mono text-[8px] font-bold text-white">
                  OFF
                </span>
              )}
            </button>
          );
        })}
      </div>

      {!activeNetworkEnabled && (
        <div className="flex items-center gap-3 rounded-md border border-[#B3261E]/30 bg-[#B3261E]/10 px-4 py-3 text-xs font-medium text-[#B3261E] dark:text-[#E05A4F]">
          <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{getCarrierLabel(activeNetwork)} orders are currently turned off by administrator.</span>
        </div>
      )}

      {/* Size Filter Pills */}
      <div className="flex flex-col gap-3 border-b border-[#DFDBD2] pb-4 dark:border-[#2E2D28] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterTab("all")}
            className={cn(
              "shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors",
              filterTab === "all"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            )}
          >
            All ({carrierPackages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("popular")}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors",
              filterTab === "popular"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            )}
          >
            <Flame className={cn("h-3 w-3", filterTab === "popular" ? "text-[#FCD34D]" : "text-[#B8860B]")} strokeWidth={1.75} />
            <span>Popular (5–20GB)</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("light")}
            className={cn(
              "shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors",
              filterTab === "light"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            )}
          >
            Starter (&lt;5GB)
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("heavy")}
            className={cn(
              "shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors",
              filterTab === "heavy"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            )}
          >
            Mega (10GB+)
          </button>
        </div>

        <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] self-start sm:self-auto">
          Tap a bundle to checkout
        </span>
      </div>

      {/* Bundle Cards Grid (Storefront style) */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
        </div>
      ) : filteredPackages.length === 0 ? (
        <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#FFFFFF] p-12 text-center font-mono text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]">
          No bundle packages match the selected criteria.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filteredPackages.map((p) => {
            const isPopular = [5, 10, 20].includes(p.gbAmount);
            const price = p.price ?? p.retailPriceGHS ?? 0;
            const netUpper = p.network.toUpperCase();
            const isMtn = netUpper === "MTN";
            const isTelecel = netUpper === "TELECEL";
            const cardColorClass = isMtn
              ? "border-[#EAB308]/80 border-t-2 border-t-[#FACC15] bg-[#FEF9C3]/25 shadow-[0_0_0_1px_rgba(234,179,8,0.22),0_0_24px_-6px_rgba(250,204,21,0.55)] hover:border-[#FACC15] hover:shadow-[0_0_0_1px_rgba(250,204,21,0.45),0_0_28px_-4px_rgba(250,204,21,0.75)] dark:bg-[#FACC15]/[0.05] dark:border-[#FACC15]/70 dark:border-t-[#FACC15]"
              : isTelecel
              ? "border-[#DC2626]/80 border-t-2 border-t-[#EF4444] bg-[#FEE2E2]/25 shadow-[0_0_0_1px_rgba(220,38,38,0.22),0_0_24px_-6px_rgba(239,68,68,0.55)] hover:border-[#EF4444] hover:shadow-[0_0_0_1px_rgba(239,68,68,0.45),0_0_28px_-4px_rgba(239,68,68,0.75)] dark:bg-[#EF4444]/[0.05] dark:border-[#EF4444]/70 dark:border-t-[#EF4444]"
              : "border-[#2563EB]/80 border-t-2 border-t-[#3B82F6] bg-[#DBEAFE]/25 shadow-[0_0_0_1px_rgba(37,99,235,0.22),0_0_24px_-6px_rgba(59,130,246,0.55)] hover:border-[#3B82F6] hover:shadow-[0_0_0_1px_rgba(59,130,246,0.45),0_0_28px_-4px_rgba(59,130,246,0.75)] dark:bg-[#3B82F6]/[0.05] dark:border-[#3B82F6]/70 dark:border-t-[#3B82F6]";

            return (
              <div
                key={p.id}
                onClick={() => openCheckout(p)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openCheckout(p);
                  }
                }}
                className={cn(
                  "group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-md border transition-all active:translate-y-px",
                  (!submissionEnabled || !activeNetworkEnabled) && "opacity-50 cursor-not-allowed",
                  cardColorClass
                )}
              >
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]">
                      <Check className="h-2.5 w-2.5 text-[#1F5C45] dark:text-[#4BB089]" strokeWidth={2.25} />
                      Non-Expiry
                    </span>
                    {isPopular ? (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#B8860B]/35 bg-[#B8860B]/10 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#7A5900] dark:text-[#D9A626]">
                        <Sparkles className="h-2.5 w-2.5" strokeWidth={1.75} /> Top
                      </span>
                    ) : (
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                        {getCarrierLabel(p.network)}
                      </span>
                    )}
                  </div>

                  <div className="my-5 text-center sm:text-left">
                    <div className="flex items-baseline justify-center gap-1 sm:justify-start">
                      <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-[#141413] transition-colors group-hover:text-[#C84B2A] dark:text-[#F2EFE9] dark:group-hover:text-[#E2603C] sm:text-4xl">
                        {p.gbAmount}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#5C5A54] dark:text-[#9A968C]">GB</span>
                    </div>
                    <p className="mt-1 truncate text-[11px] font-medium text-[#5C5A54] dark:text-[#9A968C]">
                      {p.name || `${getCarrierLabel(p.network)} ${p.gbAmount}GB`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-3 dark:border-[#2E2D28]">
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                        Price
                      </span>
                      <span className="font-mono text-base font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9] sm:text-lg">
                        {formatGHS(price)}
                      </span>
                    </div>

                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#141413] text-[#F2EFE9] transition-colors group-hover:bg-[#C84B2A] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:group-hover:bg-[#E2603C]">
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Storefront-style Checkout Pop-up Modal */}
      {modalOpen && selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-[#10100E]/65 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-150"
            onClick={closeCheckout}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] animate-in zoom-in-95 duration-150 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#DFDBD2] bg-[#F6F4EF] p-5 dark:border-[#2E2D28] dark:bg-[#10100E]">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#141413]/15",
                    targetBrand?.tile ?? "bg-[#141413] text-white"
                  )}
                >
                  <NetworkLogo network={targetNetwork} className="h-full w-full object-contain" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                    Checkout &amp; SIM Dispatch
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    okdata. / Direct Paystack Clearing
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCheckout}
                disabled={submitting}
                className="cursor-pointer rounded-md border border-[#DFDBD2] p-1.5 text-[#5C5A54] transition-colors hover:bg-[#EDEAE2] hover:text-[#141413] disabled:opacity-50 dark:border-[#2E2D28] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                aria-label="Close"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handlePay} className="space-y-4 p-5 sm:p-6">
              {/* Selected Bundle Summary */}
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C84B2A] dark:text-[#E2603C]">
                      <Signal className="h-3 w-3" strokeWidth={1.75} /> 01 / Selected Bundle
                    </span>
                    <p className="mt-0.5 font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                      {getCarrierLabel(selectedPkg.network)} {selectedPkg.gbAmount}GB
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                      {selectedPkg.description || "Non-Expiry · Automated dispatch"}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Subtotal
                    </span>
                    <span className="font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {formatGHS(selectedPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recipient SIM Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="buyNowPhone"
                  className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]"
                >
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                    02 / Recipient SIM
                  </span>
                  {detectedCarrier && (
                    <span
                      className="rounded-sm border px-1.5 py-0.5 text-[9px] font-bold"
                      style={{
                        backgroundColor: `${detectedCarrier.color}15`,
                        borderColor: `${detectedCarrier.color}40`,
                        color: detectedCarrier.color,
                      }}
                    >
                      {detectedCarrier.label}
                    </span>
                  )}
                </label>
                <input
                  ref={phoneInputRef}
                  id="buyNowPhone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                    if (formError) setFormError(null);
                  }}
                  placeholder="0241234567"
                  maxLength={10}
                  required
                  disabled={submitting}
                  className="w-full h-11 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3.5 font-mono text-base tabular-nums text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/50 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none"
                />
                {carrierMismatch && (
                  <p className="text-[11px] text-[#8F6700] dark:text-[#E5B842]">
                    Prefix looks like {detectedCarrier.label} — proceed only if ported to {getCarrierLabel(targetNetwork)}.
                  </p>
                )}
              </div>

              {/* 03 / Payment Method Selector (Paystack on top, Wallet below) */}
              <div className="space-y-2">
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  03 / Payment Method
                </span>

                <div className="space-y-2">
                  {/* Paystack Option (top) */}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setPaymentMethod("PAYSTACK");
                      setFormError(null);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md border p-3 text-left transition-colors cursor-pointer",
                      paymentMethod === "PAYSTACK"
                        ? "border-[#C84B2A] bg-[#C84B2A]/5 dark:border-[#E2603C] dark:bg-[#E2603C]/10"
                        : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#141413]/30 dark:border-[#2E2D28] dark:bg-[#10100E]"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <CreditCard
                        className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]"
                        strokeWidth={1.75}
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                          Paystack (MoMo / Card)
                        </p>
                        <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                          Direct checkout · 2% processing fee
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "h-4 w-4 rounded-full border flex items-center justify-center",
                        paymentMethod === "PAYSTACK"
                          ? "border-[#C84B2A] bg-[#C84B2A] dark:border-[#E2603C] dark:bg-[#E2603C]"
                          : "border-[#DFDBD2] dark:border-[#2E2D28]"
                      )}
                    >
                      {paymentMethod === "PAYSTACK" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </button>

                  {/* Wallet Option (below) */}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setPaymentMethod("WALLET");
                      setFormError(null);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md border p-3 text-left transition-colors cursor-pointer",
                      paymentMethod === "WALLET"
                        ? "border-[#1F5C45] bg-[#1F5C45]/5 dark:border-[#52B788] dark:bg-[#1F5C45]/15"
                        : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#141413]/30 dark:border-[#2E2D28] dark:bg-[#10100E]"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Wallet
                        className="h-4 w-4 text-[#1F5C45] dark:text-[#52B788]"
                        strokeWidth={1.75}
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                          Wallet Balance
                        </p>
                        <p className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                          Available: {formatGHS(walletBalance)} · 0% fee
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "h-4 w-4 rounded-full border flex items-center justify-center",
                        paymentMethod === "WALLET"
                          ? "border-[#1F5C45] bg-[#1F5C45] dark:border-[#52B788] dark:bg-[#52B788]"
                          : "border-[#DFDBD2] dark:border-[#2E2D28]"
                      )}
                    >
                      {paymentMethod === "WALLET" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </button>
                </div>
              </div>

              {/* Payment Breakdown */}
              <div className="space-y-1.5 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF]/60 p-4 text-xs dark:border-[#2E2D28] dark:bg-[#10100E]/60">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5A54] dark:text-[#9A968C]">Bundle Price</span>
                  <span className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {formatGHS(selectedPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5A54] dark:text-[#9A968C]">
                    {paymentMethod === "PAYSTACK" ? "Paystack Fee (2%)" : "Wallet Fee"}
                  </span>
                  <span
                    className={cn(
                      "font-mono tabular-nums",
                      paymentMethod === "WALLET"
                        ? "text-[#1F5C45] dark:text-[#52B788] font-semibold"
                        : "text-[#5C5A54] dark:text-[#9A968C]"
                    )}
                  >
                    {paymentMethod === "PAYSTACK" ? `+${formatGHS(activeFee)}` : "GHS 0.00 (Free)"}
                  </span>
                </div>
                {paymentMethod === "WALLET" && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C5A54] dark:text-[#9A968C]">After Purchase</span>
                    <span
                      className={cn(
                        "font-mono tabular-nums font-medium",
                        insufficientWallet
                          ? "text-[#B3261E] dark:text-[#E05A4F]"
                          : "text-[#1F5C45] dark:text-[#52B788]"
                      )}
                    >
                      {insufficientWallet ? "Insufficient" : formatGHS(walletAfter)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-2 font-semibold dark:border-[#2E2D28]">
                  <span className="text-[#141413] dark:text-[#F2EFE9]">Total Payable</span>
                  <span className="font-mono text-base tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {formatGHS(totalPayable)}
                  </span>
                </div>
              </div>

              {/* Error */}
              {formError && (
                <div className="flex items-start gap-2 rounded-sm border border-[#B3261E]/30 bg-[#B3261E]/10 px-3 py-2 text-xs text-[#B3261E] dark:text-[#E05A4F]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>{formError}</span>
                </div>
              )}

              {/* Pay Button */}
              {insufficientWallet ? (
                <Link
                  href="/dashboard/billing"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#B8860B] hover:bg-[#9A6E08] font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                >
                  <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Top Up Wallet</span>
                </Link>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || !phoneValid}
                  className={cn(
                    "flex h-11 w-full items-center justify-center gap-2 rounded-md font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors disabled:opacity-50 cursor-pointer",
                    paymentMethod === "WALLET"
                      ? "bg-[#1F5C45] hover:bg-[#184836]"
                      : "bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
                  )}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      <span>
                        {paymentMethod === "WALLET"
                          ? "Dispatching…"
                          : "Redirecting to Paystack…"}
                      </span>
                    </>
                  ) : paymentMethod === "WALLET" ? (
                    <>
                      <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span className="tabular-nums">Pay {formatGHS(totalPayable)} from Wallet</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span className="tabular-nums">Pay {formatGHS(totalPayable)} via Paystack</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </>
                  )}
                </button>
              )}

              <p className="flex items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                <ShieldCheck className="h-3 w-3 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                {paymentMethod === "PAYSTACK"
                  ? "Direct Paystack · Does not deduct from wallet"
                  : "Instant Wallet Settlement · Zero Processing Fee"}
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
