"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BrandProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  href?: string;
  variant?: "default" | "dark" | "light";
  taglineClassName?: string;
}

/**
 * okdata. Geometric Signal-Node / Notched-Stamp Mark
 * Open architectural ledger frame (Carbon / Bone) + Signal Vermilion dispatch node.
 */
export function BrandMark({
  className,
  size = "md",
  variant = "default",
}: {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "default" | "dark" | "light";
}) {
  const sizeMap = {
    xs: "h-6 w-6",
    sm: "h-8 w-8 sm:h-9 sm:w-9",
    md: "h-9 w-9 sm:h-10 sm:w-10",
    lg: "h-11 w-11 sm:h-12 sm:w-12",
    xl: "h-14 w-14 sm:h-16 sm:w-16",
  };

  const sizePixels = {
    xs: 24,
    sm: 34,
    md: 38,
    lg: 46,
    xl: 60,
  };

  const px = sizePixels[size];

  const frameClass =
    variant === "dark"
      ? "fill-[#F2EFE9]"
      : variant === "light"
      ? "fill-[#141413]"
      : "fill-[#141413] dark:fill-[#F2EFE9]";

  const signalClass =
    variant === "dark"
      ? "fill-[#E2603C]"
      : variant === "light"
      ? "fill-[#C84B2A]"
      : "fill-[#C84B2A] dark:fill-[#E2603C]";

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center transition-transform hover:scale-[1.03] active:scale-[0.97]",
        sizeMap[size],
        className
      )}
      style={{ width: px, height: px, maxWidth: "100%" }}
      aria-label="okdata."
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        width={px}
        height={px}
        style={{ width: px, height: px, maxWidth: "100%" }}
      >
        {/* Architectural open-corner dispatch stamp frame */}
        <path
          d="M 14 14 H 58 V 28 H 28 V 72 H 72 V 42 H 86 V 86 H 14 Z"
          className={frameClass}
        />
        {/* Signal Vermilion dispatch node */}
        <circle cx="75" cy="25" r="11" className={signalClass} />
      </svg>
    </div>
  );
}

/**
 * Full Horizontal Brand Logo (Signal-Node Mark + "okdata." + "GHANA DATA DISPATCH")
 */
export function BrandLogo({
  className,
  size = "md",
  showTagline = true,
  href,
  variant = "default",
  taglineClassName,
}: BrandProps) {
  const textSize =
    size === "xl"
      ? "text-2xl sm:text-3xl"
      : size === "lg"
      ? "text-xl sm:text-2xl"
      : size === "md"
      ? "text-lg sm:text-xl"
      : size === "xs"
      ? "text-xs sm:text-sm"
      : "text-lg sm:text-xl";

  const taglineSize =
    size === "xl"
      ? "text-[10px]"
      : size === "lg"
      ? "text-[9px]"
      : size === "md"
      ? "text-[8.5px]"
      : size === "xs"
      ? "text-[6.5px]"
      : "text-[6.5px] sm:text-[8px]";

  const primaryWordClass =
    variant === "dark"
      ? "text-[#F2EFE9]"
      : variant === "light"
      ? "text-[#141413]"
      : "text-[#141413] dark:text-[#F2EFE9]";

  const dotClass =
    variant === "dark"
      ? "text-[#E2603C]"
      : variant === "light"
      ? "text-[#C84B2A]"
      : "text-[#C84B2A] dark:text-[#E2603C]";

  const taglineColorClass =
    variant === "dark"
      ? "text-[#9A968C]"
      : variant === "light"
      ? "text-[#5C5A54]"
      : "text-[#5C5A54] dark:text-[#9A968C]";

  const content = (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-2 sm:gap-2.5 select-none",
        className
      )}
    >
      <BrandMark size={size} variant={variant} />
      <div className="flex flex-col justify-center min-w-0">
        <div className="flex items-baseline leading-none">
          <span
            className={cn(
              "font-display font-extrabold tracking-[-0.035em] lowercase",
              primaryWordClass,
              textSize
            )}
          >
            okdata
          </span>
          <span
            className={cn(
              "font-display font-extrabold tracking-tight leading-none",
              dotClass,
              textSize
            )}
          >
            .
          </span>
        </div>
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 font-mono font-medium uppercase tracking-[0.08em] sm:tracking-[0.14em] block truncate max-w-[140px] xs:max-w-[170px] sm:max-w-none leading-none",
              taglineColorClass,
              taglineSize,
              taglineClassName
            )}
          >
            Ghana Data Dispatch
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex transition-opacity hover:opacity-90 active:opacity-80"
      >
        {content}
      </Link>
    );
  }

  return content;
}
