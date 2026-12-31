"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import {
  FileText,
  ShieldCheck,
  RotateCcw,
  Printer,
  ChevronRight,
  Mail,
  Phone,
  Clock,
  ArrowRight,
  ArrowLeft,
  Store,
  Info,
  HelpCircle,
  Star,
} from "lucide-react";

type ShellSlug = "about" | "faq" | "reviews" | "terms" | "refund-policy" | "privacy";

interface LegalPageShellProps {
  currentSlug: ShellSlug;
  title: string;
  badge: string;
  lastUpdated: string;
  description: string;
  children: React.ReactNode;
}

const LEGAL_TABS = [
  {
    slug: "about" as const,
    code: "INFO-01",
    href: "/about",
    label: "About Us",
    icon: Info,
  },
  {
    slug: "faq" as const,
    code: "INFO-02",
    href: "/faq",
    label: "FAQ",
    icon: HelpCircle,
  },
  {
    slug: "reviews" as const,
    code: "INFO-03",
    href: "/reviews",
    label: "Reviews",
    icon: Star,
  },
  {
    slug: "terms" as const,
    code: "DOC-01",
    href: "/terms",
    label: "Terms of Service",
    icon: FileText,
  },
  {
    slug: "refund-policy" as const,
    code: "DOC-02",
    href: "/refund-policy",
    label: "Refund Policy",
    icon: RotateCcw,
  },
  {
    slug: "privacy" as const,
    code: "DOC-03",
    href: "/privacy",
    label: "Privacy Policy",
    icon: ShieldCheck,
  },
];

function OriginStorefrontHeader() {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  if (!fromSlug) {
    return (
      <Link
        href="/store"
        className="rounded-md border border-[#DFDBD2] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] transition-colors"
      >
        Stores
      </Link>
    );
  }

  const returnUrl = `/${fromSlug}`;

  return (
    <Link
      href={returnUrl}
      className="inline-flex items-center gap-1.5 rounded-md border border-brand-500/35 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100 dark:text-brand-300 dark:border-brand-400/35 dark:bg-brand-950/50 transition-colors"
    >
      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
      <span>Back to {storeName || fromSlug}</span>
    </Link>
  );
}

function OriginStorefrontBanner() {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  if (!fromSlug) return null;
  const returnUrl = `/${fromSlug}`;

  return (
    <div className="border-b border-brand-500/25 bg-[#FDF3EF] px-4 py-2.5 text-xs text-[#141413] dark:border-brand-400/25 dark:bg-[#2C0E07]/40 dark:text-[#F2EFE9]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-brand-500 dark:text-brand-400 shrink-0" strokeWidth={1.75} />
          <span>
            Viewing customer policies for <strong>{storeName || fromSlug}</strong> storefront.
          </span>
        </div>
        <Link
          href={returnUrl}
          className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline dark:text-brand-400 shrink-0"
        >
          <span>Return to Storefront</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}

function OriginStorefrontTabs({
  currentSlug,
}: {
  currentSlug: ShellSlug;
}) {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  const querySuffix = fromSlug
    ? `?from=${encodeURIComponent(fromSlug)}${storeName ? `&name=${encodeURIComponent(storeName)}` : ""}`
    : "";

  return (
    <div className="border-t border-[#DFDBD2] bg-[#EDEAE2]/60 dark:border-[#2E2D28] dark:bg-[#141413]/70">
      <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8 no-scrollbar">
        {LEGAL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentSlug === tab.slug;
          return (
            <Link
              key={tab.slug}
              href={`${tab.href}${querySuffix}`}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? "border-brand-500 text-[#141413] dark:border-brand-400 dark:text-[#F2EFE9]"
                  : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{tab.label}</span>
              <span className="hidden sm:inline font-mono text-[10px] tracking-[0.08em] text-[#5C5A54]/80 dark:text-[#9A968C]/80">
                {tab.code}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function OriginStorefrontCtaCard() {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  if (!fromSlug) return null;
  const returnUrl = `/${fromSlug}`;

  return (
    <div className="mt-6 rounded-md border border-[#DFDBD2] border-t-2 border-t-brand-500 bg-white p-6 sm:p-8 text-center space-y-3 dark:border-[#2E2D28] dark:border-t-brand-400 dark:bg-[#181815]">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-[#EDEAE2] text-brand-500 dark:bg-[#22221E] dark:text-brand-400 border border-[#DFDBD2] dark:border-[#2E2D28]">
        <Store className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <div>
        <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
          Ready to purchase from {storeName || fromSlug}?
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-[#5C5A54] dark:text-[#9A968C] max-w-md mx-auto">
          Return to the storefront anytime to pick your data package and complete your instant Mobile Money checkout.
        </p>
      </div>
      <div className="pt-2 flex justify-center">
        <Link
          href={returnUrl}
          className="inline-flex items-center gap-2 rounded-md bg-brand-500 px-5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-brand-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>Back to {storeName || fromSlug} Storefront</span>
        </Link>
      </div>
    </div>
  );
}

export function LegalPageShell({
  currentSlug,
  title,
  badge,
  lastUpdated,
  description,
  children,
}: LegalPageShellProps) {
  const activeTab = LEGAL_TABS.find((tab) => tab.slug === currentSlug) ?? LEGAL_TABS[0];

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141413] dark:bg-[#10100E] dark:text-[#F2EFE9] flex flex-col justify-between selection:bg-brand-500 selection:text-white">
      {/* Sticky Editorial Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#DFDBD2] bg-[#F6F4EF]/95 backdrop-blur-sm dark:border-[#2E2D28] dark:bg-[#10100E]/95 print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <Link href="/store" className="flex items-center gap-2">
              <BrandLogo size="sm" showTagline={true} />
            </Link>
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="text-[#141413] dark:text-[#F2EFE9]">
                {currentSlug === "about" || currentSlug === "faq" || currentSlug === "reviews"
                  ? "Company & Info"
                  : "Legal & Compliance"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] transition-colors cursor-pointer"
              title="Print document"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Print</span>
            </button>
            <Suspense fallback={null}>
              <OriginStorefrontHeader />
            </Suspense>
            <Link
              href="/login"
              className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#DFDBD2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:hover:bg-[#2E2D28] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-flex rounded-md bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600 transition-colors"
            >
              Register
            </Link>
          </div>
        </div>

        {/* Policy Tab Switcher */}
        <Suspense fallback={null}>
          <OriginStorefrontTabs currentSlug={currentSlug} />
        </Suspense>
      </header>

      {/* Origin Storefront Banner if navigated from a storefront */}
      <Suspense fallback={null}>
        <OriginStorefrontBanner />
      </Suspense>

      {/* Editorial Document Masthead */}
      <div className="relative z-10 border-b border-[#DFDBD2] bg-white px-4 py-10 sm:px-6 lg:px-8 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#141413] bg-[#141413] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2EFE9] dark:border-[#F2EFE9] dark:bg-[#F2EFE9] dark:text-[#141413]">
              {activeTab.code}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-brand-500/30 bg-[#FDF3EF] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-brand-600 dark:border-brand-400/30 dark:bg-[#2C0E07]/40 dark:text-brand-300">
              <ShieldCheck className="h-3 w-3" strokeWidth={1.75} />
              {badge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]">
              <Clock className="h-3 w-3 text-[#B8860B]" strokeWidth={1.75} />
              {lastUpdated}
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#141413] sm:text-4xl lg:text-[2.75rem] leading-[1.08] dark:text-[#F2EFE9]">
            {title}
          </h1>

          <p className="mt-3 text-sm sm:text-[15px] text-[#5C5A54] leading-relaxed max-w-3xl dark:text-[#9A968C]">
            {description}
          </p>
        </div>
      </div>

      {/* Document Content Sheet */}
      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <article className="overflow-hidden rounded-md border border-[#DFDBD2] border-t-2 border-t-[#141413] bg-white p-6 sm:p-10 dark:border-[#2E2D28] dark:border-t-[#F2EFE9] dark:bg-[#181815]">
          {children}
        </article>

        {/* Quick Contact & Escalation Sheet */}
        <div className="mt-6 rounded-md border border-[#DFDBD2] border-t-2 border-t-brand-500 bg-white p-6 sm:p-7 dark:border-[#2E2D28] dark:border-t-brand-400 dark:bg-[#181815]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-500 dark:text-brand-400">
                // Support Desk
              </p>
              <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                Need Assistance or Legal Clarification?
              </h3>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Active daily from 5:00 AM to 11:59 PM GMT (Monday – Sunday).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="mailto:support@ohkdata.com"
                className="inline-flex items-center gap-1.5 rounded-md bg-brand-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-600 transition-colors"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>support@ohkdata.com</span>
              </a>
              <a
                href="https://wa.me/233240000000"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 py-2 text-xs font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                <span className="font-mono tabular-nums">0240000000</span>
              </a>
            </div>
          </div>
        </div>

        {/* Return to Origin Storefront CTA Card */}
        <Suspense fallback={null}>
          <OriginStorefrontCtaCard />
        </Suspense>
      </main>

      {/* Editorial Footer */}
      <footer className="relative z-10 border-t border-[#DFDBD2] bg-white px-4 py-7 sm:px-6 lg:px-8 text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] print:hidden">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-display font-bold text-[#141413] dark:text-[#F2EFE9]">
              okdata<span className="text-brand-500 dark:text-brand-400">.</span>
            </span>
            <span className="font-mono text-[11px]">© 2026</span>
            <span>·</span>
            <a
              href="https://wa.me/233240000000"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
            >
              Powered by{" "}
              <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                okdata
              </span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 font-mono text-[11px]">
            <Link
              href="/about"
              className={`hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors ${
                currentSlug === "about"
                  ? "font-semibold text-brand-500 dark:text-brand-400"
                  : ""
              }`}
            >
              About
            </Link>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <Link
              href="/faq"
              className={`hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors ${
                currentSlug === "faq"
                  ? "font-semibold text-brand-500 dark:text-brand-400"
                  : ""
              }`}
            >
              FAQ
            </Link>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <Link
              href="/reviews"
              className={`hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors ${
                currentSlug === "reviews"
                  ? "font-semibold text-brand-500 dark:text-brand-400"
                  : ""
              }`}
            >
              Reviews
            </Link>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <Link
              href="/terms"
              className={`hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors ${
                currentSlug === "terms"
                  ? "font-semibold text-brand-500 dark:text-brand-400"
                  : ""
              }`}
            >
              Terms
            </Link>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <Link
              href="/refund-policy"
              className={`hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors ${
                currentSlug === "refund-policy"
                  ? "font-semibold text-brand-500 dark:text-brand-400"
                  : ""
              }`}
            >
              Refunds
            </Link>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <Link
              href="/privacy"
              className={`hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors ${
                currentSlug === "privacy"
                  ? "font-semibold text-brand-500 dark:text-brand-400"
                  : ""
              }`}
            >
              Privacy
            </Link>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#1F5C45] dark:text-[#52B788]">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
              Paystack PCI-DSS
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
