"use client";

import * as React from "react";
import { Settings, Shield, Lock, Key, ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";

interface DeveloperSettingsProps {
  application: any | null;
  onNavigateTab: (tab: string) => void;
}

export function DeveloperSettingsPanel({ application, onNavigateTab }: DeveloperSettingsProps) {
  const isApproved = application?.status === "APPROVED";

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center gap-3 border-b border-dashed border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
          <div className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-2.5 text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
            <Settings className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Developer API Settings &amp; Gateway Quotas
            </h3>
            <p className="font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Overview of authorized telecom scopes, production rate limits, and environment policies.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Access Status
              </span>
              <StatusBadge status={application?.status || "NOT_APPLIED"} />
            </div>
            <p className="mt-2 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              {isApproved
                ? "Your account is authorized to issue live production requests to carrier gateways."
                : "Submit or await review of your developer access application."}
            </p>
          </div>

          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Rate Limit
              </span>
              <span className="font-mono text-xs font-bold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                {application?.rateLimitPerMin || 60} req/min
              </span>
            </div>
            <p className="mt-2 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Applies across active API keys. Requests exceeding this threshold receive HTTP 429.
            </p>
          </div>

          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Daily Order Quota
              </span>
              <span className="font-mono text-xs font-bold tabular-nums text-[#B8860B] dark:text-[#D4A017]">
                {(application?.dailyRequestLimit || 5000).toLocaleString()} req/day
              </span>
            </div>
            <p className="mt-2 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Standard daily throughput cap. Contact administration to request custom wholesale limits.
            </p>
          </div>
        </div>

        {/* Granted Scopes */}
        <div className="mt-4 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#5BB893]" strokeWidth={1.75} />
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
              Assigned Security Scopes
            </h4>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(application?.allowedScopes || "networks:read,packages:read,orders:create,orders:read,orders:status,balance:read,webhooks:read,webhooks:manage,numbers:verify")
              .split(",")
              .map((s: string) => (
                <span
                  key={s.trim()}
                  className="rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]"
                >
                  {s.trim()}
                </span>
              ))}
          </div>
        </div>

        {/* IP Restrictions */}
        <div className="mt-3 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
          <div className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#D4A017]" strokeWidth={1.75} />
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
              Server IP Whitelist
            </h4>
          </div>
          <p className="mt-2 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
            {application?.ipRestrictions
              ? `Restricted to originating IP addresses: ${application.ipRestrictions}`
              : "No IP restrictions currently enforced. Any server bearing your secret key can submit requests."}
          </p>
        </div>

        {/* Quick links */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-dashed border-[#DFDBD2] pt-5 dark:border-[#2E2D28]">
          <button
            onClick={() => onNavigateTab("credentials")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-[11px] font-semibold text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
          >
            <Key className="h-3.5 w-3.5" strokeWidth={1.75} /> Manage API Keys
          </button>
          <button
            onClick={() => onNavigateTab("webhooks")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-[11px] font-semibold text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
          >
            Configure Webhook URL
          </button>
          <button
            onClick={() => onNavigateTab("docs")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-[11px] font-semibold text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} /> Read Documentation
          </button>
        </div>
      </div>
    </div>
  );
}
