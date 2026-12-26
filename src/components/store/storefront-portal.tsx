"use client";

import * as React from "react";
import {
  Signal,
  ClipboardList,
  Star,
  Phone,
  MessageCircle,
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  Lock,
  Loader2,
  X,
  ShieldCheck,
  Sparkles,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { buildWhatsAppLink } from "@/lib/storefront-utils";

export interface StorefrontProductItem {
  packageId: string;
  gbAmount: number;
  name: string;
  price: number; // in GHS
  network: string;
  validity?: string;
}

interface StorefrontPortalProps {
  storefront: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    phone?: string | null;
    whatsapp?: string | null;
    whatsappGroupLink?: string | null;
    logoUrl?: string | null;
    reviewsEnabled?: boolean;
    afaEnabled?: boolean;
    afaPriceGHS?: number;
  };
  products: StorefrontProductItem[];
  availableNetworks: string[];
}

// Carrier prefix detection helper for Ghana
function detectCarrier(phone: string): { network: string; label: string; color: string } | null {
  const clean = phone.replace(/\D/g, "");
  if (clean.length < 3) return null;
  const prefix = clean.slice(0, 3);

  if (["024", "025", "053", "054", "055", "059"].includes(prefix)) {
    return { network: "MTN", label: "MTN Ghana", color: "#B8860B" };
  }
  if (["020", "050"].includes(prefix)) {
    return { network: "TELECEL", label: "Telecel", color: "#C81E2B" };
  }
  if (["027", "057", "026", "056"].includes(prefix)) {
    return { network: "AIRTELTIGO", label: "AirtelTigo", color: "#005FB8" };
  }
  return null;
}

function whatsappDirectLink(phone: string | null | undefined): string {
  const link = buildWhatsAppLink(phone);
  return link || "#";
}

function carrierMeta(network: string) {
  switch (network) {
    case "MTN":
      return {
        label: "MTN",
        barColor: "bg-[#FFCB05]",
        dotColor: "bg-[#FFCB05]",
        badgeBg: "bg-[#FFCB05]/20 text-[#7A5900] border-[#D9AB00]/40 dark:text-[#FCD34D] dark:border-[#FFCB05]/30",
        arrowBox: "bg-[#FFCB05] text-[#141413]",
        activeTab: "bg-[#FFCB05] text-[#141413] border-[#D9AB00]",
      };
    case "TELECEL":
      return {
        label: "Telecel",
        barColor: "bg-[#E4002B]",
        dotColor: "bg-[#E4002B]",
        badgeBg: "bg-[#E4002B]/10 text-[#B40022] border-[#E4002B]/30 dark:text-[#F87171] dark:border-[#E4002B]/35",
        arrowBox: "bg-[#E4002B] text-white",
        activeTab: "bg-[#E4002B] text-white border-[#B40022]",
      };
    case "AIRTELTIGO_BIGTIME":
      return {
        label: "AT Big Time",
        barColor: "bg-[#0088C2]",
        dotColor: "bg-[#0088C2]",
        badgeBg: "bg-[#0088C2]/10 text-[#00618A] border-[#0088C2]/30 dark:text-[#5EC2EE] dark:border-[#0088C2]/35",
        arrowBox: "bg-[#0088C2] text-white",
        activeTab: "bg-[#0088C2] text-white border-[#00618A]",
      };
    case "AIRTELTIGO":
    case "AIRTELTIGO_ISHARE":
      return {
        label: "AT iShare",
        barColor: "bg-[#005FB8]",
        dotColor: "bg-[#005FB8]",
        badgeBg: "bg-[#005FB8]/10 text-[#00488C] border-[#005FB8]/30 dark:text-[#6BA9E8] dark:border-[#005FB8]/35",
        arrowBox: "bg-[#005FB8] text-white",
        activeTab: "bg-[#005FB8] text-white border-[#00488C]",
      };
    default:
      if (network.toUpperCase().includes("MTN")) {
        return {
          label: network,
          barColor: "bg-[#FFCB05]",
          dotColor: "bg-[#FFCB05]",
          badgeBg: "bg-[#FFCB05]/20 text-[#7A5900] border-[#D9AB00]/40 dark:text-[#FCD34D] dark:border-[#FFCB05]/30",
          arrowBox: "bg-[#FFCB05] text-[#141413]",
          activeTab: "bg-[#FFCB05] text-[#141413] border-[#D9AB00]",
        };
      }
      return {
        label: network,
        barColor: "bg-[#C84B2A] dark:bg-[#E2603C]",
        dotColor: "bg-[#C84B2A] dark:bg-[#E2603C]",
        badgeBg: "bg-[#C84B2A]/10 text-[#A93A1E] border-[#C84B2A]/30 dark:bg-[#E2603C]/15 dark:text-[#EC987C] dark:border-[#E2603C]/35",
        arrowBox: "bg-[#141413] text-[#F2EFE9] dark:bg-[#E2603C] dark:text-white",
        activeTab: "bg-[#141413] text-[#F2EFE9] border-[#141413] dark:bg-[#E2603C] dark:text-white dark:border-[#E2603C]",
      };
  }
}

export function StorefrontPortal({
  storefront,
  products,
  availableNetworks,
}: StorefrontPortalProps) {
  const isReviewsEnabled = storefront.reviewsEnabled ?? true;
  const isAfaEnabled = Boolean(storefront.afaEnabled);
  const [activeTab, setActiveTab] = React.useState<"data" | "track" | "afa" | "reviews">("data");

  // Storefront AFA form state
  const [afaFullName, setAfaFullName] = React.useState("");
  const [afaPhone, setAfaPhone] = React.useState("");
  const [afaGhanaCard, setAfaGhanaCard] = React.useState("");
  const [afaLocation, setAfaLocation] = React.useState("");
  const [afaSubmitting, setAfaSubmitting] = React.useState(false);
  const [afaError, setAfaError] = React.useState("");

  React.useEffect(() => {
    if (!isReviewsEnabled && activeTab === "reviews") {
      setActiveTab("data");
    }
  }, [isReviewsEnabled, activeTab]);

  // Carrier filter: default to MTN if available, else first network
  const defaultNetwork = availableNetworks.includes("MTN")
    ? "MTN"
    : availableNetworks[0] || "MTN";
  const [activeNetwork, setActiveNetwork] = React.useState<string>(defaultNetwork);

  // Buy checkout modal state
  const [selectedProduct, setSelectedProduct] = React.useState<StorefrontProductItem | null>(null);
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [checkingOut, setCheckingOut] = React.useState(false);
  const [checkoutError, setCheckoutError] = React.useState("");

  React.useEffect(() => {
    try {
      const savedPhone = localStorage.getItem("storefront_customer_phone");
      const savedEmail = localStorage.getItem("storefront_customer_email");
      if (savedPhone) {
        setPhone((prev) => prev || savedPhone);
        setAfaPhone((prev) => prev || savedPhone);
        setTrackQuery((prev) => prev || savedPhone);
      }
      if (savedEmail) {
        setEmail((prev) => prev || savedEmail);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Tracking query & date filter state
  const [trackQuery, setTrackQuery] = React.useState("");
  const [trackDate, setTrackDate] = React.useState<string>("");
  const [trackDateMode, setTrackDateMode] = React.useState<"all" | "today" | "yesterday" | "past7" | "custom">("all");
  const [trackStartDate, setTrackStartDate] = React.useState<string>("");
  const [trackEndDate, setTrackEndDate] = React.useState<string>("");
  const [trackLoading, setTrackLoading] = React.useState(false);
  const [trackResult, setTrackResult] = React.useState<any[] | null>(null);
  const [trackError, setTrackError] = React.useState("");

  // Review states (real approved reviews)
  const [reviewsList, setReviewsList] = React.useState<any[]>([]);
  const [reviewsStats, setReviewsStats] = React.useState<{ averageRating: number; totalCount: number }>({
    averageRating: 5.0,
    totalCount: 0,
  });
  const [reviewsLoading, setReviewsLoading] = React.useState(false);
  const [reviewModalOpen, setReviewModalOpen] = React.useState(false);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewName, setReviewName] = React.useState("");
  const [reviewComment, setReviewComment] = React.useState("");
  const [submittingReview, setSubmittingReview] = React.useState(false);
  const [reviewSubmitted, setReviewSubmitted] = React.useState(false);
  const [reviewSubmitFeedback, setReviewSubmitFeedback] = React.useState<string>("");

  const filteredProducts = React.useMemo(() => {
    return products
      .filter((p) => {
        if (activeNetwork === "ALL") return true;
        if (activeNetwork === "AIRTELTIGO_ISHARE" || activeNetwork === "AIRTELTIGO") {
          return p.network === "AIRTELTIGO";
        }
        return p.network === activeNetwork;
      })
      .sort((a, b) => a.gbAmount - b.gbAmount || a.price - b.price);
  }, [products, activeNetwork]);

  const rawContact = storefront.whatsapp || storefront.phone || "";
  const displayPhone = rawContact || "0240000000";
  const waChatUrl = whatsappDirectLink(rawContact);
  const waGroupUrl = storefront.whatsappGroupLink || waChatUrl;
  const carrierInfo = detectCarrier(phone);

  const handleOpenBuy = (pkg: StorefrontProductItem) => {
    setSelectedProduct(pkg);
    setCheckoutError("");
  };

  const handleCloseBuy = () => {
    if (checkingOut) return;
    setSelectedProduct(null);
    setCheckoutError("");
  };

  const handleProceedCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const cleanPhone = phone.replace(/\D/g, "").slice(0, 10);
    if (cleanPhone.length !== 10 || !cleanPhone.startsWith("0")) {
      setCheckoutError("Please enter a valid 10-digit Ghana mobile number (e.g. 0244123456).");
      return;
    }

    setCheckingOut(true);
    setCheckoutError("");

    try {
      const res = await fetch(`/api/store/${storefront.slug}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedProduct.packageId,
          customerPhone: cleanPhone,
          customerEmail: email.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to initialize payment.");
      }

      try {
        localStorage.setItem("storefront_customer_phone", cleanPhone);
        if (email.trim()) localStorage.setItem("storefront_customer_email", email.trim());
      } catch {}

      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        throw new Error("No payment link returned by gateway.");
      }
    } catch (err: any) {
      setCheckoutError(err.message || "Failed to process payment. Please try again.");
      setCheckingOut(false);
    }
  };

  const handleSetTrackPreset = (mode: "all" | "today" | "yesterday" | "past7" | "custom") => {
    setTrackDateMode(mode);
    const now = new Date();
    const toYMD = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    if (mode === "all") {
      setTrackDate("");
      setTrackStartDate("");
      setTrackEndDate("");
    } else if (mode === "today") {
      setTrackDate(toYMD(now));
      setTrackStartDate("");
      setTrackEndDate("");
    } else if (mode === "yesterday") {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      setTrackDate(toYMD(y));
      setTrackStartDate("");
      setTrackEndDate("");
    } else if (mode === "past7") {
      const past = new Date(now);
      past.setDate(past.getDate() - 7);
      setTrackDate("");
      setTrackStartDate(toYMD(past));
      setTrackEndDate(toYMD(now));
    }
  };

  const handleExecuteTrack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = trackQuery.trim();
    if (!q) {
      setTrackError("Please enter a phone number or order reference.");
      return;
    }
    setTrackLoading(true);
    setTrackError("");
    setTrackResult(null);

    try {
      const res = await fetch(`/api/store/${storefront.slug}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          date: trackDate || undefined,
          startDate: trackStartDate || undefined,
          endDate: trackEndDate || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error looking up order.");
      setTrackResult(data.orders || []);
      if ((data.orders || []).length === 0) {
        setTrackError("No orders found matching this search criteria and date filter.");
      }
    } catch (err: any) {
      setTrackError(err.message || "Unable to retrieve order status.");
    } finally {
      setTrackLoading(false);
    }
  };

  const loadStoreReviews = React.useCallback(async () => {
    try {
      setReviewsLoading(true);
      const res = await fetch(`/api/store/${storefront.slug}/reviews`);
      const data = await res.json();
      if (res.ok) {
        setReviewsList(data.reviews || []);
        if (data.stats) setReviewsStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load storefront reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  }, [storefront.slug]);

  React.useEffect(() => {
    if (isReviewsEnabled) {
      loadStoreReviews();
    }
  }, [isReviewsEnabled, loadStoreReviews]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/store/${storefront.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: reviewName.trim(),
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to submit review.");
        return;
      }
      setReviewSubmitFeedback(data.message || "Thank you! Your review has been submitted for approval.");
      setReviewSubmitted(true);
      setReviewComment("");
    } catch {
      alert("Network error while submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const storeTitle = storefront.name || "okdata Store";

  return (
    <div className="min-h-screen bg-[#F6F4EF] pb-16 font-sans text-[#141413] dark:bg-[#10100E] dark:text-[#F2EFE9]">
      {/* ── 1. RETAIL CARRIER KIOSK MASTHEAD ──────────────────────────────── */}
      <header className="border-b border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
        <div className="mx-auto max-w-2xl px-4 py-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              {/* Architectural Square Store Mark */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#DFDBD2] bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E]">
                {storefront.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={storefront.logoUrl}
                    alt={storeTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/icon.svg"
                    alt={storeTitle}
                    className="h-8 w-8 object-contain"
                  />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#5C5A54] dark:text-[#9A968C]">
                    okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> / Carrier Kiosk
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-[#1F5C45] dark:border-[#4BB089]/30 dark:bg-[#1F5C45]/20 dark:text-[#4BB089]">
                    <span className="h-1.5 w-1.5 rounded-xs bg-[#1F5C45] dark:bg-[#4BB089]" />
                    Live
                  </span>
                </div>

                <h1 className="font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] sm:text-[26px]">
                  {storeTitle}
                </h1>

                {storefront.description && (
                  <p className="max-w-md text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
                    {storefront.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Hairline Contact Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28] sm:justify-start">
            <a
              href={`tel:${displayPhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1.5 font-mono text-[11px] font-medium tabular-nums text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
            >
              <Phone className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
              <span>{displayPhone}</span>
            </a>

            <a
              href={waChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4BB089]" strokeWidth={1.75} />
              <span>WhatsApp</span>
            </a>

            <a
              href={waGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
            >
              <Users className="h-3.5 w-3.5 text-[#8A6406] dark:text-[#D9A626]" strokeWidth={1.75} />
              <span>WA Group</span>
            </a>
          </div>
        </div>
      </header>

      {/* ── 2. RULED SECTION TAB BAR ──────────────────────────────────────── */}
      <nav className="sticky top-0 z-30 border-b border-[#DFDBD2] bg-[#F6F4EF]/95 px-3 backdrop-blur-sm dark:border-[#2E2D28] dark:bg-[#10100E]/95 sm:px-4">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("data")}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                activeTab === "data"
                  ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                  : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              }`}
            >
              <Signal className={`h-3.5 w-3.5 ${activeTab === "data" ? "text-[#C84B2A] dark:text-[#E2603C]" : ""}`} strokeWidth={1.75} />
              <span>Buy Data</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("track")}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                activeTab === "track"
                  ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                  : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              }`}
            >
              <ClipboardList className={`h-3.5 w-3.5 ${activeTab === "track" ? "text-[#C84B2A] dark:text-[#E2603C]" : ""}`} strokeWidth={1.75} />
              <span>Track Order</span>
            </button>

            {isAfaEnabled && (
              <button
                type="button"
                onClick={() => setActiveTab("afa")}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  activeTab === "afa"
                    ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                    : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                }`}
              >
                <ShieldCheck className={`h-3.5 w-3.5 ${activeTab === "afa" ? "text-[#C84B2A] dark:text-[#E2603C]" : ""}`} strokeWidth={1.75} />
                <span>AFA</span>
              </button>
            )}

            {isReviewsEnabled && (
              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  activeTab === "reviews"
                    ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                    : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                }`}
              >
                <Star className="h-3.5 w-3.5 fill-[#B8860B] text-[#B8860B] dark:fill-[#D9A626] dark:text-[#D9A626]" strokeWidth={1.75} />
                <span>Reviews</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ── 3. DATA PACKAGES KIOSK VIEW ───────────────────────────────────── */}
      {activeTab === "data" && (
        <main className="mx-auto max-w-2xl px-3 pt-5 sm:px-4">
          {/* Carrier Selector Strip */}
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              01 / Select Carrier
            </span>
            <span className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              {filteredProducts.length} plan{filteredProducts.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveNetwork("MTN")}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeNetwork === "MTN"
                  ? "border-[#D9AB00] bg-[#FFCB05] text-[#141413]"
                  : "border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-xs ${activeNetwork === "MTN" ? "bg-[#141413]" : "bg-[#FFCB05] border border-[#D9AB00]"}`} />
              <span>MTN</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveNetwork("TELECEL")}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeNetwork === "TELECEL"
                  ? "border-[#B40022] bg-[#E4002B] text-white"
                  : "border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-xs ${activeNetwork === "TELECEL" ? "bg-white" : "bg-[#E4002B]"}`} />
              <span>Telecel</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveNetwork("AIRTELTIGO_ISHARE")}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeNetwork === "AIRTELTIGO_ISHARE" || activeNetwork === "AIRTELTIGO"
                  ? "border-[#00488C] bg-[#005FB8] text-white"
                  : "border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-xs ${
                  activeNetwork === "AIRTELTIGO_ISHARE" || activeNetwork === "AIRTELTIGO"
                    ? "bg-white"
                    : "bg-[#005FB8]"
                }`}
              />
              <span>AT iShare</span>
            </button>

            {availableNetworks.includes("AIRTELTIGO_BIGTIME") && (
              <button
                type="button"
                onClick={() => setActiveNetwork("AIRTELTIGO_BIGTIME")}
                className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeNetwork === "AIRTELTIGO_BIGTIME"
                    ? "border-[#00618A] bg-[#0088C2] text-white"
                    : "border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-xs ${activeNetwork === "AIRTELTIGO_BIGTIME" ? "bg-white" : "bg-[#0088C2]"}`} />
                <span>AT Big Time</span>
              </button>
            )}

            {availableNetworks
              .filter(
                (net) =>
                  !["MTN", "TELECEL", "AIRTELTIGO", "AIRTELTIGO_ISHARE", "AIRTELTIGO_BIGTIME"].includes(
                    net
                  )
              )
              .map((net) => {
                const meta = carrierMeta(net);
                const isSelected = activeNetwork === net;
                return (
                  <button
                    key={net}
                    type="button"
                    onClick={() => setActiveNetwork(net)}
                    className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? meta.activeTab
                        : "border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-xs ${
                        isSelected
                          ? net.toUpperCase().includes("MTN")
                            ? "bg-[#141413]"
                            : "bg-white"
                          : meta.dotColor
                      }`}
                    />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
          </div>

          <div className="mt-4 mb-2.5 flex items-center justify-between border-t border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              02 / Pick Bundle Size
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089]">
              Non-Expiry · Instant SIM
            </span>
          </div>

          {/* Kiosk Bundle Cards Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-2 rounded-md border border-dashed border-[#DFDBD2] bg-[#FFFFFF] p-8 text-center font-mono text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]">
              No packages currently on sale for this carrier. Select another carrier above.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((pkg) => {
                const meta = carrierMeta(pkg.network);

                return (
                  <button
                    key={pkg.packageId}
                    type="button"
                    onClick={() => handleOpenBuy(pkg)}
                    className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-md border border-[#DFDBD2] bg-[#FFFFFF] text-left transition-colors hover:border-[#C84B2A] hover:bg-[#EDEAE2]/30 active:translate-y-px dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#E2603C] dark:hover:bg-[#22221E]"
                  >
                    <div className={`h-[3px] w-full ${meta.barColor}`} />

                    <div className="flex flex-1 flex-col justify-between p-3.5">
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                          {pkg.validity || "Non-Expiry"}
                        </span>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-xs bg-[#1F5C45] dark:bg-[#4BB089]" />
                      </div>

                      <div className="my-4 text-center">
                        <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                          {pkg.gbAmount}
                        </span>
                        <span className="ml-0.5 font-mono text-xs font-bold text-[#5C5A54] dark:text-[#9A968C]">
                          GB
                        </span>
                      </div>

                      <div className="flex w-full items-center justify-between gap-2 border-t border-dashed border-[#DFDBD2] pt-2.5 dark:border-[#2E2D28]">
                        <span className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          ₵{pkg.price.toFixed(2)}
                        </span>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm transition-transform group-hover:translate-x-0.5 ${meta.arrowBox}`}
                        >
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* ── 4. ORDER TRACKER RECEIPT VIEW ─────────────────────────────────── */}
      {activeTab === "track" && (
        <section className="mx-auto max-w-2xl px-4 pt-5">
          <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#141413] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815] space-y-5">
            <div className="space-y-1 border-b border-dashed border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C84B2A] dark:text-[#E2603C]">
                Dispatch Lookup
              </span>
              <h2 className="font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                Track Order Status
              </h2>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Enter your phone number, email address, or order reference to inspect live SIM dispatch status.
              </p>
            </div>

            <form onSubmit={handleExecuteTrack} className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
                <input
                  type="text"
                  placeholder="0244123456, email@gmail.com, or reference"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] py-2 pl-9 pr-3 font-mono text-xs text-[#141413] placeholder:font-sans placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/70 dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                    <Calendar className="h-3 w-3" strokeWidth={1.75} />
                    <span>Filter By Date</span>
                  </label>
                  {(trackDate || trackStartDate) && (
                    <button
                      type="button"
                      onClick={() => handleSetTrackPreset("all")}
                      className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B42318] hover:underline dark:text-[#F06454]"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {[
                    { id: "all", label: "All Dates" },
                    { id: "today", label: "Today" },
                    { id: "yesterday", label: "Yesterday" },
                    { id: "past7", label: "Past 7 Days" },
                    { id: "custom", label: "Custom" },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSetTrackPreset(preset.id as any)}
                      className={`cursor-pointer whitespace-nowrap rounded-sm border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        trackDateMode === preset.id
                          ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                          : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C] dark:hover:bg-[#22221E]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {trackDateMode === "custom" && (
                  <input
                    type="date"
                    value={trackDate}
                    onChange={(e) => setTrackDate(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1.5 font-mono text-xs text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={trackLoading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C84B2A] py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] disabled:opacity-50 dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
              >
                {trackLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Checking Ledger...</span>
                  </>
                ) : (
                  <>
                    <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Track Order</span>
                  </>
                )}
              </button>
            </form>

            {trackError && (
              <div className="flex items-start gap-2 rounded-md border border-[#B8860B]/35 bg-[#B8860B]/10 p-3 text-xs text-[#7A5900] dark:border-[#D9A626]/30 dark:text-[#D9A626]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{trackError}</span>
              </div>
            )}

            {trackResult && trackResult.length > 0 && (
              <div className="space-y-3 border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                  Found {trackResult.length} dispatch record{trackResult.length === 1 ? "" : "s"}
                </span>

                {trackResult.map((ord: any) => {
                  const isDelivered = ord.status === "COMPLETED" || ord.status === "DELIVERED";
                  const isProcessing = ord.status === "PROCESSING" || ord.status === "PENDING";

                  return (
                    <div
                      key={ord.id || ord.reference}
                      className="space-y-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#10100E]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          {ord.package?.name || `${ord.network} ${ord.size || `${ord.gbAmount ?? ""}GB`}`}
                        </span>
                        <span
                          className={`rounded-sm border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                            isDelivered
                              ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4BB089]/30 dark:text-[#4BB089]"
                              : isProcessing
                              ? "border-[#B8860B]/35 bg-[#B8860B]/10 text-[#7A5900] dark:border-[#D9A626]/30 dark:text-[#D9A626]"
                              : "border-[#B42318]/30 bg-[#B42318]/10 text-[#B42318] dark:border-[#F06454]/30 dark:text-[#F06454]"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-2 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:border-[#2E2D28] dark:text-[#9A968C]">
                        <span>Recipient: {ord.phone || ord.phoneNumber || "—"}</span>
                        <span className="font-bold text-[#141413] dark:text-[#F2EFE9]">
                          GH₵{(ord.amount ?? ord.price) != null ? Number(ord.amount ?? ord.price).toFixed(2) : "—"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                        <span>
                          {(() => {
                            const d = new Date(ord.createdAt);
                            const dd = String(d.getDate()).padStart(2, "0");
                            const mm = String(d.getMonth() + 1).padStart(2, "0");
                            const yyyy = d.getFullYear();
                            return `${dd}-${mm}-${yyyy}`;
                          })()}{" "}
                          ·{" "}
                          {new Date(ord.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {(ord.code || ord.reference) && (
                          <span>REF: {ord.code || ord.reference}</span>
                        )}
                      </div>

                      {isProcessing && (
                        <div className="flex justify-end pt-1">
                          <a
                            href={waChatUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                          >
                            Need help? →
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 4B. AFA REGISTRATION TAB VIEW ─────────────────────────────────── */}
      {isAfaEnabled && activeTab === "afa" && (
        <section className="mx-auto max-w-2xl px-4 pt-5">
          <div className="overflow-hidden rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
            <div className="border-b border-[#DFDBD2] bg-[#F6F4EF] px-5 py-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C84B2A] dark:text-[#E2603C]">
                SIM Registration
              </span>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[#141413] dark:text-[#F2EFE9]">
                AFA Registration
              </h2>
              <p className="mt-0.5 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Submit your details and pay the registration fee securely via Mobile Money.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAfaError("");
                setAfaSubmitting(true);
                try {
                  const res = await fetch(`/api/store/${storefront.slug}/afa`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      fullName: afaFullName.trim(),
                      phone: afaPhone.trim().replace(/\D/g, "").slice(0, 10),
                      ghanaCard: afaGhanaCard.trim().toUpperCase(),
                      location: afaLocation.trim(),
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setAfaError(data.error || "Unable to initialize AFA registration.");
                    return;
                  }
                  if (data.authorizationUrl) {
                    window.location.href = data.authorizationUrl;
                  }
                } catch {
                  setAfaError("Network error. Please try again.");
                } finally {
                  setAfaSubmitting(false);
                }
              }}
              className="space-y-4 p-5"
            >
              <div className="flex items-center justify-between rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] px-4 py-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                  Registration Fee
                </span>
                <span className="font-mono text-base font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  GHS {(storefront.afaPriceGHS ?? 11).toFixed(2)}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  01 / Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Kofi Mensah"
                  value={afaFullName}
                  onChange={(e) => setAfaFullName(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-sm text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  02 / Phone Number
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="0241234567"
                  value={afaPhone}
                  onChange={(e) => setAfaPhone(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-sm tabular-nums text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  03 / Ghana Card (GHA-#########-#)
                </label>
                <input
                  type="text"
                  required
                  placeholder="GHA-123456789-0"
                  value={afaGhanaCard}
                  onChange={(e) => setAfaGhanaCard(e.target.value.toUpperCase())}
                  className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-sm text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                  04 / Location
                </label>
                <input
                  type="text"
                  required
                  placeholder="Accra / Kumasi / Cape Coast"
                  value={afaLocation}
                  onChange={(e) => setAfaLocation(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-sm text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                />
              </div>

              {afaError && (
                <div className="rounded-md border border-[#B42318]/30 bg-[#B42318]/10 px-3 py-2 text-xs text-[#B42318] dark:text-[#F06454]">
                  {afaError}
                </div>
              )}

              <button
                type="submit"
                disabled={afaSubmitting}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C84B2A] font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] disabled:opacity-50 dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
              >
                {afaSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Initializing Payment...</span>
                  </>
                ) : (
                  <span className="tabular-nums">
                    Pay GHS {(storefront.afaPriceGHS ?? 11).toFixed(2)} &amp; Register
                  </span>
                )}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* ── 5. REVIEWS TAB VIEW ───────────────────────────────────────────── */}
      {isReviewsEnabled && activeTab === "reviews" && (
        <section className="mx-auto max-w-2xl space-y-4 px-4 pt-5">
          <div className="space-y-2 rounded-md border border-[#DFDBD2] border-t-2 border-t-[#B8860B] bg-[#FFFFFF] p-5 text-center dark:border-[#2E2D28] dark:border-t-[#D9A626] dark:bg-[#181815]">
            <div className="flex items-center justify-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="h-4 w-4 fill-[#B8860B] text-[#B8860B] dark:fill-[#D9A626] dark:text-[#D9A626]" strokeWidth={1.75} />
              ))}
            </div>

            <div className="font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              {reviewsStats.totalCount > 0 ? reviewsStats.averageRating.toFixed(1) : "5.0"} / 5.0
            </div>
            <p className="mx-auto max-w-sm text-xs text-[#5C5A54] dark:text-[#9A968C]">
              {reviewsStats.totalCount > 0 ? (
                <>
                  Based on{" "}
                  <strong className="text-[#141413] dark:text-[#F2EFE9]">
                    {reviewsStats.totalCount} verified review{reviewsStats.totalCount === 1 ? "" : "s"}
                  </strong>
                  .
                </>
              ) : (
                <>Verified customer rating for this storefront.</>
              )}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#B8860B]/35 bg-[#B8860B]/10 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7A5900] transition-colors hover:bg-[#B8860B]/20 dark:border-[#D9A626]/35 dark:text-[#D9A626]"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Leave a Review</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {reviewsLoading ? (
              <div className="py-12 text-center">
                <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#C84B2A] dark:text-[#E2603C]" />
                <p className="mt-2 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">Loading reviews...</p>
              </div>
            ) : reviewsList.length > 0 ? (
              reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  className="space-y-2 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] font-mono text-xs font-bold text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]">
                        {rev.customerName ? rev.customerName[0].toUpperCase() : "C"}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
                          {rev.customerName}
                        </div>
                        <div className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089]">
                          <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                          <span>Verified Buyer</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${
                            s <= rev.rating
                              ? "fill-[#B8860B] text-[#B8860B] dark:fill-[#D9A626] dark:text-[#D9A626]"
                              : "text-[#DFDBD2] dark:text-[#2E2D28]"
                          }`}
                          strokeWidth={1.75}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="border-t border-dashed border-[#DFDBD2] pt-2 text-xs leading-relaxed text-[#5C5A54] dark:border-[#2E2D28] dark:text-[#9A968C]">
                    &ldquo;{rev.comment}&rdquo;
                  </p>

                  <div className="text-right font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-2 rounded-md border border-dashed border-[#DFDBD2] bg-[#FFFFFF] p-8 text-center dark:border-[#2E2D28] dark:bg-[#181815]">
                <Star className="mx-auto h-7 w-7 text-[#B8860B]/50 dark:text-[#D9A626]/50" strokeWidth={1.75} />
                <h4 className="font-display text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">No reviews yet</h4>
                <p className="mx-auto max-w-xs text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  Be the first customer to share your experience with this storefront.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
                  >
                    <span>Write First Review</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 6. INSTANT CHECKOUT POPUP MODAL ───────────────────────────────── */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#10100E]/65 backdrop-blur-[2px] transition-opacity"
            onClick={handleCloseBuy}
          />

          <div className="relative z-10 w-full max-w-sm overflow-hidden rounded-md border border-[#DFDBD2] bg-[#FFFFFF] animate-in fade-in zoom-in-95 duration-150 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className={`h-[3px] w-full ${carrierMeta(selectedProduct.network).barColor}`} />

            <div className="space-y-4 p-5">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                      carrierMeta(selectedProduct.network).badgeBg
                    }`}
                  >
                    {carrierMeta(selectedProduct.network).label}
                  </span>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                    Instant Checkout
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCloseBuy}
                  aria-label="Close checkout"
                  className="cursor-pointer rounded-sm p-1 text-[#5C5A54] transition-colors hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              {/* Selected Bundle Summary */}
              <div className="flex items-center justify-between rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#10100E]">
                <div>
                  <div className="font-display text-lg font-bold leading-tight text-[#141413] dark:text-[#F2EFE9]">
                    {selectedProduct.gbAmount}GB Data Plan
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    {selectedProduct.validity || "Non-Expiry"}
                  </div>
                </div>
                <span className="font-mono text-base font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  GH₵{selectedProduct.price.toFixed(2)}
                </span>
              </div>

              <form onSubmit={handleProceedCheckout} className="space-y-3.5">
                {/* Step 01 / Recipient */}
                <div className="space-y-1">
                  <label className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                    <span>01 / Recipient Phone</span>
                    <span>Ghana SIM</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    maxLength={10}
                    required
                    autoFocus
                    placeholder="0241234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                  />

                  {carrierInfo && (
                    <div className="flex items-center gap-1.5 pt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span>{carrierInfo.label} detected</span>
                    </div>
                  )}
                </div>

                {/* Step 02 / Receipt Email */}
                <div className="space-y-1">
                  <label className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                    <span>02 / Receipt Email</span>
                    <span className="font-normal">Optional</span>
                  </label>
                  <input
                    type="email"
                    placeholder="your-email@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 py-2 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                  />
                </div>

                {checkoutError && (
                  <div className="flex items-start gap-1.5 rounded-md border border-[#B42318]/30 bg-[#B42318]/10 p-2.5 text-xs text-[#B42318] dark:text-[#F06454]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span>{checkoutError}</span>
                  </div>
                )}

                {/* Step 03 / Payment Ledger Breakdown */}
                {(() => {
                  const sellingPesewas = Math.round(selectedProduct.price * 100);
                  const feePesewas = Math.round(sellingPesewas * 0.02);
                  const totalPesewas = sellingPesewas + feePesewas;
                  return (
                    <div className="space-y-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 font-mono text-xs dark:border-[#2E2D28] dark:bg-[#10100E]">
                      <div className="pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                        03 / Payment Summary
                      </div>
                      <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
                        <span>Bundle Price</span>
                        <span className="tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          GH₵{selectedProduct.price.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
                        <span>Processing Fee (2%)</span>
                        <span className="tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          GH₵{(feePesewas / 100).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-2 font-bold text-[#141413] dark:border-[#2E2D28] dark:text-[#F2EFE9]">
                        <span className="text-[11px] uppercase tracking-wider">Total Due</span>
                        <span className="text-sm tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                          GH₵{(totalPesewas / 100).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <button
                  type="submit"
                  disabled={checkingOut}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C84B2A] py-3 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] disabled:opacity-50 dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
                >
                  {checkingOut ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Connecting MoMo...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span className="tabular-nums">
                        Pay GH₵{((Math.round(selectedProduct.price * 100) + Math.round(Math.round(selectedProduct.price * 100) * 0.02)) / 100).toFixed(2)} via MoMo
                      </span>
                    </>
                  )}
                </button>

                <div className="space-y-1 pt-1 text-center">
                  <p className="flex items-center justify-center gap-1 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                    <ShieldCheck className="h-3 w-3 text-[#1F5C45] dark:text-[#4BB089]" strokeWidth={1.75} />
                    <span>256-bit Secure Mobile Money · Instant SIM Credit</span>
                  </p>
                  <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                    MTN MoMo · Telecel Cash · AT Money
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── 7. LEAVE A REVIEW MODAL ───────────────────────────────────────── */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#10100E]/65 backdrop-blur-[2px]"
            onClick={() => setReviewModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-sm space-y-4 rounded-md border border-[#DFDBD2] border-t-2 border-t-[#B8860B] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:border-t-[#D9A626] dark:bg-[#181815]">
            <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
              <h3 className="font-display text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">
                Write a Store Review
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close review modal"
                className="cursor-pointer rounded-sm p-1 text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {reviewSubmitted ? (
              <div className="space-y-2 py-6 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-[#1F5C45] dark:text-[#4BB089]" strokeWidth={1.75} />
                <h4 className="font-display text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">
                  Thank you for your feedback
                </h4>
                <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  {reviewSubmitFeedback || "Your review has been submitted and will appear once approved."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReviewModalOpen(false);
                    setReviewSubmitted(false);
                  }}
                  className="mt-3 cursor-pointer rounded-md bg-[#141413] px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#F2EFE9] dark:bg-[#E2603C] dark:text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                    Rating
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setReviewRating(s)}
                        className="cursor-pointer p-1 transition-transform hover:scale-105"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            s <= reviewRating
                              ? "fill-[#B8860B] text-[#B8860B] dark:fill-[#D9A626] dark:text-[#D9A626]"
                              : "text-[#DFDBD2] dark:text-[#2E2D28]"
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Samuel K."
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
                    Comment
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Share your experience with delivery speed, pricing, etc."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full resize-none rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-xs text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C84B2A] py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] disabled:opacity-60 dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
                >
                  {submittingReview ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    "Submit Review"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
