"use client";

import Link from "next/link";
import { NetworkLogo } from "./network-logo";
import { NETWORK_BRANDS, networkHref, storeHref } from "./brands";
import type { NetworkProvider } from "@/lib/types";

/**
 * Architectural circular telecom carrier dial. Concentric hairline rings rotate
 * smoothly via CSS while each carrier tile counter-rotates to remain upright.
 * Tiles link directly to each network's bundle sheet. Pauses on hover/focus and
 * respects prefers-reduced-motion.
 */
export function NetworkWheel({
  slug,
  storeName,
  networks,
}: {
  slug: string;
  storeName: string;
  networks: NetworkProvider[];
}) {
  const count = networks.length;
  if (count === 0) return null;

  return (
    <div className="wheel-wrap relative mx-auto aspect-square w-[88%] max-w-[320px] md:w-full md:max-w-md">
      {/* Hairline dial rings */}
      <div className="pointer-events-none absolute inset-0 rounded-full border border-[#DFDBD2] dark:border-[#2E2D28]" />
      <div className="pointer-events-none absolute inset-8 rounded-full border border-dashed border-[#C84B2A]/35 dark:border-[#E2603C]/30" />
      <div className="pointer-events-none absolute inset-16 rounded-full border border-[#DFDBD2] dark:border-[#2E2D28]" />

      {/* Cardinal crosshair ticks */}
      <span className="pointer-events-none absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2 bg-[#C84B2A] dark:bg-[#E2603C]" />
      <span className="pointer-events-none absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-[#C84B2A] dark:bg-[#E2603C]" />
      <span className="pointer-events-none absolute left-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-[#C84B2A] dark:bg-[#E2603C]" />
      <span className="pointer-events-none absolute right-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-[#C84B2A] dark:bg-[#E2603C]" />

      {/* Rotating orbit of clickable carrier tiles */}
      <div className="wheel-spin pointer-events-none absolute inset-4 md:inset-5">
        {networks.map((network, i) => {
          const angle = (360 / count) * i;
          return (
            <div
              key={network}
              className="pointer-events-none absolute inset-0"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <Link
                href={networkHref(slug, network)}
                aria-label={`Shop ${NETWORK_BRANDS[network].label} bundles`}
                className="pointer-events-auto absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
              >
                <span className="block" style={{ transform: `rotate(${-angle}deg)` }}>
                  <span className="wheel-counter block">
                    <span
                      className={`block h-12 w-12 md:h-14 md:w-14 overflow-hidden rounded-md border border-[#141413]/20 dark:border-[#F2EFE9]/20 transition-transform hover:scale-105 ${NETWORK_BRANDS[network].tile}`}
                    >
                      <NetworkLogo network={network} className="h-full w-full" />
                    </span>
                  </span>
                </span>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Center Kiosk Hub */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <Link
          href={storeHref(slug)}
          className="pointer-events-auto flex flex-col items-center gap-1 rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] px-7 py-4 text-center transition-colors hover:bg-[#EDEAE2]/60 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815] dark:hover:bg-[#22221E] md:px-9 md:py-5"
        >
          <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[#5C5A54] dark:text-[#9A968C]">
            Carrier Kiosk
          </span>
          <span className="max-w-[180px] truncate font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] md:text-lg">
            {storeName}
            <span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C]">
            Select Carrier →
          </span>
        </Link>
      </div>
    </div>
  );
}
