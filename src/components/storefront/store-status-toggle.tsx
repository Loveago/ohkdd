"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Power, PauseCircle, Loader2, Radio } from "lucide-react";

interface StoreStatusToggleProps {
  initialActive: boolean;
  storeStatus: string; // ENABLED | SUSPENDED | etc.
  variant?: "compact" | "card";
}

export function StoreStatusToggle({
  initialActive,
  storeStatus,
  variant = "compact",
}: StoreStatusToggleProps) {
  const router = useRouter();
  const [isActive, setIsActive] = React.useState(initialActive);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setIsActive(initialActive);
  }, [initialActive]);

  const isSuspended = storeStatus === "SUSPENDED";
  const canToggle = storeStatus === "ENABLED" && !isSuspended;

  async function handleToggle() {
    if (!canToggle || busy) return;
    const nextState = !isActive;
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/storefront/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update store status");
      }

      setIsActive(nextState);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (variant === "compact") {
    return (
      <div className="flex flex-col items-start sm:items-end gap-1">
        <button
          type="button"
          onClick={handleToggle}
          disabled={!canToggle || busy}
          className={`inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-[11px] font-mono uppercase tracking-wider font-medium transition-colors cursor-pointer ${
            isActive
              ? "border border-[#B8860B]/40 dark:border-[#D4A22A]/45 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A] hover:bg-[#B8860B]/20 dark:hover:bg-[#D4A22A]/20"
              : "bg-[#C84B2A] dark:bg-[#E2603C] text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230]"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
          title={
            !canToggle
              ? "Store is suspended by administration"
              : isActive
              ? "Click to temporarily pause storefront orders"
              : "Click to resume live storefront orders"
          }
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
          ) : isActive ? (
            <PauseCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Power className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span>{isActive ? "Pause Storefront" : "Resume Storefront"}</span>
        </button>
        {error && <span className="text-[11px] text-red-700 dark:text-red-400 font-mono">{error}</span>}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] p-2.5 shrink-0">
            <Radio
              className={`h-5 w-5 ${
                isSuspended
                  ? "text-red-700 dark:text-red-400"
                  : isActive
                  ? "text-[#1F5C45] dark:text-[#4FA685]"
                  : "text-[#B8860B] dark:text-[#D4A22A]"
              }`}
              strokeWidth={1.75}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider border ${
                  isSuspended
                    ? "border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
                    : isActive
                    ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
                    : "border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSuspended
                      ? "bg-red-700 dark:bg-red-400"
                      : isActive
                      ? "bg-[#1F5C45] dark:bg-[#4FA685] animate-pulse"
                      : "bg-[#B8860B] dark:bg-[#D4A22A]"
                  }`}
                />
                {isSuspended ? "Admin Suspended" : isActive ? "Accepting Orders" : "Temporarily Paused"}
              </span>
            </div>
            <h2 className="mt-1.5 text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">
              Storefront Availability Status
            </h2>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
              {isActive
                ? "Your public storefront is live. Customers can browse packages and check out via MoMo."
                : "Your storefront is paused. Visitors see an informative maintenance notice."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          disabled={!canToggle || busy}
          className={`inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-[11px] font-mono uppercase tracking-wider font-medium transition-colors cursor-pointer shrink-0 ${
            isActive
              ? "border border-[#B8860B]/40 dark:border-[#D4A22A]/45 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A] hover:bg-[#B8860B]/20 dark:hover:bg-[#D4A22A]/20"
              : "bg-[#C84B2A] dark:bg-[#E2603C] text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230]"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
          ) : isActive ? (
            <PauseCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Power className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span>{isActive ? "Pause Storefront" : "Go Live Now"}</span>
        </button>
      </div>
      {error && <p className="mt-3 text-xs text-red-700 dark:text-red-400 font-mono">{error}</p>}
    </div>
  );
}
