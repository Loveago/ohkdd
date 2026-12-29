"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Loader2, ShieldBan, Trash2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  isHeaderLine,
  normalizeTextNumbers,
  parseOrderLine,
  type OrderParsePackage,
} from "@/lib/order-parse";
import { getNetworkFromGhanaPhone } from "@/lib/phone-utils";
import type { Line } from "@/components/send/queue-list";

export type LineStatus =
  | "blank"
  | "header"
  | "verified"
  | "checking"
  | "unverified"
  | "duplicate"
  | "mismatch_blocked"
  | "mismatch_warn"
  | "invalid";

export interface AnalyzedLine {
  raw: string;
  status: LineStatus;
  parsed: Line | null;
  detectedNetwork: "MTN" | "TELECEL" | "AIRTELTIGO" | null;
  reason?: string;
}

function baseNetworkOf(net: string): "MTN" | "TELECEL" | "AIRTELTIGO" {
  const upper = net.toUpperCase();
  if (upper.startsWith("TELECEL")) return "TELECEL";
  if (upper.startsWith("AIRTELTIGO")) return "AIRTELTIGO";
  return "MTN";
}

function displayNet(net: "MTN" | "TELECEL" | "AIRTELTIGO"): string {
  if (net === "TELECEL") return "Telecel";
  if (net === "AIRTELTIGO") return "AirtelTigo";
  return "MTN";
}

export function analyzeBulkLines(
  text: string,
  packages: OrderParsePackage[],
  selectedNetwork: string,
  activeBaseNetworks: Set<string>,
  verificationMap: Record<string, "verified" | "unverified">,
  mtnVerifyEnabled: boolean
): AnalyzedLine[] {
  if (!text) return [];
  const rawLines = text.split(/\r?\n/);
  const selectedBase = baseNetworkOf(selectedNetwork);
  const seenPhones = new Set<string>();

  return rawLines.map((raw) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { raw, status: "blank", parsed: null, detectedNetwork: null };
    }
    if (isHeaderLine(trimmed)) {
      return { raw, status: "header", parsed: null, detectedNetwork: null };
    }

    const parsed = parseOrderLine(trimmed, packages, selectedNetwork);
    if (!parsed) {
      return {
        raw,
        status: "invalid",
        parsed: null,
        detectedNetwork: null,
        reason: "Invalid format or unavailable GB package",
      };
    }

    const detected = getNetworkFromGhanaPhone(parsed.phoneNumber);

    // Detect network mismatch (e.g., MTN prefix pasted onto AirtelTigo while MTN is off)
    if (detected && detected !== selectedBase) {
      const detectedIsOff = activeBaseNetworks.size > 0 && !activeBaseNetworks.has(detected);
      if (detectedIsOff) {
        return {
          raw,
          status: "mismatch_blocked",
          parsed,
          detectedNetwork: detected,
          reason: `${displayNet(detected)} is currently OFF — cannot place on ${displayNet(selectedBase)}`,
        };
      }
      if (seenPhones.has(parsed.phoneNumber)) {
        return {
          raw,
          status: "duplicate",
          parsed,
          detectedNetwork: detected,
          reason: "Duplicate phone number",
        };
      }
      seenPhones.add(parsed.phoneNumber);
      return {
        raw,
        status: "mismatch_warn",
        parsed,
        detectedNetwork: detected,
        reason: `Looks like ${displayNet(detected)} number (selected: ${displayNet(selectedBase)})`,
      };
    }

    if (seenPhones.has(parsed.phoneNumber)) {
      return {
        raw,
        status: "duplicate",
        parsed,
        detectedNetwork: detected,
        reason: "Duplicate phone number",
      };
    }
    seenPhones.add(parsed.phoneNumber);

    // Live verification status for MTN numbers
    if (selectedBase === "MTN" && mtnVerifyEnabled) {
      const v = verificationMap[parsed.phoneNumber];
      if (v === "unverified") {
        return {
          raw,
          status: "unverified",
          parsed,
          detectedNetwork: detected,
          reason: "Unverified MTN number",
        };
      }
      if (v === "verified") {
        return {
          raw,
          status: "verified",
          parsed,
          detectedNetwork: detected,
        };
      }
      return {
        raw,
        status: "checking",
        parsed,
        detectedNetwork: detected,
      };
    }

    return {
      raw,
      status: "verified",
      parsed,
      detectedNetwork: detected,
    };
  });
}

interface HighlightedBulkEditorProps {
  value: string;
  onChange: (next: string) => void;
  analyzed: AnalyzedLine[];
  disabled?: boolean;
  placeholder?: string;
  checkingVerification?: boolean;
  onRemoveByStatuses: (statuses: LineStatus[]) => void;
  onClear: () => void;
}

export function HighlightedBulkEditor({
  value,
  onChange,
  analyzed,
  disabled = false,
  placeholder,
  checkingVerification = false,
  onRemoveByStatuses,
  onClear,
}: HighlightedBulkEditorProps) {
  const backdropRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const syncScroll = () => {
    if (!backdropRef.current || !textareaRef.current) return;
    backdropRef.current.scrollTop = textareaRef.current.scrollTop;
    backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
  };

  const counts = React.useMemo(() => {
    let verified = 0;
    let unverified = 0;
    let duplicate = 0;
    let mismatchBlocked = 0;
    let mismatchWarn = 0;
    let invalid = 0;
    for (const l of analyzed) {
      if (l.status === "verified") verified++;
      else if (l.status === "unverified") unverified++;
      else if (l.status === "duplicate") duplicate++;
      else if (l.status === "mismatch_blocked") mismatchBlocked++;
      else if (l.status === "mismatch_warn") mismatchWarn++;
      else if (l.status === "invalid") invalid++;
    }
    return { verified, unverified, duplicate, mismatchBlocked, mismatchWarn, invalid };
  }, [analyzed]);

  const hasContent = value.trim().length > 0;

  const lineBg = (status: LineStatus) => {
    switch (status) {
      case "verified":
        return "bg-[#16A34A]/15 text-[#14532D] dark:bg-[#22C55E]/20 dark:text-[#4ADE80]";
      case "unverified":
        return "bg-[#F97316]/20 text-[#9A3412] dark:bg-[#F97316]/25 dark:text-[#FDBA74]";
      case "duplicate":
        return "bg-[#EAB308]/20 text-[#854D0E] dark:bg-[#EAB308]/25 dark:text-[#FDE047]";
      case "mismatch_blocked":
        return "bg-[#DC2626]/20 text-[#991B1B] dark:bg-[#EF4444]/30 dark:text-[#FCA5A5]";
      case "mismatch_warn":
        return "bg-[#EAB308]/15 text-[#854D0E] dark:bg-[#EAB308]/20 dark:text-[#FDE047]";
      case "invalid":
        return "bg-[#DC2626]/15 text-[#991B1B] dark:bg-[#EF4444]/20 dark:text-[#FCA5A5]";
      case "checking":
        return "bg-[#EDEAE2]/80 text-[#5C5A54] dark:bg-[#2E2D28]/70 dark:text-[#9A968C]";
      case "header":
        return "text-[#5C5A54]/70 dark:text-[#9A968C]/70 italic";
      default:
        return "text-transparent";
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-[#DFDBD2] bg-[#F6F4EF] transition-colors focus-within:border-[#C84B2A] focus-within:bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#10100E] dark:focus-within:border-[#E2603C] dark:focus-within:bg-[#10100E]",
        disabled && "opacity-60"
      )}
    >
      {/* Synchronized Highlighted Backdrop + Transparent Textarea */}
      <div className="relative min-h-[200px] w-full">
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-auto whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs sm:text-sm leading-6 tabular-nums"
        >
          {hasContent &&
            analyzed.map((line, i) => (
              <div
                key={i}
                className={cn("min-h-[1.5rem] rounded-[3px] px-1 -mx-1", lineBg(line.status))}
              >
                {line.raw || "\u200b"}
              </div>
            ))}
        </div>

        <textarea
          ref={textareaRef}
          rows={8}
          value={value}
          disabled={disabled}
          spellCheck={false}
          placeholder={placeholder}
          onScroll={syncScroll}
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => {
            if (disabled) {
              e.preventDefault();
              return;
            }
            const pasted = e.clipboardData?.getData("text");
            if (pasted) {
              e.preventDefault();
              const converted = normalizeTextNumbers(pasted);
              const target = e.currentTarget;
              const start = target.selectionStart ?? 0;
              const end = target.selectionEnd ?? 0;
              const val = target.value;
              onChange(val.slice(0, start) + converted + val.slice(end));
            }
          }}
          onBlur={() => {
            if (value && !disabled) {
              onChange(normalizeTextNumbers(value));
            }
          }}
          className={cn(
            "relative z-10 min-h-[200px] w-full resize-y bg-transparent px-4 py-3 font-mono text-xs sm:text-sm leading-6 tabular-nums outline-none placeholder:text-[#5C5A54]/50 dark:placeholder:text-[#9A968C]/50",
            hasContent
              ? "text-transparent caret-[#141413] selection:bg-[#C84B2A]/25 dark:caret-[#F2EFE9]"
              : "text-[#141413] dark:text-[#F2EFE9]"
          )}
        />
      </div>

      {/* Inside-the-box Status Legend & One-Click Cleanup Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DFDBD2] bg-[#EDEAE2]/60 px-3 py-2 text-xs dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-wrap items-center gap-1.5">
          {!hasContent ? (
            <span className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
              Live colors:{" "}
              <span className="font-semibold text-[#166534] dark:text-[#4ADE80]">Green = Verified</span>
              {" · "}
              <span className="font-semibold text-[#9A3412] dark:text-[#FDBA74]">Orange = Unverified</span>
              {" · "}
              <span className="font-semibold text-[#991B1B] dark:text-[#FCA5A5]">Red = Blocked/Invalid</span>
            </span>
          ) : (
            <>
              {counts.verified > 0 && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#16A34A]/30 bg-[#16A34A]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#166534] dark:text-[#4ADE80]">
                  <CheckCircle2 className="h-3 w-3" /> {counts.verified} Verified
                </span>
              )}
              {counts.unverified > 0 && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#EA580C]/40 bg-[#F97316]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#9A3412] dark:text-[#FDBA74]">
                  <AlertTriangle className="h-3 w-3" /> {counts.unverified} Unverified
                </span>
              )}
              {counts.duplicate > 0 && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#D97706]/40 bg-[#EAB308]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#854D0E] dark:text-[#FDE047]">
                  {counts.duplicate} Duplicate
                </span>
              )}
              {counts.mismatchBlocked > 0 && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#DC2626]/40 bg-[#DC2626]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#991B1B] dark:text-[#FCA5A5]">
                  <ShieldBan className="h-3 w-3" /> {counts.mismatchBlocked} Network OFF
                </span>
              )}
              {counts.mismatchWarn > 0 && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#D97706]/35 bg-[#EAB308]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#854D0E] dark:text-[#FDE047]">
                  <AlertTriangle className="h-3 w-3" /> {counts.mismatchWarn} Wrong Prefix
                </span>
              )}
              {counts.invalid > 0 && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#DC2626]/30 bg-[#DC2626]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#991B1B] dark:text-[#FCA5A5]">
                  <XCircle className="h-3 w-3" /> {counts.invalid} Invalid
                </span>
              )}
              {checkingVerification && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                  <Loader2 className="h-3 w-3 animate-spin" /> Checking...
                </span>
              )}
            </>
          )}
        </div>

        {hasContent && !disabled && (
          <div className="flex flex-wrap items-center gap-1.5">
            {counts.mismatchBlocked > 0 && (
              <button
                type="button"
                onClick={() => onRemoveByStatuses(["mismatch_blocked"])}
                className="inline-flex h-6 items-center gap-1 rounded-sm border border-[#DC2626]/40 bg-[#DC2626]/15 px-2 font-mono text-[10px] font-bold text-[#991B1B] hover:bg-[#DC2626]/25 dark:text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Remove Blocked ({counts.mismatchBlocked})
              </button>
            )}
            {counts.unverified > 0 && (
              <button
                type="button"
                onClick={() => onRemoveByStatuses(["unverified"])}
                className="inline-flex h-6 items-center gap-1 rounded-sm border border-[#EA580C]/40 bg-[#F97316]/15 px-2 font-mono text-[10px] font-bold text-[#9A3412] hover:bg-[#F97316]/25 dark:text-[#FDBA74] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Remove Unverified ({counts.unverified})
              </button>
            )}
            {counts.duplicate > 0 && (
              <button
                type="button"
                onClick={() => onRemoveByStatuses(["duplicate"])}
                className="inline-flex h-6 items-center gap-1 rounded-sm border border-[#D97706]/40 bg-[#EAB308]/15 px-2 font-mono text-[10px] font-bold text-[#854D0E] hover:bg-[#EAB308]/25 dark:text-[#FDE047] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Remove Duplicates ({counts.duplicate})
              </button>
            )}
            {counts.invalid > 0 && (
              <button
                type="button"
                onClick={() => onRemoveByStatuses(["invalid"])}
                className="inline-flex h-6 items-center gap-1 rounded-sm border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 font-mono text-[10px] font-bold text-[#991B1B] hover:bg-[#DC2626]/20 dark:text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Remove Invalid ({counts.invalid})
              </button>
            )}
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-6 items-center rounded-sm px-2 font-mono text-[10px] font-semibold text-[#5C5A54] hover:bg-[#DFDBD2]/70 hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#2E2D28] dark:hover:text-[#F2EFE9] cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
