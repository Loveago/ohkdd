"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Menu as MenuIcon,
  X,
  Send,
  ShieldCheck,
  Signal,
  ArrowLeft,
  Megaphone,
  ArrowUpRight,
} from "lucide-react";
import { NetworkLogo } from "./network-logo";
import { NETWORK_BRANDS, networkHref, storeHref } from "./brands";
import { buildWhatsAppLink } from "@/lib/storefront-utils";
import type { NetworkProvider } from "@/lib/types";

export interface StoreChromeProps {
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  whatsapp?: string | null;
  whatsappGroupLink?: string | null;
  email?: string | null;
  location?: string | null;
  contactText?: string | null;
  whatsappLabel?: string | null;
  notice?: string | null;
  networks: NetworkProvider[];
  children: React.ReactNode;
}

function whatsappLink(number: string | null | undefined, text?: string): string | null {
  return buildWhatsAppLink(number, text);
}

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function StoreMark({
  name,
  logoUrl,
  size = "h-9 w-9",
}: {
  name: string;
  logoUrl?: string | null;
  size?: string;
}) {
  return (
    <span
      className={`relative inline-flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#DFDBD2] bg-[#141413] text-[#F2EFE9] dark:border-[#2E2D28] dark:bg-[#22221E]`}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span className="font-mono text-xs font-bold tracking-wider">
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}

export function StoreChrome(props: StoreChromeProps) {
  const {
    name,
    slug,
    description,
    logoUrl,
    whatsapp,
    contactText,
    whatsappLabel,
    notice,
    networks,
    children,
  } = props;
  const pathname = usePathname();
  const isHome = pathname === `/${slug}` || pathname === `/store/${slug}`;

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [promoVisible, setPromoVisible] = React.useState(true);
  const [chatBoxOpen, setChatBoxOpen] = React.useState(false);
  const [chatMessage, setChatMessage] = React.useState("");

  React.useEffect(() => {
    const handleOpen = () => setDrawerOpen(true);
    window.addEventListener("open-store-drawer", handleOpen);
    return () => window.removeEventListener("open-store-drawer", handleOpen);
  }, []);

  const wa = whatsappLink(whatsapp);
  const bannerText = notice?.trim() || "";
  const bannerCopies = bannerText.length > 100 ? 1 : 2;
  const bannerDurationSec = Math.max(
    22,
    Math.round((bannerText.length * bannerCopies + 45) * 0.18)
  );

  return (
    <div className="min-h-screen bg-[#F6F4EF] pb-16 text-[#141413] transition-colors selection:bg-[#C84B2A] selection:text-white dark:bg-[#10100E] dark:text-[#F2EFE9] sm:pb-0">
      {/* Top Dispatch Notice Ticker */}
      {promoVisible && bannerText && (
        <div
          className="banner-container relative z-40 select-none overflow-hidden border-b border-[#2E2D28] bg-[#141413] text-[#F2EFE9] dark:bg-[#181815]"
          role="region"
          aria-label="Store Announcement"
        >
          <div className="relative flex w-full items-center overflow-hidden px-3 py-1.5 sm:py-2">
            <div className="z-10 hidden shrink-0 items-center gap-1.5 border-r border-[#2E2D28] bg-[#141413] pl-1 pr-3 dark:bg-[#181815] sm:flex">
              <span className="h-1.5 w-1.5 rounded-sm bg-[#E2603C]" />
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E2603C]">
                <Megaphone className="h-3 w-3" strokeWidth={1.75} />
                <span>Notice</span>
              </span>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <div
                className="animate-banner-slide flex items-center py-0.5 font-mono text-[11px] font-medium tracking-wide text-[#F2EFE9] sm:text-xs"
                style={{ animationDuration: `${bannerDurationSec}s` }}
              >
                <span className="inline-flex items-center gap-3 px-6">
                  <span className="text-[#E2603C]">—</span>
                  <span>{bannerText}</span>
                  {bannerCopies > 1 && (
                    <>
                      <span className="text-[#9A968C]">/</span>
                      <span className="text-[#E2603C]">—</span>
                      <span>{bannerText}</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            <button
              type="button"
              aria-label="Dismiss banner"
              onClick={() => setPromoVisible(false)}
              className="z-10 ml-2 shrink-0 cursor-pointer rounded-sm p-1 text-[#9A968C] transition-colors hover:text-[#F2EFE9]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      {/* Sub-page Hairline Masthead */}
      {!isHome && (
        <header className="sticky top-0 z-40 border-b border-[#DFDBD2] bg-[#FFFFFF]/95 px-4 backdrop-blur-sm dark:border-[#2E2D28] dark:bg-[#181815]/95">
          <div className="mx-auto flex h-13 max-w-5xl items-center justify-between gap-3">
            <Link
              href={storeHref(slug)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#5C5A54] transition-colors hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Storefront</span>
            </Link>

            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate font-display text-sm font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                {name}
                <span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
              </span>
              <span className="hidden rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C] sm:inline-block">
                okdata
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:hover:bg-[#2E2D28]"
              title="Open Menu"
              aria-label="Open Menu"
            >
              <MenuIcon className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>
      )}

      {/* Main Page Canvas */}
      <main className="relative z-10">{children}</main>

      {/* Editorial Merchant Footer & Trust Bar */}
      <footer className="mt-16 border-t border-[#DFDBD2] bg-[#FFFFFF] px-4 pb-10 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="mx-auto max-w-2xl space-y-6 py-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <StoreMark name={name} logoUrl={logoUrl} size="h-10 w-10" />
              <div>
                <h3 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                  {name}
                </h3>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089]">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Verified okdata Merchant
                </span>
              </div>
            </div>

            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#1F5C45] transition-colors hover:bg-[#1F5C45] hover:text-white dark:border-[#4BB089]/30 dark:bg-[#1F5C45]/20 dark:text-[#4BB089] dark:hover:bg-[#1F5C45] dark:hover:text-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>WhatsApp Support</span>
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
              </a>
            )}
          </div>

          {description && (
            <p className="max-w-lg text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
              {description}
            </p>
          )}

          {/* Trust Bar Strip */}
          <div className="grid grid-cols-3 divide-x divide-[#DFDBD2] rounded-md border border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:divide-[#2E2D28] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]">
            <div className="px-2 py-2.5 text-center sm:px-3">Automated Dispatch</div>
            <div className="px-2 py-2.5 text-center sm:px-3">Secured MoMo</div>
            <div className="px-2 py-2.5 text-center sm:px-3">Ghana Networks</div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-dashed border-[#DFDBD2] pt-4 text-[11px] text-[#5C5A54] dark:border-[#2E2D28] dark:text-[#9A968C] sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
              <span className="font-mono text-[11px]">
                {name} © {new Date().getFullYear()}
              </span>
              <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
              <a
                href="https://wa.me/233240000000"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              >
                <span>Dispatched via</span>
                <span className="font-display font-bold text-[#141413] dark:text-[#F2EFE9]">
                  okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
                </span>
              </a>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-wider">
              <Link
                href={`/terms?from=${encodeURIComponent(slug)}&name=${encodeURIComponent(name)}`}
                className="transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              >
                Terms
              </Link>
              <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
              <Link
                href={`/refund-policy?from=${encodeURIComponent(slug)}&name=${encodeURIComponent(name)}`}
                className="transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              >
                Refunds
              </Link>
              <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
              <Link
                href={`/privacy?from=${encodeURIComponent(slug)}&name=${encodeURIComponent(name)}`}
                className="transition-colors hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              >
                Privacy
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Concierge WhatsApp Widget */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
        {chatBoxOpen && (
          <div
            role="dialog"
            aria-label="Chat with Store Support"
            className="w-80 rounded-md border border-[#DFDBD2] border-t-2 border-t-[#1F5C45] bg-[#FFFFFF] p-4 shadow-sm animate-in fade-in zoom-in-95 dark:border-[#2E2D28] dark:border-t-[#4BB089] dark:bg-[#181815] sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
              <div className="flex items-center gap-2.5">
                <StoreMark name={name} logoUrl={logoUrl} size="h-8 w-8" />
                <div>
                  <h3 className="text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
                    Direct Store Desk
                  </h3>
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#1F5C45] dark:text-[#4BB089]">
                    <span className="h-1.5 w-1.5 rounded-sm bg-[#1F5C45] dark:bg-[#4BB089]" />
                    Online · {name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close chat box"
                onClick={() => setChatBoxOpen(false)}
                className="cursor-pointer rounded-md p-1 text-[#5C5A54] transition-colors hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = chatMessage.trim();
                const target = trimmed ? whatsappLink(whatsapp, trimmed) : wa;
                if (target) {
                  window.open(target, "_blank", "noopener,noreferrer");
                  setChatBoxOpen(false);
                  setChatMessage("");
                }
              }}
              className="mt-3 space-y-3"
            >
              <textarea
                rows={3}
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type your message or order reference..."
                autoFocus
                className="w-full resize-none rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/70 dark:focus:border-[#E2603C]"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Opens WhatsApp
                </span>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1F5C45] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#174736]"
                >
                  <Send className="h-3 w-3" strokeWidth={1.75} />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {wa && (
          <div className="flex items-center gap-2">
            {!chatBoxOpen && (contactText || whatsappLabel) && (
              <button
                type="button"
                onClick={() => setChatBoxOpen(true)}
                className="hidden cursor-pointer items-center rounded-md border border-[#DFDBD2] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-medium text-[#141413] shadow-xs transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] sm:inline-flex"
              >
                {whatsappLabel || contactText}
              </button>
            )}
            <button
              type="button"
              aria-label="Chat on WhatsApp"
              onClick={() => setChatBoxOpen((v) => !v)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#174736] bg-[#1F5C45] text-white shadow-xs transition-colors hover:bg-[#174736]"
            >
              {chatBoxOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <WhatsAppIcon className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-[#10100E]/60 backdrop-blur-[2px] transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-l border-[#DFDBD2] bg-[#FFFFFF] animate-in slide-in-from-right duration-200 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="flex items-center justify-between border-b border-[#DFDBD2] px-5 py-4 dark:border-[#2E2D28]">
              <div className="flex items-center gap-3">
                <StoreMark name={name} logoUrl={logoUrl} size="h-9 w-9" />
                <div>
                  <h2 className="font-display text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">{name}</h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    okdata Merchant
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded-md border border-[#DFDBD2] p-1.5 text-[#5C5A54] transition-colors hover:bg-[#EDEAE2] hover:text-[#141413] dark:border-[#2E2D28] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="space-y-2 p-4">
              <span className="block px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                01 / Navigation
              </span>

              <Link
                href={storeHref(slug)}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 transition-colors hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:hover:border-[#E2603C]"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#C84B2A]/10 text-[#C84B2A] dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
                  <Signal className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">Buy Data Packages</div>
                  <div className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">All Ghana carrier plans</div>
                </div>
              </Link>

              <Link
                href={storeHref(slug, "track")}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 transition-colors hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:hover:border-[#E2603C]"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#B8860B]/10 text-[#8A6406] dark:bg-[#B8860B]/20 dark:text-[#D9A626]">
                  <Clock className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">Track Order Status</div>
                  <div className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">Dispatch receipt lookup</div>
                </div>
              </Link>
            </div>

            <div className="space-y-2 border-t border-dashed border-[#DFDBD2] px-4 py-4 dark:border-[#2E2D28]">
              <span className="block px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                02 / Carrier Networks
              </span>

              <div className="space-y-1.5">
                {networks.map((n) => {
                  const brand = NETWORK_BRANDS[n];
                  return (
                    <Link
                      key={n}
                      href={networkHref(slug, n)}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between rounded-md border border-[#DFDBD2] p-2.5 transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:hover:bg-[#22221E]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`flex h-8 w-8 items-center justify-center overflow-hidden rounded-sm border border-[#141413]/15 ${brand.tile}`}>
                          <NetworkLogo network={n} className="h-full w-full object-contain" />
                        </div>
                        <span className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                          {brand.label}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C]">
                        Open →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-auto border-t border-[#DFDBD2] p-4 dark:border-[#2E2D28]">
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1F5C45] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#174736]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
