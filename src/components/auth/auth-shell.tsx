import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ShieldCheck } from "lucide-react";

const CARRIER_LEDGER = [
  {
    name: "MTN Ghana",
    code: "MTN",
    route: "DIRECT",
    status: "NOMINAL",
    uptime: "99.9%",
    dotClass: "bg-[#D4A017]",
  },
  {
    name: "Telecel Ghana",
    code: "TLC",
    route: "DIRECT",
    status: "NOMINAL",
    uptime: "99.8%",
    dotClass: "bg-[#C84B2A]",
  },
  {
    name: "AT Ghana",
    code: "ATG",
    route: "DIRECT",
    status: "NOMINAL",
    uptime: "99.7%",
    dotClass: "bg-[#52B788]",
  },
];

const DISPATCH_METRICS = [
  { value: "03", label: "Active Carriers" },
  { value: "GHS", label: "MoMo & Paystack" },
  { value: "24/7", label: "Switch Queue" },
];

export function AuthShell({
  title,
  subtitle,
  eyebrow = "ACCESS // CONSOLE",
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#10100E] text-[#141413] dark:text-[#F2EFE9] flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Main Editorial Two-Column Dispatch Sheet */}
      <div className="flex-1 grid lg:grid-cols-12">
        {/* Left Panel: Warm Dark Charcoal Dispatch Manifest */}
        <aside className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-[#141413] text-[#F2EFE9] border-r border-[#2E2D28] p-10 xl:p-14 overflow-hidden">
          {/* Subtle architectural hairline grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(242, 239, 233, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(242, 239, 233, 0.045) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />

          {/* Top Masthead */}
          <div className="relative z-10 flex items-center justify-between border-b border-[#2E2D28] pb-6">
            <BrandLogo size="md" href="/store" showTagline={true} variant="dark" />
            <span className="inline-flex items-center gap-2 rounded-sm border border-[#2E2D28] bg-[#181815] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2EFE9]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3DA37A]" />
              Switch Online
            </span>
          </div>

          {/* Center Editorial Block & Carrier Dispatch Ledger */}
          <div className="relative z-10 my-auto max-w-xl space-y-10 py-10">
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand-400">
                // Ghana Data Dispatch
              </p>
              <h1 className="font-display text-4xl xl:text-[3.25rem] font-bold tracking-[-0.03em] text-[#F2EFE9] leading-[1.06]">
                Precision carrier dispatch for modern resellers.
              </h1>
              <p className="text-sm xl:text-[15px] text-[#9A968C] leading-relaxed max-w-lg">
                Route non-expiry data bundles across Ghana&apos;s major mobile networks with automated MoMo reconciliation, API dispatch, and branded merchant storefronts.
              </p>
            </div>

            {/* Monospace Carrier Dispatch Status Ledger */}
            <div className="rounded-md border border-[#2E2D28] bg-[#181815] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#2E2D28] bg-[#1D1D19] px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A968C]">
                  Carrier Dispatch Ledger
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#52B788]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3DA37A]" />
                  All Lines Nominal
                </span>
              </div>

              <div className="grid grid-cols-12 border-b border-[#2E2D28] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A776F]">
                <span className="col-span-5">Carrier</span>
                <span className="col-span-3">Route</span>
                <span className="col-span-2">Status</span>
                <span className="col-span-2 text-right">SLA</span>
              </div>

              <div className="divide-y divide-[#2E2D28]">
                {CARRIER_LEDGER.map((carrier) => (
                  <div
                    key={carrier.code}
                    className="grid grid-cols-12 items-center px-4 py-3 font-mono text-xs"
                  >
                    <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${carrier.dotClass}`} />
                      <span className="font-sans text-[13px] font-medium text-[#F2EFE9] truncate">
                        {carrier.name}
                      </span>
                      <span className="rounded-sm border border-[#2E2D28] bg-[#10100E] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#9A968C]">
                        {carrier.code}
                      </span>
                    </div>
                    <span className="col-span-3 text-[11px] tracking-[0.08em] text-[#9A968C]">
                      {carrier.route}
                    </span>
                    <span className="col-span-2 text-[10px] tracking-[0.08em] text-[#52B788]">
                      {carrier.status}
                    </span>
                    <span className="col-span-2 text-right tabular-nums text-[12px] font-medium text-[#F2EFE9]">
                      {carrier.uptime}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hard-Ruled Architectural Metrics */}
            <div className="grid grid-cols-3 border-y border-[#2E2D28] divide-x divide-[#2E2D28]">
              {DISPATCH_METRICS.map((metric) => (
                <div key={metric.label} className="py-4 px-4 first:pl-0 last:pr-0">
                  <p className="font-mono text-xl xl:text-2xl font-medium tabular-nums tracking-tight text-[#F2EFE9]">
                    {metric.value}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A968C]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Left Panel Bottom Rule */}
          <div className="relative z-10 flex items-center justify-between border-t border-[#2E2D28] pt-5 font-mono text-[11px] text-[#9A968C]">
            <span>
              okdata<span className="text-brand-400">.</span> · Ghana Data Dispatch
            </span>
            <span className="uppercase tracking-[0.12em] tabular-nums">ACC / GMT+0</span>
          </div>
        </aside>

        {/* Right Panel: Ruled Form Sheet */}
        <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between p-5 sm:p-8 lg:p-10 xl:p-12">
          {/* Mobile Brand Header */}
          <div className="flex items-center justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4 lg:hidden mb-6">
            <BrandLogo size="sm" href="/store" showTagline={true} />
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5A54] dark:text-[#9A968C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#52B788]" />
              Live
            </span>
          </div>

          {/* Centered Hairline Form Sheet */}
          <div className="my-auto mx-auto w-full max-w-[420px]">
            <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-brand-500 dark:border-t-brand-400 bg-white dark:bg-[#181815] p-6 sm:p-8">
              <div className="mb-6 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-500 dark:text-brand-400 mb-2">
                  {eyebrow}
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1.5 text-[13px] text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </div>
          </div>

          {/* Editorial Footer Bar */}
          <footer className="mt-8 pt-4 border-t border-[#DFDBD2] dark:border-[#2E2D28] flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
            <a
              href="https://wa.me/233507904981"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
            >
              Powered by{" "}
              <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                okdata
              </span>
            </a>
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-[10px] uppercase tracking-[0.06em]">
              <Link
                href="/terms"
                className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
              >
                Terms
              </Link>
              <Link
                href="/refund-policy"
                className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
              >
                Refunds
              </Link>
              <Link
                href="/privacy"
                className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/store"
                className="hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors"
              >
                Stores
              </Link>
              <span className="inline-flex items-center gap-1 text-[#1F5C45] dark:text-[#52B788]">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                Paystack
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function AuthFooterLink({
  href,
  prompt,
  cta,
}: {
  href: string;
  prompt: string;
  cta: string;
}) {
  return (
    <p className="mt-6 border-t border-[#DFDBD2] dark:border-[#2E2D28] pt-4 text-center text-xs text-[#5C5A54] dark:text-[#9A968C]">
      {prompt}{" "}
      <Link
        href={href}
        className="font-semibold text-brand-500 hover:text-brand-600 dark:text-brand-400 dark:hover:text-brand-300 underline-offset-4 hover:underline transition-colors"
      >
        {cta}
      </Link>
    </p>
  );
}
