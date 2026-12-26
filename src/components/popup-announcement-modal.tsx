"use client";

import * as React from "react";
import { Megaphone, X, Eye, Ban, Check } from "lucide-react";

export interface PopupAnnouncementData {
  id: string;
  title: string;
  message: string;
  maxViews: number;
  updatedAt?: string;
}

export function PopupAnnouncementModal({
  announcement,
}: {
  announcement?: PopupAnnouncementData | null;
}) {
  const [open, setOpen] = React.useState(false);
  const [seenCount, setSeenCount] = React.useState(0);

  React.useEffect(() => {
    if (!announcement || !announcement.message.trim()) return;
    const storageKey = `okdata_popup_${announcement.id || "default"}`;
    const maxViews = Math.max(1, announcement.maxViews || 1);

    try {
      const raw = localStorage.getItem(storageKey);
      const parsed: { views: number; dismissed: boolean } = raw
        ? JSON.parse(raw)
        : { views: 0, dismissed: false };

      if (parsed.dismissed || parsed.views >= maxViews) {
        return;
      }

      setSeenCount(parsed.views);
      setOpen(true);

      localStorage.setItem(
        storageKey,
        JSON.stringify({ views: parsed.views + 1, dismissed: false })
      );
    } catch {
      // ignore storage errors
    }
  }, [announcement]);

  if (!open || !announcement) return null;

  const maxViews = Math.max(1, announcement.maxViews || 1);
  const storageKey = `okdata_popup_${announcement.id || "default"}`;

  const handleClose = () => setOpen(false);

  const handleDontShowAgain = () => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ views: maxViews, dismissed: true })
      );
    } catch {
      // ignore
    }
    setOpen(false);
  };

  const dateLabel = announcement.updatedAt
    ? new Date(announcement.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100E]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={announcement.title || "Announcement"}
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] dark:border-[#2E2D28] dark:border-t-[#E2603C] bg-white dark:bg-[#181815] shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] text-[#C84B2A] dark:text-[#E2603C]">
              <Megaphone className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-base font-bold leading-tight text-[#141413] dark:text-[#F2EFE9] truncate">
                  {announcement.title || "Platform Notice"}
                </h2>
                <span className="rounded-sm bg-[#C84B2A] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-white dark:bg-[#E2603C] dark:text-[#10100E]">
                  Notice
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                {dateLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close announcement"
            className="rounded-md border border-transparent p-1 text-[#5C5A54] hover:border-[#DFDBD2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:border-[#2E2D28] dark:hover:text-[#F2EFE9] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="text-sm text-[#141413] dark:text-[#F2EFE9] whitespace-pre-line leading-relaxed">
            {announcement.message}
          </div>

          {/* View Counter Row */}
          <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between gap-3 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
            <div className="flex items-center gap-2">
              <Eye className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>
                Viewed{" "}
                <strong className="tabular-nums text-[#141413] dark:text-[#F2EFE9]">{seenCount}</strong>{" "}
                / <span className="tabular-nums">{maxViews}</span>
              </span>
            </div>
            <span className="uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] font-semibold">
              okdata.
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDontShowAgain}
              className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] hover:bg-[#EDEAE2] dark:hover:bg-[#2E2D28] text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              <Ban className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Don&apos;t show again</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] dark:hover:text-white text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Acknowledge</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
