"use client";

import * as React from "react";
import { Play, Check, Copy, Clock, Sparkles, Shield, KeyRound, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";

interface CredentialOption {
  id: string;
  name: string;
  keyPrefix: string;
  environment: string;
}

interface PlaygroundSample {
  label: string;
  body?: string;
  path?: string;
}

interface PlaygroundEndpoint {
  id: string;
  name: string;
  category: string;
  method: "GET" | "POST";
  path: string;
  hasBody: boolean;
  defaultBody: string;
  scope?: string;
  description: string;
  samples?: PlaygroundSample[];
}

const PLAYGROUND_ENDPOINTS: PlaygroundEndpoint[] = [
  {
    id: "post-verify-numbers",
    name: "POST /v1/numbers/verify (Verify Phone Numbers)",
    category: "Number Verification",
    method: "POST",
    path: "/v1/numbers/verify",
    hasBody: true,
    scope: "numbers:verify",
    description:
      "Batch pre-check whether recipient phone numbers are verified before placing orders. Queries local verified database and automated verification system.",
    defaultBody: JSON.stringify(
      {
        numbers: ["0535308873", "0598427212", "0201234567"],
      },
      null,
      2
    ),
    samples: [
      {
        label: "Verified Number (0535308873)",
        body: JSON.stringify({ numbers: ["0535308873"] }, null, 2),
      },
      {
        label: "Unverified Number (0598427212)",
        body: JSON.stringify({ numbers: ["0598427212"] }, null, 2),
      },
      {
        label: "Batch Test (3 Numbers)",
        body: JSON.stringify({ numbers: ["0535308873", "0598427212", "0201234567"] }, null, 2),
      },
    ],
  },
  {
    id: "get-verify-number",
    name: "GET /v1/numbers/verify (Single Number Query)",
    category: "Number Verification",
    method: "GET",
    path: "/v1/numbers/verify?number=0535308873",
    hasBody: false,
    scope: "numbers:verify",
    description: "Query parameter pre-check for a single phone number (or comma-separated list via ?numbers=...).",
    defaultBody: "",
    samples: [
      {
        label: "Verified (?number=0535308873)",
        path: "/v1/numbers/verify?number=0535308873",
      },
      {
        label: "Unverified (?number=0598427212)",
        path: "/v1/numbers/verify?number=0598427212",
      },
      {
        label: "Batch Query (?numbers=...)",
        path: "/v1/numbers/verify?numbers=0535308873,0598427212",
      },
    ],
  },
  {
    id: "get-packages",
    name: "GET /v1/packages (List Data Packages)",
    category: "Catalog & Networks",
    method: "GET",
    path: "/v1/packages?available=true",
    hasBody: false,
    scope: "packages:read",
    description: "List all active bundle packages, network providers, validity, and price per bundle.",
    defaultBody: "",
  },
  {
    id: "get-networks",
    name: "GET /v1/networks (List Networks)",
    category: "Catalog & Networks",
    method: "GET",
    path: "/v1/networks",
    hasBody: false,
    scope: "networks:read",
    description: "Fetch list of supported telecommunication networks (MTN, Telecel, AT).",
    defaultBody: "",
  },
  {
    id: "get-networks-status",
    name: "GET /v1/networks/status (Network Status)",
    category: "Catalog & Networks",
    method: "GET",
    path: "/v1/networks/status",
    hasBody: false,
    scope: "networks:read",
    description: "Real-time operational status for each network provider.",
    defaultBody: "",
  },
  {
    id: "post-order",
    name: "POST /v1/orders (Create Order)",
    category: "Orders & Fulfillment",
    method: "POST",
    path: "/v1/orders",
    hasBody: true,
    scope: "orders:create",
    description: "Submit a new data bundle fulfillment order for a recipient phone number.",
    defaultBody: JSON.stringify(
      {
        network: "MTN",
        packageId: "mtn-1gb",
        recipient: "0535308873",
        reference: `PLAYGROUND-${Math.floor(100000 + Math.random() * 900000)}`,
      },
      null,
      2
    ),
  },
  {
    id: "post-batch-order",
    name: "POST /v1/orders (Submit Batch Order)",
    category: "Orders & Fulfillment",
    method: "POST",
    path: "/v1/orders",
    hasBody: true,
    scope: "orders:create",
    description: "Submit a multi-recipient batch order. Automatically filters blocked numbers.",
    defaultBody: JSON.stringify(
      {
        externalReference: `BATCH-${Math.floor(100000 + Math.random() * 900000)}`,
        network: "MTN",
        entries: [
          { number: "0535308873", allocationGB: 1 },
          { number: "0241234567", allocationGB: 2 },
          { number: "0541234568", allocationGB: 5 },
        ],
      },
      null,
      2
    ),
  },
  {
    id: "post-orders-batch-endpoint",
    name: "POST /v1/orders/batch (Dedicated Batch)",
    category: "Orders & Fulfillment",
    method: "POST",
    path: "/v1/orders/batch",
    hasBody: true,
    scope: "orders:create",
    description: "Direct batch order submission endpoint accepting multiple recipient entries.",
    defaultBody: JSON.stringify(
      {
        externalReference: `BATCH-${Math.floor(100000 + Math.random() * 900000)}`,
        network: "MTN",
        entries: [
          { number: "0535308873", allocationGB: 1 },
          { number: "0241234567", allocationGB: 2 },
        ],
      },
      null,
      2
    ),
  },
  {
    id: "get-order",
    name: "GET /v1/orders/:id (Get Order by ID)",
    category: "Orders & Fulfillment",
    method: "GET",
    path: "/v1/orders/1",
    hasBody: false,
    scope: "orders:read",
    description: "Retrieve order fulfillment status, payload, and audit info by internal Order ID.",
    defaultBody: "",
  },
  {
    id: "get-order-ref",
    name: "GET /v1/orders/reference/:reference (Get by Reference)",
    category: "Orders & Fulfillment",
    method: "GET",
    path: "/v1/orders/reference/PLAYGROUND-10001",
    hasBody: false,
    scope: "orders:read",
    description: "Retrieve order details using your own unique idempotency/merchant reference string.",
    defaultBody: "",
  },
  {
    id: "bulk-status",
    name: "POST /v1/orders/status (Bulk Status Check)",
    category: "Orders & Fulfillment",
    method: "POST",
    path: "/v1/orders/status",
    hasBody: true,
    scope: "orders:status",
    description: "Check status for multiple orders simultaneously (up to 100 IDs).",
    defaultBody: JSON.stringify(
      {
        orderIds: ["API-1", "API-2"],
      },
      null,
      2
    ),
  },
  {
    id: "get-orders",
    name: "GET /v1/orders (List Orders)",
    category: "Orders & Fulfillment",
    method: "GET",
    path: "/v1/orders?limit=10",
    hasBody: false,
    scope: "orders:read",
    description: "Paginated list of orders placed by your application.",
    defaultBody: "",
  },
  {
    id: "get-balance",
    name: "GET /v1/balance (Account Balance)",
    category: "Wallet & Balance",
    method: "GET",
    path: "/v1/balance",
    hasBody: false,
    scope: "balance:read",
    description: "Query your current account wallet balance in GHS.",
    defaultBody: "",
  },
  {
    id: "get-webhooks",
    name: "GET /v1/webhooks (List Webhooks)",
    category: "Webhooks & System",
    method: "GET",
    path: "/v1/webhooks",
    hasBody: false,
    scope: "webhooks:read",
    description: "List configured webhook URLs and subscribed events.",
    defaultBody: "",
  },
  {
    id: "test-webhook",
    name: "POST /v1/webhooks/test (Send Ping Test)",
    category: "Webhooks & System",
    method: "POST",
    path: "/v1/webhooks/test",
    hasBody: false,
    scope: "webhooks:manage",
    description: "Trigger a test webhook ping to verify your listener receives HMAC signed events.",
    defaultBody: "",
  },
  {
    id: "get-status",
    name: "GET /v1/status (System Health)",
    category: "Webhooks & System",
    method: "GET",
    path: "/v1/status",
    hasBody: false,
    description: "Public health check endpoint displaying status of database, telco APIs, and queues.",
    defaultBody: "",
  },
];

// Order-creation endpoints that get sandboxed — no real orders created in playground
const SANDBOXED_ENDPOINT_IDS = ["post-order", "post-batch-order", "post-orders-batch-endpoint"];
function isSandboxedEndpoint(endpointId: string): boolean {
  return SANDBOXED_ENDPOINT_IDS.includes(endpointId);
}

export function DeveloperPlayground({
  credentials,
  initialEndpointId,
}: {
  credentials?: CredentialOption[];
  initialEndpointId?: string;
}) {
  const { toast } = useToast();
  const [selectedEndpointId, setSelectedEndpointId] = React.useState(
    initialEndpointId || "post-verify-numbers"
  );
  const [customPath, setCustomPath] = React.useState("/v1/numbers/verify");
  const [requestBody, setRequestBody] = React.useState(
    JSON.stringify({ numbers: ["0535308873", "0598427212", "0201234567"] }, null, 2)
  );
  const [customKey, setCustomKey] = React.useState("");
  const [idempotencyKey, setIdempotencyKey] = React.useState(`IDEM-${Date.now()}`);
  const [loading, setLoading] = React.useState(false);
  const [responseStatus, setResponseStatus] = React.useState<number | null>(null);
  const [responseHeaders, setResponseHeaders] = React.useState<Record<string, string>>({});
  const [responseJson, setResponseJson] = React.useState<string | null>(null);
  const [durationMs, setDurationMs] = React.useState<number | null>(null);
  const [copied, setCopied] = React.useState(false);

  // Read stored playground key on mount (with backward-compatible fallbacks)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored =
          localStorage.getItem("okdata_playground_api_key") ||
          localStorage.getItem("pycbundles_playground_api_key") ||
          localStorage.getItem("tsk_playground_api_key");
        if (stored) {
          setCustomKey(stored);
        }
      } catch {}
    }
  }, []);

  // Update selected endpoint when initialEndpointId prop changes
  React.useEffect(() => {
    if (initialEndpointId) {
      handleEndpointSelect(initialEndpointId);
    }
  }, [initialEndpointId]);

  const activeEndpoint =
    PLAYGROUND_ENDPOINTS.find((e) => e.id === selectedEndpointId) || PLAYGROUND_ENDPOINTS[0];

  const handleEndpointSelect = (endpointId: string) => {
    setSelectedEndpointId(endpointId);
    const ep = PLAYGROUND_ENDPOINTS.find((e) => e.id === endpointId);
    if (ep) {
      setCustomPath(ep.path);
      setRequestBody(ep.defaultBody);
      if (ep.method === "POST" && ep.id === "post-order") {
        setIdempotencyKey(`IDEM-${Date.now()}`);
      }
    }
  };

  const handleKeyChange = (val: string) => {
    setCustomKey(val);
    if (typeof window !== "undefined") {
      try {
        if (val.trim()) {
          localStorage.setItem("okdata_playground_api_key", val.trim());
        } else {
          localStorage.removeItem("okdata_playground_api_key");
          localStorage.removeItem("pycbundles_playground_api_key");
          localStorage.removeItem("tsk_playground_api_key");
        }
      } catch {}
    }
  };

  const handleExecute = async () => {
    setLoading(true);
    setResponseStatus(null);
    setResponseJson(null);
    setResponseHeaders({});
    const startTime = Date.now();

    try {
      const proxyRes = await fetch("/api/developer/playground/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: activeEndpoint.method,
          path: customPath,
          body: activeEndpoint.hasBody ? requestBody.trim() : undefined,
          apiKey: customKey.trim() || undefined,
          idempotencyKey: activeEndpoint.method === "POST" ? idempotencyKey.trim() : undefined,
        }),
      });

      const latency = Date.now() - startTime;
      setDurationMs(latency);

      const proxyData = await proxyRes.json();

      if (proxyData.proxied) {
        setResponseStatus(proxyData.status);
        setResponseHeaders(proxyData.headers ?? {});
        setResponseJson(JSON.stringify(proxyData.body, null, 2));
      } else {
        setResponseStatus(proxyRes.status === 201 ? 201 : proxyRes.status);
        const headerObj: Record<string, string> = {};
        proxyRes.headers.forEach((val, key) => {
          headerObj[key] = val;
        });
        setResponseHeaders(headerObj);
        setResponseJson(JSON.stringify(proxyData, null, 2));
      }
    } catch (err: any) {
      setDurationMs(Date.now() - startTime);
      setResponseStatus(500);
      setResponseJson(JSON.stringify({ error: err.message || "Failed to fetch" }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = () => {
    if (responseJson) {
      navigator.clipboard.writeText(responseJson);
      setCopied(true);
      toast("Response copied", "success");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const categories = Array.from(new Set(PLAYGROUND_ENDPOINTS.map((e) => e.category)));

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                API Playground
              </h2>
              <span className="rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]">
                Live Console
              </span>
              <span className="rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]">
                Order Endpoints Sandboxed
              </span>
            </div>
            <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Read endpoints execute live. Order creation endpoints are fully sandboxed — no real orders, no balance changes.
            </p>
          </div>
          <Button
            onClick={handleExecute}
            disabled={loading}
            className="cursor-pointer gap-2 rounded-md bg-[#C84B2A] font-semibold text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
          >
            {loading ? <Spinner className="h-4 w-4" /> : <Play className="h-3.5 w-3.5 fill-white" strokeWidth={1.75} />}
            Send Request
          </Button>
        </div>

        {/* Configuration Row */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-1.5 lg:col-span-1">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Preset Endpoint
            </label>
            <select
              value={selectedEndpointId}
              onChange={(e) => handleEndpointSelect(e.target.value)}
              className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-xs font-semibold text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
            >
              {categories.map((category) => (
                <optgroup key={category} label={category}>
                  {PLAYGROUND_ENDPOINTS.filter((e) => e.category === category).map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Request URL Path
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-sm border px-2.5 py-1.5 font-mono text-xs font-bold uppercase ${
                  activeEndpoint.method === "POST"
                    ? "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                    : "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                }`}
              >
                {activeEndpoint.method}
              </span>
              <input
                type="text"
                value={customPath}
                onChange={(e) => setCustomPath(e.target.value)}
                className="flex-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1.5 font-mono text-xs text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
              />
            </div>
          </div>
        </div>

        {/* Sandbox Warning Banner */}
        {isSandboxedEndpoint(selectedEndpointId) && (
          <div className="mt-4 flex items-start gap-3 rounded-md border border-[#B8860B]/40 bg-[#B8860B]/10 p-3 text-xs dark:border-[#D4A017]/40 dark:bg-[#D4A017]/10">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-[#B8860B] font-mono text-[9px] font-bold text-white dark:bg-[#D4A017] dark:text-[#10100E]">
              S
            </span>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#B8860B] dark:text-[#D4A017]">
                Playground Sandbox Mode
              </p>
              <p className="mt-0.5 font-sans text-[#141413] dark:text-[#F2EFE9]">
                This endpoint is <strong>fully sandboxed</strong> in the playground. The response below is simulated — no order is created in the system and your wallet balance is not touched. To test live production orders, use your API key directly from your integration.
              </p>
            </div>
          </div>
        )}

        {/* Endpoint Info & Quick Samples Banner */}
        <div className="mt-4 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-xs dark:border-[#2E2D28] dark:bg-[#10100E]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]">
                {activeEndpoint.category}
              </span>
              {activeEndpoint.scope && (
                <span className="flex items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]">
                  <Shield className="h-3 w-3" strokeWidth={1.75} />
                  scope: {activeEndpoint.scope}
                </span>
              )}
            </div>
            <p className="font-sans text-[#5C5A54] dark:text-[#9A968C]">{activeEndpoint.description}</p>
          </div>

          {activeEndpoint.samples && activeEndpoint.samples.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-dashed border-[#DFDBD2] pt-2.5 dark:border-[#2E2D28]">
              <span className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                <Sparkles className="h-3 w-3 text-[#B8860B] dark:text-[#D4A017]" strokeWidth={1.75} />
                Samples:
              </span>
              {activeEndpoint.samples.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (sample.path) setCustomPath(sample.path);
                    if (sample.body !== undefined) setRequestBody(sample.body);
                    toast(`Loaded sample: ${sample.label}`, "info");
                  }}
                  className="cursor-pointer rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[11px] font-medium text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Auth key input */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                <KeyRound className="h-3 w-3" strokeWidth={1.75} />
                API Key (Bearer Token)
              </label>
              {customKey && (
                <button
                  type="button"
                  onClick={() => handleKeyChange("")}
                  className="flex cursor-pointer items-center gap-0.5 font-mono text-[10px] text-[#5C5A54] hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C]"
                >
                  <Trash2 className="h-3 w-3" strokeWidth={1.75} /> Clear
                </button>
              )}
            </div>
            <input
              type="password"
              placeholder="Paste your ck_live_... or ck_test_... key"
              value={customKey}
              onChange={(e) => handleKeyChange(e.target.value)}
              className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
            />
            {customKey ? (
              <p className="flex items-center gap-1 font-mono text-[11px] text-[#1F5C45] dark:text-[#5BB893]">
                <Check className="h-3 w-3" strokeWidth={1.75} /> Saved in local storage for quick testing.
              </p>
            ) : (
              <p className="font-sans text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                Tip: Generate a key in the <strong>API Keys</strong> tab or paste your key here.
              </p>
            )}
          </div>

          {activeEndpoint.method === "POST" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Idempotency-Key Header
                </label>
                <button
                  type="button"
                  onClick={() => setIdempotencyKey(`IDEM-${Date.now()}`)}
                  className="cursor-pointer font-mono text-[10px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                >
                  Regenerate
                </button>
              </div>
              <input
                type="text"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-xs text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
              />
            </div>
          )}
        </div>

        {/* Request Body Editor */}
        {activeEndpoint.hasBody && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Request Body (JSON)
              </label>
              <button
                type="button"
                onClick={() => setRequestBody(activeEndpoint.defaultBody)}
                className="cursor-pointer font-mono text-[10px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
              >
                Reset to Default
              </button>
            </div>
            <textarea
              rows={6}
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
              className="w-full rounded-md border border-[#2E2D28] bg-[#10100E] p-3 font-mono text-xs text-[#F2EFE9] caret-[#E2603C] focus:border-[#E2603C] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Response Panel */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">Response</h3>
            {responseStatus !== null && (
              <span
                className={`rounded-sm border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                  responseStatus >= 200 && responseStatus < 300
                    ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                    : responseStatus === 429
                    ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]"
                    : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                }`}
              >
                HTTP {responseStatus}
              </span>
            )}
            {durationMs !== null && (
              <span className="flex items-center gap-1 font-mono text-xs tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} /> {durationMs}ms
              </span>
            )}
            {responseJson && isSandboxedEndpoint(selectedEndpointId) && (
              <span className="rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]">
                Simulated · No Real Order Created
              </span>
            )}
          </div>

          {responseJson && (
            <Button
              variant="outline"
              size="sm"
              onClick={copyResponse}
              className="gap-1.5 rounded-md border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[11px] font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#5BB893]" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              {copied ? "Copied" : "Copy Response"}
            </Button>
          )}
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-[#5C5A54] dark:text-[#9A968C]">
              <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
              <p className="mt-2 font-mono text-xs">Sending request to API...</p>
            </div>
          ) : responseJson ? (
            <div className="space-y-3">
              {responseHeaders["x-request-id"] && (
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                  <span>X-Request-ID: {responseHeaders["x-request-id"]}</span>
                  {responseHeaders["x-ratelimit-remaining"] && (
                    <span>RateLimit Remaining: {responseHeaders["x-ratelimit-remaining"]}</span>
                  )}
                </div>
              )}
              <pre className="max-h-[400px] overflow-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#5BB893]">
                {responseJson}
              </pre>
            </div>
          ) : (
            <div className="py-12 text-center font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Select an endpoint and click <strong className="text-[#141413] dark:text-[#F2EFE9]">Send Request</strong> to test live responses.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
