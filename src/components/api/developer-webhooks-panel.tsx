"use client";

import * as React from "react";
import { RefreshCw, Key, ShieldCheck, Play, Radio, Globe, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";
import { formatDateTime } from "@/lib/types";

export function DeveloperWebhooksPanel() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [webhook, setWebhook] = React.useState<any>(null);
  const [url, setUrl] = React.useState("");
  const [active, setActive] = React.useState(true);
  const [selectedEvents, setSelectedEvents] = React.useState<string[]>([
    "order.created",
    "order.processing",
    "order.completed",
    "order.failed",
    "order.cancelled",
  ]);
  const [saving, setSaving] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [retryingId, setRetryingId] = React.useState<string | null>(null);
  const [newSecretAlert, setNewSecretAlert] = React.useState<string | null>(null);

  const ALL_EVENTS = [
    { id: "order.created", label: "order.created", desc: "Dispatched immediately upon order ingestion" },
    { id: "order.processing", label: "order.processing", desc: "Fulfillment routed to carrier gateway" },
    { id: "order.completed", label: "order.completed", desc: "Data bundle verified delivered to MSISDN" },
    { id: "order.failed", label: "order.failed", desc: "Carrier rejected or delivery failed" },
    { id: "order.cancelled", label: "order.cancelled", desc: "Order voided and credits restored" },
  ];

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/developer/webhooks");
      const json = await res.json();
      if (json.webhook) {
        setWebhook(json.webhook);
        setUrl(json.webhook.url || "");
        setActive(json.webhook.active);
        setSelectedEvents(json.webhook.events || []);
      }
    } catch {
      toast("Failed to load webhook settings", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (rotateSecret = false) => {
    if (!url.trim() || (!url.startsWith("http://") && !url.startsWith("https://"))) {
      toast("Please enter a valid http:// or https:// URL", "error");
      return;
    }

    if (
      rotateSecret &&
      !confirm("Rotating your secret will invalidate your current webhook secret immediately. Continue?")
    ) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/developer/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          events: selectedEvents,
          active,
          rotateSecret,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Failed to save webhook", "error");
        return;
      }

      if (json.newSecret) {
        setNewSecretAlert(json.newSecret);
      }

      toast("Webhook configuration saved", "success");
      load();
    } catch {
      toast("Error saving webhook configuration", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/developer/webhooks/test", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Test delivery failed", "error");
        return;
      }

      if (json.success) {
        toast("Test webhook delivered successfully!", "success");
      } else {
        toast(
          `Test delivery returned HTTP ${json.delivery?.statusCode || "error"}: ${json.delivery?.error || "failed"}`,
          "error"
        );
      }
      load();
    } catch {
      toast("Error sending test webhook", "error");
    } finally {
      setTesting(false);
    }
  };

  const handleRetry = async (deliveryId: string) => {
    setRetryingId(deliveryId);
    try {
      const res = await fetch("/api/developer/webhooks/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryId }),
      });
      const json = await res.json();
      if (json.success) {
        toast("Webhook delivery succeeded on retry!", "success");
      } else {
        toast(`Retry failed: ${json.delivery?.error || "HTTP error"}`, "error");
      }
      load();
    } catch {
      toast("Failed to retry webhook", "error");
    } finally {
      setRetryingId(null);
    }
  };

  const toggleEvent = (eventId: string) => {
    if (selectedEvents.includes(eventId)) {
      setSelectedEvents(selectedEvents.filter((e) => e !== eventId));
    } else {
      setSelectedEvents([...selectedEvents, eventId]);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Secret notice banner if just generated */}
      {newSecretAlert && (
        <div className="rounded-lg border border-[#B8860B]/40 bg-[#B8860B]/10 p-5 dark:border-[#D4A017]/40 dark:bg-[#D4A017]/10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#B8860B] dark:text-[#D4A017]" strokeWidth={1.75} />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:text-[#D4A017]">
                  New Signing Secret Generated
                </p>
              </div>
              <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Verify inbound dispatches with the{" "}
                <code className="font-mono text-[#141413] dark:text-[#F2EFE9]">X-CommonTech-Signature</code>{" "}
                HMAC SHA-256 header:
              </p>
              <div className="mt-3 flex items-center gap-3">
                <code className="select-all rounded-md border border-[#DFDBD2] bg-[#FFFFFF] px-4 py-2 font-mono text-xs font-bold text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
                  {newSecretAlert}
                </code>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setNewSecretAlert(null)}
              className="rounded-md border-[#DFDBD2] bg-[#FFFFFF] text-xs font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Configuration Card */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[#DFDBD2] pb-5 dark:border-[#2E2D28]">
          <div className="flex items-center gap-3">
            <div className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-2.5 text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
              <Radio className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                Webhook Telemetry Relay
              </h2>
              <p className="font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Receive real-time signed HTTP POST payloads whenever order state mutations occur.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {webhook?.url && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleTest}
                disabled={testing}
                className="gap-1.5 rounded-md border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[11px] font-semibold text-[#141413] hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
              >
                {testing ? (
                  <Spinner className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                Ping Test
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="rounded-md bg-[#C84B2A] text-xs font-semibold text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
            >
              {saving ? <Spinner className="h-4 w-4" /> : "Deploy Configuration"}
            </Button>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                <Globe className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
                Target Endpoint URL
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="rounded-sm border-[#DFDBD2] accent-[#1F5C45] dark:border-[#2E2D28] dark:accent-[#5BB893]"
                />
                <span className={active ? "text-[#1F5C45] dark:text-[#5BB893]" : "text-[#5C5A54] dark:text-[#9A968C]"}>
                  {active ? "Relay Active" : "Relay Paused"}
                </span>
              </label>
            </div>
            <input
              type="url"
              placeholder="https://yourdomain.com/api/webhooks/okdata"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-md border border-[#DFDBD2] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
            />
          </div>

          {/* Subscribed events */}
          <div className="space-y-2.5">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Subscribed Event Triggers
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_EVENTS.map((ev) => {
                const checked = selectedEvents.includes(ev.id);
                return (
                  <label
                    key={ev.id}
                    onClick={() => toggleEvent(ev.id)}
                    className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors ${
                      checked
                        ? "border-[#C84B2A]/50 bg-[#C84B2A]/10 dark:border-[#E2603C]/50 dark:bg-[#E2603C]/10"
                        : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#C84B2A]/30 dark:border-[#2E2D28] dark:bg-[#10100E] dark:hover:border-[#E2603C]/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      className="mt-0.5 rounded-sm border-[#DFDBD2] accent-[#C84B2A] dark:border-[#2E2D28] dark:accent-[#E2603C]"
                    />
                    <div>
                      <p className="font-mono text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">{ev.label}</p>
                      <p className="mt-1 font-sans text-[11px] leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
                        {ev.desc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Secret & Rotation */}
          {webhook && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
              <div className="flex items-center gap-3">
                <div className="rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-2 text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]">
                  <Key className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Payload Signature Secret
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    {webhook.secretMasked || "whsec_••••••••••••••••••••••••"}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSave(true)}
                disabled={saving}
                className="rounded-md border-[#DFDBD2] bg-[#FFFFFF] font-mono text-[11px] font-semibold text-[#141413] hover:border-[#C84B2A]/50 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/50 dark:hover:text-[#E2603C]"
              >
                Rotate Secret
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Deliveries Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] p-5 dark:border-[#2E2D28]">
          <div className="flex items-center gap-3">
            <div className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-2 text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
              <Terminal className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                Recent Webhook Dispatch Log
              </h3>
              <p className="font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Live ledger of outgoing HTTP notification dispatches and carrier handshakes.
              </p>
            </div>
          </div>
        </div>

        {!webhook?.deliveries || webhook.deliveries.length === 0 ? (
          <div className="py-14 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
            No webhook dispatches logged yet. Trigger a test dispatch above to verify your endpoint.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DFDBD2] bg-[#EDEAE2] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                  <th className="px-5 py-3">Trigger Event</th>
                  <th className="px-5 py-3">Delivery Status</th>
                  <th className="px-5 py-3">HTTP Response</th>
                  <th className="px-5 py-3">Latency</th>
                  <th className="px-5 py-3">Retry Attempt</th>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFDBD2] font-mono dark:divide-[#2E2D28]">
                {webhook.deliveries.map((d: any) => (
                  <tr key={d.id} className="transition-colors hover:bg-[#EDEAE2]/50 dark:hover:bg-[#22221E]/50">
                    <td className="px-5 py-3">
                      <span className="font-bold text-[#141413] dark:text-[#F2EFE9]">{d.event}</span>
                      {d.orderId && (
                        <span className="ml-2 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 text-[10px] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]">
                          {d.orderId}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          d.status === "SUCCESS"
                            ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                            : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            d.status === "SUCCESS" ? "bg-[#1F5C45] dark:bg-[#5BB893]" : "bg-[#C84B2A] dark:bg-[#E2603C]"
                          }`}
                        />
                        {d.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 tabular-nums">
                      {d.statusCode ? (
                        <span
                          className={
                            d.statusCode >= 200 && d.statusCode < 300
                              ? "text-[#1F5C45] dark:text-[#5BB893]"
                              : "text-[#B8860B] dark:text-[#D4A017]"
                          }
                        >
                          HTTP {d.statusCode}
                        </span>
                      ) : (
                        <span className="text-[#5C5A54] dark:text-[#9A968C]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {d.responseTimeMs ? `${d.responseTimeMs}ms` : "—"}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {d.attempt} / {d.maxAttempts}
                    </td>
                    <td className="px-5 py-3 text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {formatDateTime(d.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {d.status !== "SUCCESS" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRetry(d.id)}
                          disabled={retryingId === d.id}
                          className="h-7 gap-1 rounded-md border-[#DFDBD2] bg-[#F6F4EF] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
                        >
                          {retryingId === d.id ? (
                            <Spinner className="h-3 w-3 text-[#C84B2A] dark:text-[#E2603C]" />
                          ) : (
                            <RefreshCw className="h-3 w-3" strokeWidth={1.75} />
                          )}
                          Retry
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
