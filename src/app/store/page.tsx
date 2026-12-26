import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Search, ShieldCheck, Store, Zap, Radio } from "lucide-react";

export const metadata: Metadata = {
  title: "Storefront Directory | okdata",
  description:
    "Look up a verified okdata merchant storefront to purchase instant MTN, Telecel, and AirtelTigo data bundles.",
  icons: {
    icon: [
      { url: "/store/icon.svg", type: "image/svg+xml" },
      { url: "/store/favicon.ico", sizes: "any" },
      { url: "/store/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/store/apple-icon.svg", type: "image/svg+xml" },
      { url: "/store/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default async function StorefrontIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const params = await searchParams;
  const rawSlug = typeof params.slug === "string" ? params.slug.trim().toLowerCase() : "";
  const cleanSlug = rawSlug.replace(/[^a-z0-9-]/g, "");

  if (cleanSlug) {
    redirect(`/store/${cleanSlug}`);
  }

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#F6F4EF] px-4 py-8 text-[#141413] selection:bg-[#C84B2A] selection:text-white dark:bg-[#10100E] dark:text-[#F2EFE9] sm:px-6">
      {/* Hairline Masthead */}
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between border-b border-[#DFDBD2] pb-5 dark:border-[#2E2D28]">
        <Link href="/store" className="group inline-flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#141413] text-[#F2EFE9] dark:bg-[#F2EFE9] dark:text-[#141413]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2.2" />
              <rect x="13" y="4" width="7" height="7" fill="#C84B2A" />
              <circle cx="9.5" cy="14.5" r="2.2" fill="currentColor" />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
            </span>
            <span className="mt-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-[#5C5A54] dark:text-[#9A968C]">
              Ghana Data Dispatch
            </span>
          </div>
        </Link>

        <Link
          href="/login"
          className="rounded-md border border-[#DFDBD2] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
        >
          Merchant Login
        </Link>
      </header>

      {/* Main Directory Lookup Sheet */}
      <div className="mx-auto w-full max-w-2xl space-y-8 py-10 sm:py-14">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#E2603C]">
            <Store className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Storefront Directory</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] sm:text-4xl">
            Find an okdata Storefront<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            Enter a merchant&apos;s store handle to browse non-expiry MTN, Telecel, and AirtelTigo data bundles or track an existing dispatch.
          </p>
        </div>

        {/* Lookup Form */}
        <section className="space-y-4 rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815] sm:p-6">
          <form method="GET" action="/store" className="space-y-3">
            <label
              htmlFor="store-slug-input"
              className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]"
            >
              01 / Storefront Handle
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex flex-1 items-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] transition-colors focus-within:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:focus-within:border-[#E2603C]">
                <span className="shrink-0 select-none pl-3 pr-1 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  /store/
                </span>
                <input
                  id="store-slug-input"
                  name="slug"
                  type="text"
                  required
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="merchant-name"
                  className="w-full bg-transparent py-2.5 pr-3 font-mono text-sm text-[#141413] placeholder:text-[#5C5A54]/60 focus:outline-none dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/50"
                />
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C84B2A] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
              >
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Open Kiosk</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Lowercase letters, numbers, and hyphens (e.g.{" "}
              <span className="text-[#141413] dark:text-[#F2EFE9]">accra-data</span>).
            </p>
          </form>
        </section>

        {/* Highlights Ledger */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-[#C84B2A]/10 text-[#C84B2A] dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
              <Zap className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <h2 className="font-display text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
              Automated Dispatch
            </h2>
            <p className="text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
              Direct SIM crediting across MTN, Telecel, and AirtelTigo networks.
            </p>
          </div>

          <div className="space-y-1.5 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-[#B8860B]/10 text-[#8A6406] dark:bg-[#B8860B]/20 dark:text-[#D9A626]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <h2 className="font-display text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
              Verified MoMo
            </h2>
            <p className="text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
              Instant Paystack MoMo clearing with 256-bit encrypted checkout.
            </p>
          </div>

          <div className="space-y-1.5 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-[#1F5C45]/10 text-[#1F5C45] dark:bg-[#1F5C45]/20 dark:text-[#4BB089]">
              <Radio className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <h2 className="font-display text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
              Live Order Receipts
            </h2>
            <p className="text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
              Track every bundle delivery in real time by phone or reference ID.
            </p>
          </div>
        </section>

        {/* Merchant CTA */}
        <div className="flex flex-col items-center justify-between gap-3 rounded-md border border-dashed border-[#DFDBD2] bg-[#EDEAE2] px-5 py-4 dark:border-[#2E2D28] dark:bg-[#22221E] sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="font-display text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
              Want to launch your own carrier kiosk?
            </p>
            <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Create an okdata merchant account and start dispatching in minutes.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#141413] bg-[#141413] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F2EFE9] transition-colors hover:bg-[#C84B2A] hover:border-[#C84B2A] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white dark:hover:bg-[#C84B2A]"
          >
            <span>Open Storefront</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="mx-auto w-full max-w-2xl border-t border-[#DFDBD2] pt-5 font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:text-[#9A968C]">
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <span>
            okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Storefronts © {new Date().getFullYear()}
          </span>
          <div className="flex items-center gap-3">
            <Link href="/terms" className="transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]">
              Terms
            </Link>
            <span>/</span>
            <Link href="/refund-policy" className="transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]">
              Refunds
            </Link>
            <span>/</span>
            <Link href="/privacy" className="transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
