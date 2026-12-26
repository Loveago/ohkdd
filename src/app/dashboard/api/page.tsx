"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Key,
  BookOpen,
  Play,
  ClipboardList,
  Webhook,
  FileText,
  BarChart2,
  Settings,
  ShieldCheck,
  Activity,
  Copy,
  Check,
  Terminal,
  Globe,
  Cpu,
} from "lucide-react";
import { StatCard, Spinner } from "@/components/shared";
import { StatusBadge } from "@/components/status-badge";
import { formatDateTime } from "@/lib/types";

// Sub-components
import { DeveloperApplicationCard } from "@/components/api/developer-application-card";
import { DeveloperCredentials } from "@/components/api/developer-credentials";
import { DeveloperDocs } from "@/components/api/developer-docs";
import { DeveloperPlayground } from "@/components/api/developer-playground";
import { DeveloperOrdersPanel } from "@/components/api/developer-orders-panel";
import { DeveloperWebhooksPanel } from "@/components/api/developer-webhooks-panel";
import { DeveloperLogsPanel } from "@/components/api/developer-logs-panel";
import { DeveloperStatusPanel } from "@/components/api/developer-status-panel";
import { DeveloperSettingsPanel } from "@/components/api/developer-settings-panel";

type TabKey =
  | "overview"
  | "access"
  | "credentials"
  | "docs"
  | "playground"
  | "orders"
  | "webhooks"
  | "logs"
  | "usage"
  | "settings"
  | "status";

export default function DeveloperDashboardPage() {
  const [activeTab, setActiveTab] = React.useState<TabKey>("overview");
  const [playgroundEndpoint, setPlaygroundEndpoint] = React.useState<string>("post-verify-numbers");
  const [usageData, setUsageData] = React.useState<any>(null);
  const [appData, setAppData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [copiedUrl, setCopiedUrl] = React.useState(false);
  const [copiedSnippet, setCopiedSnippet] = React.useState(false);
  const [snippetLanguage, setSnippetLanguage] = React.useState<"curl" | "js" | "python">("curl");

  // Sync tab from URL hash/query if present
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      const tabParam = url.searchParams.get("tab") as TabKey;
      const endpointParam = url.searchParams.get("endpoint");
      if (tabParam) setActiveTab(tabParam);
      if (endpointParam) setPlaygroundEndpoint(endpointParam);
    }
  }, []);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [usageRes, appRes] = await Promise.all([
        fetch("/api/developer/usage"),
        fetch("/api/developer/application"),
      ]);
      const usageJson = await usageRes.json();
      const appJson = await appRes.json();
      setUsageData(usageJson);
      setAppData(appJson.application);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const navItems: { key: TabKey; label: string; icon: any; category: string }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard, category: "Console" },
    { key: "credentials", label: "API Keys", icon: Key, category: "Console" },
    { key: "access", label: "Production Access", icon: ShieldCheck, category: "Console" },
    { key: "docs", label: "API Reference", icon: BookOpen, category: "Build" },
    { key: "playground", label: "Playground", icon: Play, category: "Build" },
    { key: "orders", label: "Dispatched Orders", icon: ClipboardList, category: "Telemetry" },
    { key: "webhooks", label: "Webhooks", icon: Webhook, category: "Telemetry" },
    { key: "logs", label: "Traffic Logs", icon: FileText, category: "Telemetry" },
    { key: "usage", label: "Rate & Usage", icon: BarChart2, category: "Telemetry" },
    { key: "settings", label: "Security & IP", icon: Settings, category: "Config" },
    { key: "status", label: "Gateway Health", icon: Activity, category: "Config" },
  ];

  const metrics = usageData?.metrics || {};
  const isApproved = appData?.status === "APPROVED";

  const copyBaseUrl = () => {
    navigator.clipboard.writeText("https://api.okdata.app/v1");
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const sampleSnippets = {
    curl: `curl -X POST https://api.okdata.app/v1/orders \\
  -H "Authorization: Bearer ck_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "network": "MTN",
    "packageId": "pkg_mtn_5gb",
    "recipient": "0241234567"
  }'`,
    js: `const response = await fetch("https://api.okdata.app/v1/orders", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ck_live_...",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    network: "MTN",
    packageId: "pkg_mtn_5gb",
    recipient: "0241234567"
  })
});
const data = await response.json();
console.log(data.orderId, data.status);`,
    python: `import requests

url = "https://api.okdata.app/v1/orders"
headers = {
    "Authorization": "Bearer ck_live_...",
    "Content-Type": "application/json"
}
payload = {
    "network": "MTN",
    "packageId": "pkg_mtn_5gb",
    "recipient": "0241234567"
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`,
  };

  const copySnippet = () => {
    navigator.clipboard.writeText(sampleSnippets[snippetLanguage]);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Telecom Reference Manual Header */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]">
                <Cpu className="h-3 w-3 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> API Terminal · v2.0
              </span>
              <span className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                Ghana Data Dispatch · REST &amp; Webhooks
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl dark:text-[#F2EFE9]">
              Developer API Engine
            </h1>
            <p className="max-w-xl font-sans text-xs leading-relaxed text-[#5C5A54] sm:text-sm dark:text-[#9A968C]">
              Programmatic automated telecom fulfillment. Dispatch non-expiry data bundles directly to MTN, Telecel, and AirtelTigo SIMs via low-latency REST endpoints.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
            <button
              onClick={copyBaseUrl}
              className="group flex cursor-pointer items-center gap-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-xs text-[#141413] transition hover:border-[#C84B2A]/50 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/50"
              title="Click to copy base URL"
            >
              <Globe className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
              <span>https://api.okdata.app/v1</span>
              {copiedUrl ? (
                <Check className="h-3 w-3 text-[#1F5C45] dark:text-[#5BB893]" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3 w-3 text-[#5C5A54] group-hover:text-[#141413] dark:text-[#9A968C] dark:group-hover:text-[#F2EFE9]" strokeWidth={1.75} />
              )}
            </button>
            <div className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#5BB893]" />
              Gateway Online
            </div>
          </div>
        </div>
      </div>

      {/* Ruled Navigation Dock */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-1.5 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none sm:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isCurrent = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  if (typeof window !== "undefined") {
                    const url = new URL(window.location.href);
                    url.searchParams.set("tab", item.key);
                    window.history.replaceState({}, "", url.toString());
                  }
                }}
                className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 font-sans text-xs font-medium transition ${
                  isCurrent
                    ? "bg-[#C84B2A] text-white dark:bg-[#E2603C]"
                    : "border border-transparent text-[#5C5A54] hover:border-[#DFDBD2] hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:border-[#2E2D28] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isCurrent ? "text-white" : "text-[#5C5A54] dark:text-[#9A968C]"}`} strokeWidth={1.75} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center space-y-3 py-24">
          <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Connecting to okdata gateway...
          </p>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Application Status Banner */}
              <DeveloperApplicationCard application={appData} onApplied={loadData} />

              {/* KPI Telemetry Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="flex flex-col justify-between rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Requests Today
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#141413] sm:text-2xl dark:text-[#F2EFE9]">
                    {metrics.requestsToday?.toLocaleString() || "0"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                    {metrics.requestsMonth?.toLocaleString() || 0} / month
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Dispatched Today
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#141413] sm:text-2xl dark:text-[#F2EFE9]">
                    {metrics.ordersToday?.toLocaleString() || "0"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                    {metrics.ordersTotal?.toLocaleString() || 0} lifetime
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-[#1F5C45]/30 bg-[#FFFFFF] p-4 dark:border-[#4EA885]/30 dark:bg-[#181815]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Successful (200)
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#1F5C45] sm:text-2xl dark:text-[#5BB893]">
                    {metrics.successfulRequests?.toLocaleString() || "0"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[#1F5C45] dark:text-[#5BB893]">
                    99.9% reliability
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Errors / Failed
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#C84B2A] sm:text-2xl dark:text-[#E2603C]">
                    {metrics.failedRequests?.toLocaleString() || "0"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                    Zero USSD drops
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Rate Limit
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#141413] sm:text-2xl dark:text-[#F2EFE9]">
                    {usageData?.rateLimit || 60}/min
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                    Per API key
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Webhook Health
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#1F5C45] sm:text-2xl dark:text-[#5BB893]">
                    {metrics.webhookSuccessRate || 100}%
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                    Sub-second ping
                  </p>
                </div>
              </div>

              {/* Code Dispatch Terminal Preview */}
              <div className="space-y-4 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
                <div className="flex flex-col justify-between gap-3 border-b border-dashed border-[#DFDBD2] pb-4 sm:flex-row sm:items-center dark:border-[#2E2D28]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
                      <Terminal className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#141413] dark:text-[#F2EFE9]">
                        Single-Order Dispatch Snippet
                      </h3>
                      <p className="font-sans text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                        Trigger programmatic data delivery via POST /v1/orders
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-1 dark:border-[#2E2D28] dark:bg-[#10100E]">
                    {(["curl", "js", "python"] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setSnippetLanguage(lang)}
                        className={`cursor-pointer rounded-sm px-2.5 py-1 font-mono text-[11px] font-semibold uppercase transition ${
                          snippetLanguage === lang
                            ? "bg-[#C84B2A] text-white dark:bg-[#E2603C]"
                            : "text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#F2EFE9]">
                  <pre className="leading-relaxed">
                    <code>{sampleSnippets[snippetLanguage]}</code>
                  </pre>
                  <button
                    onClick={copySnippet}
                    className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#2E2D28] bg-[#181815] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F2EFE9] transition hover:border-[#E2603C]/50"
                  >
                    {copiedSnippet ? (
                      <>
                        <Check className="h-3 w-3 text-[#5BB893]" strokeWidth={1.75} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" strokeWidth={1.75} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Recent Activity Sections */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Recent Requests */}
                <div className="space-y-3 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
                    <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                      Recent API Requests
                    </h3>
                    <button
                      onClick={() => setActiveTab("logs")}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                    >
                      Logs →
                    </button>
                  </div>
                  {!usageData?.recentRequests || usageData.recentRequests.length === 0 ? (
                    <p className="py-8 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                      No logged requests yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {usageData.recentRequests.slice(0, 5).map((r: any) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between gap-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-2 font-mono text-xs dark:border-[#2E2D28] dark:bg-[#10100E]"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                                r.success
                                  ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                                  : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                              }`}
                            >
                              {r.method} {r.status}
                            </span>
                            <span className="truncate text-[#141413] dark:text-[#F2EFE9]">{r.endpoint}</span>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                            {formatDateTime(r.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Orders */}
                <div className="space-y-3 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
                    <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                      Dispatched via API
                    </h3>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                    >
                      All →
                    </button>
                  </div>
                  {!usageData?.recentOrders || usageData.recentOrders.length === 0 ? (
                    <p className="py-8 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                      No API orders dispatched yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {usageData.recentOrders.slice(0, 5).map((o: any) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between gap-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-2 text-xs dark:border-[#2E2D28] dark:bg-[#10100E]"
                        >
                          <div className="min-w-0">
                            <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9]">{o.orderId}</p>
                            <p className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                              {o.network} {o.gbAmount}GB · {o.phoneNumber}
                            </p>
                          </div>
                          <StatusBadge status={o.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Webhook Events */}
                <div className="space-y-3 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
                    <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                      Webhook Deliveries
                    </h3>
                    <button
                      onClick={() => setActiveTab("webhooks")}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                    >
                      Configure →
                    </button>
                  </div>
                  {!usageData?.recentWebhooks || usageData.recentWebhooks.length === 0 ? (
                    <p className="py-8 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                      No webhook deliveries yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {usageData.recentWebhooks.slice(0, 5).map((w: any) => (
                        <div
                          key={w.id}
                          className="flex items-center justify-between gap-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-2 text-xs dark:border-[#2E2D28] dark:bg-[#10100E]"
                        >
                          <div className="min-w-0">
                            <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9]">{w.event}</p>
                            <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                              {w.orderId || "Ping test"}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                              w.status === "SUCCESS"
                                ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                                : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                            }`}
                          >
                            {w.statusCode ? `HTTP ${w.statusCode}` : w.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: API ACCESS */}
          {activeTab === "access" && (
            <div className="space-y-5">
              <DeveloperApplicationCard application={appData} onApplied={loadData} />
            </div>
          )}

          {/* TAB 3: CREDENTIALS */}
          {activeTab === "credentials" && (
            <DeveloperCredentials
              isApprovedForProduction={isApproved}
              applicationStatus={appData?.status || "NOT_APPLIED"}
            />
          )}

          {/* TAB 4: DOCUMENTATION */}
          {activeTab === "docs" && (
            <DeveloperDocs
              onOpenPlayground={(endpointId) => {
                setPlaygroundEndpoint(endpointId);
                setActiveTab("playground");
                if (typeof window !== "undefined") {
                  const u = new URL(window.location.href);
                  u.searchParams.set("tab", "playground");
                  u.searchParams.set("endpoint", endpointId);
                  window.history.replaceState({}, "", u.toString());
                }
              }}
            />
          )}

          {/* TAB 5: PLAYGROUND */}
          {activeTab === "playground" && (
            <DeveloperPlayground initialEndpointId={playgroundEndpoint} />
          )}

          {/* TAB 6: ORDERS */}
          {activeTab === "orders" && <DeveloperOrdersPanel />}

          {/* TAB 7: WEBHOOKS */}
          {activeTab === "webhooks" && <DeveloperWebhooksPanel />}

          {/* TAB 8: LOGS */}
          {activeTab === "logs" && <DeveloperLogsPanel />}

          {/* TAB 9: USAGE */}
          {activeTab === "usage" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard
                  title="Total API Requests"
                  value={
                    ((metrics.successfulRequests || 0) + (metrics.failedRequests || 0)).toLocaleString()
                  }
                />
                <StatCard
                  title="Requests (Month)"
                  value={metrics.requestsMonth?.toLocaleString() || "0"}
                />
                <StatCard
                  title="Orders Completed"
                  value={metrics.ordersCompleted?.toLocaleString() || "0"}
                />
                <StatCard
                  title="Webhook Reliability"
                  value={`${metrics.webhookSuccessRate || 100}%`}
                />
              </div>
              <DeveloperLogsPanel />
            </div>
          )}

          {/* TAB 10: SETTINGS */}
          {activeTab === "settings" && (
            <DeveloperSettingsPanel
              application={appData}
              onNavigateTab={(tab: string) => {
                setActiveTab(tab as TabKey);
                if (typeof window !== "undefined") {
                  const url = new URL(window.location.href);
                  url.searchParams.set("tab", tab);
                  window.history.replaceState({}, "", url.toString());
                }
              }}
            />
          )}

          {/* TAB 11: STATUS */}
          {activeTab === "status" && <DeveloperStatusPanel />}
        </>
      )}
    </div>
  );
}
