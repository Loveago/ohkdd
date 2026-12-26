"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, XCircle, RefreshCw, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";

export function DeveloperStatusPanel() {
  const [statusData, setStatusData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/v1/status");
      const json = await res.json();
      if (json.success && json.data) {
        setStatusData(json.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
      </div>
    );
  }

  const components = statusData?.components || {};

  const getStatusIcon = (status: string) => {
    if (status === "OPERATIONAL") {
      return <CheckCircle2 className="h-4 w-4 text-[#1F5C45] dark:text-[#5BB893]" strokeWidth={1.75} />;
    }
    if (status === "DEGRADED" || status === "MAINTENANCE") {
      return <AlertTriangle className="h-4 w-4 text-[#B8860B] dark:text-[#D4A017]" strokeWidth={1.75} />;
    }
    return <XCircle className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />;
  };

  const getStatusBadge = (status: string) => {
    if (status === "OPERATIONAL") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#5BB893]" /> Operational
        </span>
      );
    }
    if (status === "MAINTENANCE") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] dark:bg-[#D4A017]" /> Maintenance
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C84B2A] dark:bg-[#E2603C]" /> Degraded
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center gap-3">
          <div className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-2.5 text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
            <Activity className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Carrier Telemetry &amp; System Health
            </h2>
            <p className="mt-0.5 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Live operational health across carrier gateways, order ingestion pipelines, and auth services.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={load}
          className="gap-1.5 rounded-md border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] hover:border-[#C84B2A]/40 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(components).map(([key, comp]: [string, any]) => (
          <div
            key={key}
            className="flex items-center justify-between gap-3 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 transition-colors hover:border-[#C84B2A]/40 dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#E2603C]/40"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-2 dark:border-[#2E2D28] dark:bg-[#10100E]">
                {getStatusIcon(comp.status)}
              </div>
              <div>
                <p className="font-sans text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">{comp.name}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  ID: {key}
                </p>
              </div>
            </div>
            <div className="shrink-0">{getStatusBadge(comp.status)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
