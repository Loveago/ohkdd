"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ScrollableTabItem<T extends string = string> {
  key: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  badgeCls?: string;
}

export function ScrollableTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className,
  variant = "pill",
}: {
  tabs: ScrollableTabItem<T>[];
  activeTab: T;
  onChange: (key: T) => void;
  className?: string;
  variant?: "pill" | "subtle";
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const checkScroll = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const canLeft = el.scrollLeft > 6;
    const canRight = el.scrollLeft < el.scrollWidth - el.clientWidth - 6;
    setCanScrollLeft(canLeft);
    setCanScrollRight(canRight);
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    checkScroll();

    const ro = new ResizeObserver(() => checkScroll());
    ro.observe(el);

    return () => ro.disconnect();
  }, [checkScroll, tabs]);

  // Center active tab automatically whenever activeTab changes
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>('[data-active="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
    const timer = setTimeout(checkScroll, 350);
    return () => clearTimeout(timer);
  }, [activeTab, checkScroll]);

  // Translate vertical wheel scroll to horizontal scroll when hovering over the bar
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      checkScroll();
    }
  };

  const scroll = (direction: "left" | "right") => {
    const el = containerRef.current;
    if (!el) return;
    const distance = Math.max(180, el.clientWidth * 0.6);
    el.scrollBy({ left: direction === "left" ? -distance : distance, behavior: "smooth" });
    setTimeout(checkScroll, 250);
  };

  return (
    <div className={cn("relative flex w-full min-w-0 max-w-full items-center", className)}>
      {/* Left scroll chevron with fade */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-20 flex items-center bg-gradient-to-r from-[#F6F4EF] via-[#F6F4EF]/95 to-transparent pr-4 dark:from-[#10100E] dark:via-[#10100E]/95 dark:to-transparent">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll options left"
            className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-md border border-[#DFDBD2] bg-white text-[#141413] transition-colors hover:bg-[#EDEAE2] active:scale-95 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Horizontal tabs scrollable track */}
      <div
        ref={containerRef}
        onScroll={checkScroll}
        onWheel={onWheel}
        className="no-scrollbar flex w-full min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth px-0.5 py-1.5 touch-pan-x"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              data-active={active}
              onClick={() => onChange(tab.key)}
              className={cn(
                "flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors active:scale-[0.98]",
                active
                  ? "bg-[#C84B2A] font-bold text-[#FDF3EF] dark:bg-[#E2603C] dark:text-[#141413]"
                  : variant === "pill"
                  ? "bg-[#EDEAE2] text-[#5C5A54] hover:bg-[#DFDBD2] hover:text-[#141413] dark:border dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                  : "border border-[#DFDBD2] bg-white text-[#5C5A54] hover:border-[#C84B2A]/50 hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:border-[#E2603C]/50 dark:hover:text-[#F2EFE9]"
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "ml-0.5 rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums leading-none",
                    tab.badgeCls ||
                      (active
                        ? "bg-white/20 text-[#FDF3EF] dark:bg-[#141413]/20 dark:text-[#141413]"
                        : "bg-[#C84B2A]/10 text-[#A93A1E] dark:bg-[#E2603C]/15 dark:text-[#E2603C]")
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right scroll chevron with fade */}
      {canScrollRight && (
        <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-20 flex items-center bg-gradient-to-l from-[#F6F4EF] via-[#F6F4EF]/95 to-transparent pl-4 dark:from-[#10100E] dark:via-[#10100E]/95 dark:to-transparent">
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll options right"
            className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-md border border-[#DFDBD2] bg-white text-[#141413] transition-colors hover:bg-[#EDEAE2] active:scale-95 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
