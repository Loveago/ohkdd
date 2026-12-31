"use client";

import * as React from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Getting Started",
    question: "How do I create an okdata. account?",
    answer:
      "Click Register, enter your unique username, email, phone number, and a password of at least 8 characters. Once verified, you can log in and start buying or sending data immediately.",
  },
  {
    category: "Getting Started",
    question: "Which networks are supported?",
    answer:
      "okdata. supports MTN Ghana, Telecel Ghana, and AT (AirtelTigo iShare & Big Time). When a carrier is undergoing maintenance, it is temporarily paused inside the dashboard and automatically re-enabled once normal service resumes.",
  },
  {
    category: "Ordering & Delivery",
    question: "How long does data bundle delivery take?",
    answer:
      "Most orders begin processing immediately after payment and deliver within minutes, depending on carrier queue conditions. You can check live delivery speed telemetry right inside your dashboard.",
  },
  {
    category: "Ordering & Delivery",
    question: "What if a recipient does not receive their data bundle?",
    answer:
      "Go to Orders → report the order as Not Received within the active inquiry window (shown on your Complaints page). Our team investigates directly with the carrier and updates your report with resolution status or a wallet refund.",
  },
  {
    category: "Ordering & Delivery",
    question: "Can I send a bundle to a wrong number and get a refund?",
    answer:
      "Delivered bundles sent to a valid but wrong phone number cannot be reversed by telecom carriers. Always double-check the recipient number before confirming payment.",
  },
  {
    category: "Payments & Wallet",
    question: "How do I buy data directly without topping up my wallet?",
    answer:
      "Use the Buy Data page, pick a network and bundle, enter the recipient phone number, and select Paystack at checkout (a 2% Paystack processing fee applies). To pay with zero fees, choose Wallet instead.",
  },
  {
    category: "Payments & Wallet",
    question: "Are there fees when paying from my Wallet?",
    answer:
      "No. Wallet checkout carries 0% extra fee — you only pay the exact package price shown on your dashboard.",
  },
  {
    category: "Payments & Wallet",
    question: "How do I fund my wallet?",
    answer:
      "Visit Wallet & Billing to deposit via Paystack (Mobile Money or card) or submit a supported MoMo Send & Claim transaction reference.",
  },
  {
    category: "Bulk Orders & MTN Verification",
    question: "How do bulk orders work?",
    answer:
      "Open Bulk Order, select your network, and paste lines formatted as PHONE GB (e.g. 0241234567 5gb) or upload an Excel (.xlsx) file. okdata. automatically checks for duplicates and unverified MTN numbers before placing the order.",
  },
  {
    category: "Bulk Orders & MTN Verification",
    question: "Why do I need to verify MTN numbers?",
    answer:
      "MTN verification helps reduce failed deliveries caused by inactive, unregistered, or ineligible SIM numbers. You can verify single numbers or upload up to 50,000 numbers at once via paste, CSV, or Excel on the MTN Verification page.",
  },
  {
    category: "Storefronts & API",
    question: "Can I launch my own branded data storefront?",
    answer:
      "Yes. Apply under Storefront in your dashboard. Once approved, you get a custom store link, configurable retail pricing, automated Mobile Money checkout for your customers, and direct profit withdrawals.",
  },
  {
    category: "Storefronts & API",
    question: "Do you offer a developer API?",
    answer:
      "Yes. Visit Developer API in your dashboard to apply for API credentials, generate keys, test endpoints in the playground, and receive webhook delivery updates.",
  },
  {
    category: "Storefronts & API",
    question: "How do I install okdata. as an app on my phone?",
    answer:
      "Tap the Install App button shown at the bottom of the screen or in your menu. On Android/Chrome it installs in one tap; on iPhone/iPad Safari tap Share → Add to Home Screen.",
  },
];

export function FaqAccordion() {
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("All");
  const [openKey, setOpenKey] = React.useState<string>(FAQ_ITEMS[0].question);

  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(FAQ_ITEMS.map((i) => i.category)))],
    []
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  return (
    <div className="space-y-5">
      {/* Search + Category Pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions (e.g. Paystack, bulk, refund, MTN, app)..."
            className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] pl-9 pr-3 text-sm text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-sm border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                  active
                    ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C]"
                    : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion List */}
      {filtered.length === 0 ? (
        <div className="rounded-md border border-dashed border-[#DFDBD2] p-8 text-center text-sm text-[#5C5A54] dark:border-[#2E2D28] dark:text-[#9A968C]">
          No matching questions found. Try a different keyword or reach out to support below.
        </div>
      ) : (
        <div className="divide-y divide-[#DFDBD2] overflow-hidden rounded-md border border-[#DFDBD2] dark:divide-[#2E2D28] dark:border-[#2E2D28]">
          {filtered.map((item) => {
            const isOpen = openKey === item.question;
            return (
              <div
                key={item.question}
                className="bg-white dark:bg-[#181815]"
              >
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? "" : item.question)}
                  className="flex w-full items-center justify-between gap-4 px-4 sm:px-5 py-4 text-left transition-colors hover:bg-[#F6F4EF] dark:hover:bg-[#10100E] cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#C84B2A] dark:text-[#E2603C] block mb-0.5">
                      {item.category}
                    </span>
                    <span className="font-display text-sm sm:text-[15px] font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#5C5A54] dark:text-[#9A968C] transition-transform",
                      isOpen && "rotate-180 text-[#C84B2A] dark:text-[#E2603C]"
                    )}
                    strokeWidth={1.75}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#DFDBD2]/60 bg-[#F6F4EF]/60 px-4 sm:px-5 py-3.5 text-xs sm:text-sm leading-relaxed text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E]/60 dark:text-[#B5B0A6]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
