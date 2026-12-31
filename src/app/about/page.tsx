import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Gauge,
  Layers,
  Radio,
  ShieldCheck,
  Store,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us — okdata.",
  description:
    "Learn about okdata., Ghana's precision data bundle dispatch platform for MTN, Telecel, and AirtelTigo.",
};

const PILLARS = [
  {
    code: "01",
    icon: Zap,
    title: "Instant & Bulk Dispatch",
    body: "Send single bundles with Paystack or wallet checkout, or paste hundreds of orders at once with automatic deduplication and formatting.",
  },
  {
    code: "02",
    icon: ShieldCheck,
    title: "Built-In Safety Checks",
    body: "Automated MTN number verification, prefix validation, and real-time order tracking protect both your wallet balance and your customers.",
  },
  {
    code: "03",
    icon: Store,
    title: "Reseller Storefronts",
    body: "Launch your own branded data storefront in minutes, set your own retail margins, accept Mobile Money checkout, and withdraw profits directly.",
  },
  {
    code: "04",
    icon: Code2,
    title: "Developer-Ready API",
    body: "Connect external apps, WhatsApp bots, or custom websites with our REST API, signed webhooks, request logs, and interactive playground.",
  },
];

export default function AboutPage() {
  return (
    <LegalPageShell
      currentSlug="about"
      title="About okdata."
      badge="Company Profile"
      lastUpdated="Ghana · Est. 2026"
      description="We build dependable, transparent telecom dispatch infrastructure so individuals, agents, and resellers across Ghana can buy and distribute mobile data effortlessly."
    >
      <div className="space-y-9 text-[#5C5A54] dark:text-[#9A968C]">
        {/* Mission */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C84B2A] dark:text-[#E2603C]">
            <span>// Our Mission</span>
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#141413] dark:text-[#F2EFE9]">
            <strong>okdata.</strong> is a precision data bundle dispatch platform built for Ghana&apos;s fast-moving telecom economy. Whether you are topping up a single SIM or fulfilling thousands of orders daily as a subagent, we give you one clean ledger covering{" "}
            <strong>MTN Ghana</strong>, <strong>Telecel Ghana</strong>, and{" "}
            <strong>AT (AirtelTigo iShare &amp; Big Time)</strong>.
          </p>
          <p className="text-sm leading-relaxed">
            Every order, wallet movement, refund, and delivery report is recorded transparently so you never have to guess where your money or bundle went.
          </p>
        </section>

        {/* Key Stats Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-[#DFDBD2] py-6 dark:border-[#2E2D28]">
          {[
            { label: "Networks", value: "3 Carriers", icon: Radio },
            { label: "Dispatch Desk", value: "24/7 Live", icon: Gauge },
            { label: "Wallet Fees", value: "0% Fee", icon: Layers },
            { label: "Payments", value: "PCI-DSS", icon: ShieldCheck },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]"
              >
                <Icon className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C] mb-2" strokeWidth={1.75} />
                <div className="font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                  {stat.value}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </section>

        {/* What We Offer */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            What We Offer
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.code}
                  className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-5 space-y-2 dark:border-[#2E2D28] dark:bg-[#10100E]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                      {item.code}
                    </span>
                    <Icon className="h-4 w-4 text-[#141413] dark:text-[#F2EFE9]" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Commitments */}
        <section className="space-y-3 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Why Agents Choose okdata.
          </h2>
          <ul className="space-y-2.5 text-sm">
            {[
              "Clear wholesale pricing with zero hidden wallet deduction fees.",
              "Fast dispute resolution through our built-in Complaints tracker and proof system.",
              "Instant Mobile Money & Paystack deposits with automated ledger reconciliation.",
              "Installable browser app for Android, iOS, and desktop with one-tap home screen access.",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 mt-0.5 text-[#1F5C45] dark:text-[#52B788]"
                  strokeWidth={2}
                />
                <span className="text-[#141413] dark:text-[#F2EFE9]">{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-5 dark:border-[#2E2D28] dark:bg-[#10100E]">
          <div>
            <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
              Ready to get started?
            </h3>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Create your free account and start dispatching in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/faq"
              className="rounded-md border border-[#DFDBD2] bg-white px-4 py-2 text-xs font-semibold text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] transition-colors"
            >
              Read FAQ
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#C84B2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] transition-colors"
            >
              <span>Create Account</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </LegalPageShell>
  );
}
