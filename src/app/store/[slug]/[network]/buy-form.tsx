"use client";

import * as React from "react";
import {
  X,
  Smartphone,
  Mail,
  ShieldCheck,
  Zap,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Flame,
  Check,
  Signal,
  Loader2,
} from "lucide-react";
import { NetworkLogo } from "@/components/store/network-logo";
import { NETWORK_BRANDS } from "@/components/store/brands";
import type { NetworkProvider } from "@/lib/types";

export interface Product {
  packageId: string;
  gbAmount: number;
  name: string;
  price: number; // GHS
  network?: NetworkProvider;
}

interface NetworkBuyFormProps {
  slug: string;
  products: Product[];
  network?: NetworkProvider;
  storeName?: string;
  showCarrierFilter?: boolean;
}

// Carrier prefix detection helper for Ghana
function detectCarrier(phone: string): { network: NetworkProvider; label: string; color: string } | null {
  const clean = phone.replace(/\D/g, "");
  if (clean.length < 3) return null;
  const prefix = clean.slice(0, 3);

  if (["024", "025", "053", "054", "055", "059"].includes(prefix)) {
    return { network: "MTN", label: "MTN Ghana", color: "#8A6406" };
  }
  if (["020", "050"].includes(prefix)) {
    return { network: "TELECEL", label: "Telecel", color: "#B42318" };
  }
  if (["027", "057", "026", "056"].includes(prefix)) {
    return { network: "AIRTELTIGO", label: "AT Ghana", color: "#005FB8" };
  }
  return null;
}

export function NetworkBuyForm({
  slug,
  products,
  network,
  storeName,
  showCarrierFilter = false,
}: NetworkBuyFormProps) {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Product | null>(null);
  const [activeNetwork, setActiveNetwork] = React.useState<string>(network || "MTN");
  const [filterTab, setFilterTab] = React.useState<"all" | "popular" | "light" | "heavy">("all");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const phoneInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    try {
      const savedEmail = localStorage.getItem("storefront_customer_email");
      if (savedEmail) setEmail(savedEmail);
      const savedPhone = localStorage.getItem("storefront_customer_phone");
      if (savedPhone) setPhone(savedPhone.replace(/\D/g, "").slice(0, 10));
    } catch {
      // Ignore localStorage read errors
    }
  }, []);

  React.useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        setModalOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 150);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      clearTimeout(timer);
    };
  }, [modalOpen, busy]);

  const phoneValid = /^0\d{9}$/.test(phone.trim());
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const detectedCarrier = React.useMemo(() => detectCarrier(phone), [phone]);

  const openCheckout = (product: Product) => {
    setSelected(product);
    setError("");
    setModalOpen(true);
  };

  const closeCheckout = () => {
    if (busy) return;
    setModalOpen(false);
  };

  async function handleBuy(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;

    if (!phoneValid) {
      setError("Enter a valid 10-digit number starting with 0, e.g. 0241234567");
      phoneInputRef.current?.focus();
      return;
    }
    if (!emailValid) {
      setError("Enter a valid email address so Paystack can send your payment receipt.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      try {
        localStorage.setItem("storefront_customer_email", email.trim().toLowerCase());
        localStorage.setItem("storefront_customer_phone", phone.trim());
      } catch {}

      const res = await fetch(`/api/store/${slug}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selected.packageId,
          customerPhone: phone.trim(),
          customerEmail: email.trim().toLowerCase(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start payment");

      window.location.href = data.authorizationUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment");
      setBusy(false);
    }
  }

  const filteredProducts = React.useMemo(() => {
    let list = products;
    if (activeNetwork !== "ALL") {
      list = list.filter((p) => (p.network || network) === activeNetwork);
    }
    if (filterTab === "popular") {
      list = list.filter((p) => [5, 10, 15, 20].includes(p.gbAmount) || list.length <= 4);
    } else if (filterTab === "light") {
      list = list.filter((p) => p.gbAmount < 5);
    } else if (filterTab === "heavy") {
      list = list.filter((p) => p.gbAmount >= 10);
    }
    return list.sort((a, b) => a.gbAmount - b.gbAmount || a.price - b.price);
  }, [products, network, activeNetwork, filterTab]);

  const targetNetwork = selected?.network || network || "MTN";
  const targetBrand = NETWORK_BRANDS[targetNetwork];
  const fee = selected ? Math.round(selected.price * 0.02 * 100) / 100 : 0;
  const total = selected ? Math.round((selected.price + fee) * 100) / 100 : 0;

  const carrierMismatch =
    detectedCarrier &&
    targetNetwork &&
    detectedCarrier.network !== targetNetwork &&
    phoneValid;

  return (
    <div className="space-y-6">
      {/* Stepped Kiosk Overview Strip */}
      <div className="grid grid-cols-3 divide-x divide-[#DFDBD2] rounded-md border border-[#DFDBD2] bg-[#FFFFFF] font-mono text-[10px] uppercase tracking-[0.12em] dark:divide-[#2E2D28] dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="px-3 py-2.5">
          <span className="font-bold text-[#C84B2A] dark:text-[#E2603C]">01</span>
          <span className="mx-1.5 text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
          <span className="text-[#5C5A54] dark:text-[#9A968C]">Recipient</span>
        </div>
        <div className="px-3 py-2.5 bg-[#EDEAE2]/60 dark:bg-[#22221E]">
          <span className="font-bold text-[#C84B2A] dark:text-[#E2603C]">02</span>
          <span className="mx-1.5 text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
          <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">Bundle</span>
        </div>
        <div className="px-3 py-2.5">
          <span className="font-bold text-[#C84B2A] dark:text-[#E2603C]">03</span>
          <span className="mx-1.5 text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
          <span className="text-[#5C5A54] dark:text-[#9A968C]">Payment</span>
        </div>
      </div>

      {/* Multi-Carrier Filter */}
      {showCarrierFilter && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:pb-0">
          {[
            { id: "MTN", label: "MTN Ghana" },
            { id: "TELECEL", label: "Telecel" },
            { id: "AIRTELTIGO", label: "AT iShare" },
          ].map((c) => {
            const active = activeNetwork === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveNetwork(c.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                    : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Ruled Header & Capacity Filters */}
      <div className="flex flex-col gap-3 border-b border-[#DFDBD2] pb-4 dark:border-[#2E2D28] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterTab("all")}
            className={`shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              filterTab === "all"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            }`}
          >
            All ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("popular")}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              filterTab === "popular"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            }`}
          >
            <Flame className={`h-3 w-3 ${filterTab === "popular" ? "text-[#FCD34D]" : "text-[#B8860B]"}`} strokeWidth={1.75} />
            <span>Popular (5–20GB)</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("light")}
            className={`shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              filterTab === "light"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            }`}
          >
            Starter (&lt;5GB)
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("heavy")}
            className={`shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              filterTab === "heavy"
                ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
            }`}
          >
            Mega (10GB+)
          </button>
        </div>

        <span className="flex items-center gap-1.5 self-start font-mono text-[10px] uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089] sm:self-auto">
          <Zap className="h-3.5 w-3.5" strokeWidth={1.75} /> Automated SIM Dispatch
        </span>
      </div>

      {/* Bundle Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {filteredProducts.map((p) => {
          const isPopular = [5, 10, 20].includes(p.gbAmount);
          const pkgNetwork = p.network || network || "MTN";
          const pkgBrand = NETWORK_BRANDS[pkgNetwork];

          return (
            <div
              key={p.packageId}
              onClick={() => openCheckout(p)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openCheckout(p);
                }
              }}
              className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-md border bg-[#FFFFFF] transition-colors hover:border-[#C84B2A] hover:bg-[#EDEAE2]/30 active:translate-y-px dark:bg-[#181815] dark:hover:border-[#E2603C] dark:hover:bg-[#22221E] ${
                isPopular
                  ? "border-[#C84B2A]/50 border-t-2 border-t-[#C84B2A] dark:border-[#E2603C]/50 dark:border-t-[#E2603C]"
                  : "border-[#DFDBD2] dark:border-[#2E2D28]"
              }`}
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
                      {pkgBrand?.label || pkgNetwork}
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
                    {p.name || `${pkgBrand?.label || pkgNetwork} ${p.gbAmount}GB`}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-3 dark:border-[#2E2D28]">
                  <div>
                    <span className="block font-mono text-[9px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Price
                    </span>
                    <span className="font-mono text-base font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9] sm:text-lg">
                      ₵{p.price.toFixed(2)}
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

      {filteredProducts.length === 0 && (
        <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#FFFFFF] p-12 text-center font-mono text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]">
          No bundle packages match the selected criteria.
        </div>
      )}

      {/* Checkout Modal */}
      {modalOpen && selected && (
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
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#141413]/15 ${targetBrand?.tile ?? "bg-[#141413] text-white"}`}>
                  <NetworkLogo network={targetNetwork} className="h-full w-full object-contain" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                    Checkout &amp; SIM Dispatch
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    {storeName ? `${storeName} / ` : ""}Mobile Money Clearing
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCheckout}
                disabled={busy}
                className="cursor-pointer rounded-md border border-[#DFDBD2] p-1.5 text-[#5C5A54] transition-colors hover:bg-[#EDEAE2] hover:text-[#141413] disabled:opacity-50 dark:border-[#2E2D28] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                aria-label="Close"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleBuy} className="space-y-4 p-5 sm:p-6">
              {/* Step 02 / Selected Bundle */}
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C84B2A] dark:text-[#E2603C]">
                      <Signal className="h-3 w-3" strokeWidth={1.75} /> 02 / Selected Bundle
                    </span>
                    <p className="mt-0.5 font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                      {targetBrand?.label ? `${targetBrand.label} ` : ""}{selected.gbAmount}GB Non-Expiry
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                      Automated carrier dispatch
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Subtotal
                    </span>
                    <span className="font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      ₵{selected.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 01 / Recipient SIM */}
              <div className="space-y-1.5">
                <label htmlFor="customerPhone" className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} /> 01 / Recipient SIM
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
                  id="customerPhone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="0241234567"
                  maxLength={10}
                  required
                  disabled={busy}
                  className="h-11 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 font-mono text-base font-bold tabular-nums text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                />

                {carrierMismatch && (
                  <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-[#8A6406] dark:text-[#D9A626]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    Number looks like {detectedCarrier?.label}, but bundle is {targetBrand?.label}. Verify before paying.
                  </p>
                )}
              </div>

              {/* Receipt Email */}
              <div className="space-y-1.5">
                <label htmlFor="customerEmail" className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} /> Digital Receipt Email
                  </span>
                  <span className="font-normal">Paystack confirmation</span>
                </label>
                <input
                  id="customerEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  required
                  disabled={busy}
                  className="h-11 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 text-xs font-medium text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                />
              </div>

              {/* Step 03 / Payment Breakdown */}
              <div className="space-y-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 font-mono text-xs dark:border-[#2E2D28] dark:bg-[#10100E]">
                <div className="pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  03 / Payment Ledger
                </div>
                <div className="flex justify-between text-[#5C5A54] dark:text-[#9A968C]">
                  <span>Bundle Value</span>
                  <span className="tabular-nums text-[#141413] dark:text-[#F2EFE9]">₵{selected.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#5C5A54] dark:text-[#9A968C]">
                  <span>MoMo Gateway Fee (2%)</span>
                  <span className="tabular-nums text-[#141413] dark:text-[#F2EFE9]">₵{fee.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-2 font-bold text-[#141413] dark:border-[#2E2D28] dark:text-[#F2EFE9]">
                  <span className="text-[11px] uppercase tracking-wider">Total Due</span>
                  <span className="text-base tabular-nums text-[#C84B2A] dark:text-[#E2603C]">₵{total.toFixed(2)}</span>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-md border border-[#B42318]/30 bg-[#B42318]/10 p-3 text-xs text-[#B42318] dark:text-[#F06454]">
                  <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={busy || !phoneValid || !emailValid}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C84B2A] font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] disabled:opacity-40 dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting to Paystack MoMo...
                    </>
                  ) : (
                    <>
                      <Zap className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span className="tabular-nums">Pay ₵{total.toFixed(2)} via MoMo</span>
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-center font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4BB089]" strokeWidth={1.75} />
                  Paystack 256-Bit SSL · Automated Carrier Dispatch
                </p>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
