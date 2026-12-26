"use client";

import * as React from "react";
import {
  Clock,
  CheckCircle2,
  Wifi,
  ShieldCheck,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RecentOrderDelivery {
  id: number;
  reference: string;
  gbAmount: number;
  durationMinutes: number;
  durationFormatted: string;
  placedAtFormatted: string;
  deliveredAtFormatted: string;
  completedAt: string;
}

interface DeliverySpeedData {
  enabled?: boolean;
  network: string;
  networkDisplayName: string;
  headline: string;
  statusSubtitle: string;
  estimatedWaitMinutes: number;
  estimatedWaitFormatted: string;
  statusLevel: "FAST" | "NORMAL" | "BUSY";
  adminNotice: string | null;
  recentDelivered: RecentOrderDelivery[];
}

export function LiveDeliverySpeedCard({ network }: { network: string }) {
  const [data, setData] = React.useState<DeliverySpeedData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [helpOpen, setHelpOpen] = React.useState(false);

  const fetchSpeed = React.useCallback(async (net: string) => {
    try {
      const res = await fetch(`/api/orders/delivery-speed?network=${encodeURIComponent(net)}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSpeed(network);
    const interval = setInterval(() => {
      fetchSpeed(network);
    }, 45000);
    return () => clearInterval(interval);
  }, [network, fetchSpeed]);

  if (loading && !data) {
    return (
      <div className="animate-pulse rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-3.5 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="h-3 w-1/3 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
        <div className="mt-2 h-2.5 w-1/2 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
      </div>
    );
  }

  if (!data || data.enabled === false) return null;

  const isMtn = data.network.toUpperCase() === "MTN";
  const isTelecel = data.network.toUpperCase() === "TELECEL";

  const topRule = isMtn
    ? "border-t-[#B8860B]"
    : isTelecel
    ? "border-t-[#B3261E] dark:border-t-[#E05A4F]"
    : "border-t-[#1F4E79] dark:border-t-[#5B9BD5]";

  return (
    <>
      <div
        className={cn(
          "rounded-md border border-[#DFDBD2] border-t-2 bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815] text-xs",
          topRule
        )}
      >
        {/* Header bar: Tracker status + Est Turnaround badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                data.statusLevel === "FAST"
                  ? "bg-[#1F5C45] dark:bg-[#52B788]"
                  : data.statusLevel === "BUSY"
                  ? "bg-[#B8860B] dark:bg-[#E5B842]"
                  : "bg-[#C84B2A] dark:bg-[#E2603C]"
              )}
            />
            <span className="font-display font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
              {data.networkDisplayName} Live Delivery
            </span>
            <span className="hidden sm:inline text-[#DFDBD2] dark:text-[#2E2D28]">·</span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C] truncate">
              ~{data.estimatedWaitFormatted} avg
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                data.statusLevel === "FAST"
                  ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/25 dark:text-[#52B788]"
                  : data.statusLevel === "BUSY"
                  ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8F6700] dark:border-[#E5B842]/30 dark:bg-[#B8860B]/20 dark:text-[#E5B842]"
                  : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
              )}
            >
              <Clock className="h-3 w-3" strokeWidth={1.75} />
              ~{data.estimatedWaitFormatted} wait
            </span>
          </div>
        </div>

        {/* Status subtext & info link */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
          <span className="sm:hidden font-medium text-[#141413] dark:text-[#F2EFE9]">
            New orders within ~{data.estimatedWaitFormatted}.
          </span>
          <span>{data.statusSubtitle}</span>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:underline dark:text-[#E2603C] cursor-pointer"
          >
            Why times vary →
          </button>
        </div>

        {/* Compact Recent Delivered Proof list */}
        {data.recentDelivered.length > 0 && (
          <div className="mt-3 space-y-1.5 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-3">
            {data.recentDelivered.map((item, idx) => {
              const isFirst = idx === 0;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-sm px-2.5 py-1.5 border text-[11px]",
                    isFirst
                      ? "border-[#1F5C45]/25 bg-[#1F5C45]/[0.06] dark:border-[#52B788]/25 dark:bg-[#1F5C45]/15"
                      : "border-[#DFDBD2] bg-[#F6F4EF] dark:border-[#2E2D28] dark:bg-[#22221E]"
                  )}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2
                      className={cn(
                        "h-3 w-3 shrink-0",
                        isFirst ? "text-[#1F5C45] dark:text-[#52B788]" : "text-[#5C5A54] dark:text-[#9A968C]"
                      )}
                      strokeWidth={1.75}
                    />
                    <span
                      className={cn(
                        "font-semibold",
                        isFirst
                          ? "text-[#1F5C45] dark:text-[#52B788]"
                          : "text-[#141413] dark:text-[#F2EFE9]"
                      )}
                    >
                      {isFirst ? "Last Delivered" : "Recent"} · {item.durationFormatted}
                    </span>
                    <span className="font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      ({item.gbAmount} GB)
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                    <span>{item.placedAtFormatted}</span>
                    <span>→</span>
                    <span
                      className={cn(
                        "font-semibold",
                        isFirst
                          ? "text-[#1F5C45] dark:text-[#52B788]"
                          : "text-[#141413] dark:text-[#F2EFE9]"
                      )}
                    >
                      {item.deliveredAtFormatted}
                    </span>
                    <span className="rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-1.5 py-0.5 text-[9px] font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      {item.reference}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* "Why does my bundle sometimes delay?" Modal Dialog */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Why Does Bundle Delivery Time Vary?"
        description="How automated telecommunication carrier queues work."
        className="max-w-md"
      >
        <div className="space-y-4 p-4 sm:p-5 text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
          <div className="flex items-start gap-3 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] p-3 dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]">
            <Wifi className="h-4 w-4 shrink-0 text-[#C84B2A] dark:text-[#E2603C] mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="font-semibold text-xs">Direct Telco Carrier Processing</p>
              <p className="mt-0.5 text-[11px] text-[#5C5A54] dark:text-[#9A968C] leading-normal">
                When an order is placed, it is transmitted straight to the network provider gateway (MTN, Telecel, or AT). Turnaround speeds fluctuate based on the carrier&apos;s real-time traffic volume.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              {
                n: "01",
                title: "Peak Hours & System Volume",
                body: "Evenings, public holidays, and weekend hours witness heavy carrier traffic in Ghana, which can add slight queue delays.",
              },
              {
                n: "02",
                title: "Active Verification Protection",
                body: "Recipient SIM numbers are checked against carrier whitelist records to prevent sending bundles to invalid, blocked, or inactive SIMs.",
              },
              {
                n: "03",
                title: "Automatic Status Synchronization",
                body: "Our system polls telco delivery receipts continuously. Once delivered by the carrier, your order status updates automatically.",
              },
            ].map((step) => (
              <div key={step.n} className="flex items-start gap-2.5">
                <span className="flex h-5 w-6 shrink-0 items-center justify-center rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] font-mono font-semibold text-[10px] text-[#141413] dark:text-[#F2EFE9]">
                  {step.n}
                </span>
                <div>
                  <p className="font-semibold text-[#141413] dark:text-[#F2EFE9]">{step.title}</p>
                  <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">{step.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 p-3 text-[11px] text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/20 dark:text-[#52B788] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>
              <strong>100% Wallet Protection:</strong> If any order permanently fails on the carrier network, your wallet balance is immediately protected and refunded.
            </span>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              size="sm"
              onClick={() => setHelpOpen(false)}
              className="h-8 text-xs bg-[#141413] text-[#F6F4EF] hover:opacity-90 dark:bg-[#F2EFE9] dark:text-[#10100E]"
            >
              Got it
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
