"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RefreshCw, Pause, Play, Clock } from "lucide-react";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { cn } from "@/lib/utils";

const INTERVAL_PRESETS = [
  { label: "15s", value: 15 },
  { label: "30s", value: 30 },
  { label: "60s", value: 60 },
  { label: "2m", value: 120 },
  { label: "Off", value: 0 },
];

export function DashboardAutoRefresh() {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [defaultInterval, setDefaultInterval] = React.useState(30);

  // Load server-configured default or saved user preference
  React.useEffect(() => {
    const saved = localStorage.getItem("admin_refresh_interval");
    if (saved !== null && !isNaN(Number(saved))) {
      setDefaultInterval(Number(saved));
      return;
    }

    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        const val = Number(d.settings?.admin_dashboard_refresh_interval ?? 30);
        if (Number.isFinite(val) && val >= 0) {
          setDefaultInterval(val);
        }
      })
      .catch(() => {});
  }, []);

  const handleRefresh = React.useCallback(async () => {
    return new Promise<void>((resolve) => {
      startTransition(() => {
        router.refresh();
        resolve();
      });
    });
  }, [router]);

  const {
    secondsRemaining,
    isRefreshing,
    isPaused,
    isManuallyPaused,
    togglePause,
    triggerRefresh,
    lastRefreshedAt,
    intervalSeconds,
    setIntervalSeconds,
  } = useAutoRefresh({
    intervalSeconds: defaultInterval,
    onRefresh: handleRefresh,
    pauseOnHidden: true,
    refreshOnVisible: true,
    pauseOnOffline: true,
  });

  const handleSelectInterval = (val: number) => {
    setIntervalSeconds(val);
    try {
      localStorage.setItem("admin_refresh_interval", String(val));
    } catch {}
  };

  const isSpinning = isPending || isRefreshing;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Interval Selector Pill Dropdown / Selector */}
      <div className="flex items-center rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] p-0.5 text-xs dark:border-[#2E2D28] dark:bg-[#22221E]">
        <select
          value={intervalSeconds}
          onChange={(e) => handleSelectInterval(Number(e.target.value))}
          className="bg-transparent px-2 py-1 font-medium text-[#141413] outline-none dark:text-[#F2EFE9] cursor-pointer"
          title="Select auto-refresh interval"
        >
          {INTERVAL_PRESETS.map((p) => (
            <option key={p.value} value={p.value} className="bg-white text-[#141413] dark:bg-[#181815] dark:text-[#F2EFE9]">
              {p.value === 0 ? "Auto-refresh: Off" : `Auto: ${p.label}`}
            </option>
          ))}
        </select>
      </div>

      {/* Status & Countdown indicator */}
      <div className="hidden sm:flex items-center gap-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
        {lastRefreshedAt && (
          <span className="text-[#5C5A54] dark:text-[#9A968C] font-normal">
            Updated {lastRefreshedAt.toLocaleTimeString()}
          </span>
        )}
        {intervalSeconds > 0 && (
          isSpinning ? (
            <span className="flex items-center gap-1 text-brand-600 dark:text-brand-400 font-medium">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Updating...
            </span>
          ) : isPaused ? (
            <span className="flex items-center gap-1 text-[#8F6700] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] animate-pulse" />
              Paused
            </span>
          ) : (
            <span className="flex items-center gap-1 font-mono">
              <Clock className="h-3 w-3 text-[#5C5A54]" />
              {secondsRemaining}s
            </span>
          )
        )}
      </div>

      {/* Play/Pause Toggle */}
      {intervalSeconds > 0 && (
        <button
          type="button"
          onClick={togglePause}
          className={cn(
            "rounded-lg border p-1.5 text-xs transition cursor-pointer",
            isManuallyPaused
              ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#7A5900] dark:border-[#E5B842]/30 dark:bg-[#B8860B]/15 dark:text-[#E5B842]"
              : "border-[#DFDBD2] bg-white text-[#5C5A54] hover:bg-[#F6F4EF] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#D4CFC5] dark:hover:bg-[#2E2D28]"
          )}
          title={isManuallyPaused ? "Resume auto-refresh" : "Pause auto-refresh"}
        >
          {isManuallyPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      )}

      {/* Manual Refresh Button */}
      <Button
        size="sm"
        variant="outline"
        onClick={() => triggerRefresh()}
        disabled={isSpinning}
        className="gap-1.5 px-2.5 sm:px-3"
        title={lastRefreshedAt ? `Last updated: ${lastRefreshedAt.toLocaleTimeString()}` : "Refresh now"}
      >
        <RefreshCw className={cn("h-3.5 w-3.5", isSpinning && "animate-spin text-brand-600 dark:text-brand-400")} />
        <span className="hidden sm:inline">Refresh</span>
      </Button>
    </div>
  );
}
