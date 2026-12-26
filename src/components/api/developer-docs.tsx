"use client";

import * as React from "react";
import { Download, Copy, Check, Shield, Zap, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollableTabs } from "@/components/ui/scrollable-tabs";
import { useToast } from "@/components/toast";

export function DeveloperDocs({
  onOpenPlayground,
}: {
  onOpenPlayground?: (endpointId: string) => void;
} = {}) {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [langTab, setLangTab] = React.useState<"curl" | "javascript" | "nodejs" | "python" | "php">("curl");
  const [batchLangTab, setBatchLangTab] = React.useState<"curl" | "javascript" | "nodejs" | "python" | "php">("curl");
  const [verifyLangTab, setVerifyLangTab] = React.useState<"curl" | "javascript" | "python">("curl");
  const [origin, setOrigin] = React.useState<string>(() => {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "";
  });

  React.useEffect(() => {
    if (typeof window !== "undefined" && !origin) {
      setOrigin(window.location.origin);
    }
  }, [origin]);

  const copy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast("Copied to clipboard", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const effectiveOrigin = origin || (typeof window !== "undefined" ? window.location.origin : "");
  const apiBaseUrl = effectiveOrigin ? `${effectiveOrigin}/v1` : "/v1";
  const ordersEndpoint = effectiveOrigin ? `${effectiveOrigin}/v1/orders` : "/v1/orders";
  const verifyEndpoint = effectiveOrigin ? `${effectiveOrigin}/v1/numbers/verify` : "/v1/numbers/verify";

  const curlVerifyExample = `curl -X POST "${verifyEndpoint}" \\
  -H "Authorization: Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "numbers": ["0241234567", "0201234567", "0549999999"]
  }'`;

  const jsVerifyExample = `const response = await fetch("${verifyEndpoint}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    numbers: ["0241234567", "0201234567", "0549999999"]
  })
});

const data = await response.json();
console.log(data);`;

  const pythonVerifyExample = `import requests

url = "${verifyEndpoint}"
headers = {
    "Authorization": "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
    "Content-Type": "application/json"
}
payload = {
    "numbers": ["0241234567", "0201234567", "0549999999"]
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`;

  const curlOrderExample = `curl -X POST "${ordersEndpoint}" \\
  -H "Authorization: Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Idempotency-Key: SHOP-OKD-10001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "network": "MTN",
    "packageId": "mtn-1gb",
    "recipient": "0241234567",
    "reference": "SHOP-OKD-10001"
  }'`;

  const jsOrderExample = `const response = await fetch("${ordersEndpoint}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
    "Idempotency-Key": "SHOP-OKD-10001",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    network: "MTN",
    packageId: "mtn-1gb",
    recipient: "0241234567",
    reference: "SHOP-OKD-10001"
  })
});

const data = await response.json();
console.log(data);`;

  const nodeOrderExample = `const axios = require("axios");

async function placeOrder() {
  const { data } = await axios.post(
    "${ordersEndpoint}",
    {
      network: "MTN",
      packageId: "mtn-1gb",
      recipient: "0241234567",
      reference: "SHOP-OKD-10001"
    },
    {
      headers: {
        Authorization: "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
        "Idempotency-Key": "SHOP-OKD-10001",
        "Content-Type": "application/json"
      }
    }
  );
  console.log("Order created:", data);
}

placeOrder();`;

  const pythonOrderExample = `import requests

url = "${ordersEndpoint}"
headers = {
    "Authorization": "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
    "Idempotency-Key": "SHOP-OKD-10001",
    "Content-Type": "application/json"
}
payload = {
    "network": "MTN",
    "packageId": "mtn-1gb",
    "recipient": "0241234567",
    "reference": "SHOP-OKD-10001"
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`;

  const phpOrderExample = `<?php
$ch = curl_init("${ordersEndpoint}");
$payload = json_encode([
    "network" => "MTN",
    "packageId" => "mtn-1gb",
    "recipient" => "0241234567",
    "reference" => "SHOP-OKD-10001"
]);

curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
        "Idempotency-Key: SHOP-OKD-10001",
        "Content-Type: application/json"
    ]
]);

$response = curl_exec($ch);
curl_close($ch);
echo $response;`;

  const curlBatchExample = `curl -X POST "${ordersEndpoint}" \\
  -H "Authorization: Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Idempotency-Key: invoice-20260903-batch-001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "externalReference": "invoice-20260903-batch-001",
    "network": "MTN",
    "entries": [
      { "number": "0541234567", "allocationGB": 5 },
      { "number": "0541234568", "allocationGB": 10 },
      { "number": "0241234569", "allocationGB": 2 }
    ]
  }'`;

  const jsBatchExample = `const response = await fetch("${ordersEndpoint}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
    "Idempotency-Key": "invoice-20260903-batch-001",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    externalReference: "invoice-20260903-batch-001",
    network: "MTN",
    entries: [
      { number: "0541234567", allocationGB: 5 },
      { number: "0541234568", allocationGB: 10 },
      { number: "0241234569", allocationGB: 2 }
    ]
  })
});

const data = await response.json();
console.log(data);`;

  const nodeBatchExample = `const axios = require("axios");

async function placeBatchOrder() {
  const { data } = await axios.post(
    "${ordersEndpoint}",
    {
      externalReference: "invoice-20260903-batch-001",
      network: "MTN",
      entries: [
        { number: "0541234567", allocationGB: 5 },
        { number: "0541234568", allocationGB: 10 },
        { number: "0241234569", allocationGB: 2 }
      ]
    },
    {
      headers: {
        Authorization: "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
        "Idempotency-Key": "invoice-20260903-batch-001",
        "Content-Type": "application/json"
      }
    }
  );
  console.log("Batch order created:", data);
}

placeBatchOrder();`;

  const pythonBatchExample = `import requests

url = "${ordersEndpoint}"
headers = {
    "Authorization": "Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
    "Idempotency-Key": "invoice-20260903-batch-001",
    "Content-Type": "application/json"
}
payload = {
    "externalReference": "invoice-20260903-batch-001",
    "network": "MTN",
    "entries": [
        {"number": "0541234567", "allocationGB": 5},
        {"number": "0541234568", "allocationGB": 10},
        {"number": "0241234569", "allocationGB": 2}
    ]
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`;

  const phpBatchExample = `<?php
$ch = curl_init("${ordersEndpoint}");
$payload = json_encode([
    "externalReference" => "invoice-20260903-batch-001",
    "network" => "MTN",
    "entries" => [
        ["number" => "0541234567", "allocationGB" => 5],
        ["number" => "0541234568", "allocationGB" => 10],
        ["number" => "0241234569", "allocationGB" => 2]
    ]
]);

curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer ck_live_xxxxxxxxxxxxxxxxxxxxxxxx",
        "Idempotency-Key: invoice-20260903-batch-001",
        "Content-Type: application/json"
    ]
]);

$response = curl_exec($ch);
curl_close($ch);
echo $response;`;

  const webhookVerifyNode = `import crypto from "crypto";

function verifyOkdataWebhook(rawBody, signatureHeader, timestampHeader, secret) {
  const payloadToSign = \`\${timestampHeader}.\${rawBody}\`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payloadToSign)
    .digest("hex");

  const cleanHeader = signatureHeader.replace(/^sha256=/, "");
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(cleanHeader)
  );
}`;

  const getTagClass =
    "inline-flex rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]";
  const postTagClass =
    "inline-flex rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]";

  return (
    <div className="space-y-6 text-[#141413] dark:text-[#F2EFE9]">
      {/* Intro Header */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Developer API Reference
            </h2>
            <p className="mt-1 font-sans text-sm text-[#5C5A54] dark:text-[#9A968C]">
              Complete reference for integrating automated Ghana Data Dispatch fulfillment into your apps.
            </p>
          </div>
          <a href="/v1/openapi.json" target="_blank" download="openapi.json">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-md border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[11px] font-semibold text-[#141413] hover:border-[#C84B2A]/40 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} /> OpenAPI Spec (JSON)
            </Button>
          </a>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Base URL
              </p>
              <button
                type="button"
                onClick={() => copy("base-url", apiBaseUrl)}
                className="cursor-pointer font-mono text-[10px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
              >
                {copiedId === "base-url" ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-1 select-all break-all font-mono text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
              {apiBaseUrl}
            </p>
          </div>

          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Auth Header
            </p>
            <p className="mt-1 font-mono text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
              Authorization: Bearer ck_live_...
            </p>
          </div>

          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Response Format
            </p>
            <p className="mt-1 font-mono text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
              application/json
            </p>
          </div>
        </div>
      </div>

      {/* Authentication & Idempotency */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center gap-2.5">
            <div className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-2 text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
              <Shield className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <h3 className="font-display text-base font-bold">Authentication</h3>
          </div>
          <p className="mt-3 font-sans text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            Authenticate all requests by passing your API key as a Bearer token in the{" "}
            <code className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 font-mono text-[11px] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              Authorization
            </code>{" "}
            header:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-3.5 font-mono text-xs text-[#F2EFE9]">
            Authorization: Bearer ck_live_xxxxxxxxxxxxxxxxxxxx
          </pre>
          <p className="mt-3 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
            Production keys (<code className="font-mono">ck_live_...</code>) deduct from your live wallet balance and dispatch live orders.
            Test keys (<code className="font-mono">ck_test_...</code>) operate in sandbox mode.
          </p>
        </div>

        <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="flex items-center gap-2.5">
            <div className="rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-2 text-[#1F5C45] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#5BB893]">
              <Zap className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <h3 className="font-display text-base font-bold">Idempotency-Key</h3>
          </div>
          <p className="mt-3 font-sans text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            To prevent duplicate orders when network timeouts or retries occur, provide an{" "}
            <code className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 font-mono text-[11px] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              Idempotency-Key
            </code>{" "}
            header on order creation:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-3.5 font-mono text-xs text-[#F2EFE9]">
            Idempotency-Key: SHOP-OKD-10001
          </pre>
          <p className="mt-3 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
            If the same key is submitted again, the server returns the existing order safely without double-charging your account.
          </p>
        </div>
      </div>

      {/* Quickstart: Create Order */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col gap-3 border-b border-dashed border-[#DFDBD2] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#2E2D28]">
          <div>
            <h3 className="font-display text-base font-bold">Quickstart: Create Order</h3>
            <p className="mt-0.5 flex items-center gap-2 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
              <span className={postTagClass}>POST</span>
              <span>/v1/orders</span>
            </p>
          </div>
          <div className="w-full sm:w-auto sm:max-w-md">
            <ScrollableTabs
              tabs={[
                { key: "curl", label: "cURL" },
                { key: "javascript", label: "JavaScript" },
                { key: "nodejs", label: "Node.js" },
                { key: "python", label: "Python" },
                { key: "php", label: "PHP" },
              ]}
              activeTab={langTab}
              onChange={(k) => setLangTab(k as any)}
            />
          </div>
        </div>

        <div className="relative mt-4">
          <pre className="overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#F2EFE9]">
            {langTab === "curl" && curlOrderExample}
            {langTab === "javascript" && jsOrderExample}
            {langTab === "nodejs" && nodeOrderExample}
            {langTab === "python" && pythonOrderExample}
            {langTab === "php" && phpOrderExample}
          </pre>
          <button
            onClick={() =>
              copy(
                "code-quickstart",
                langTab === "curl"
                  ? curlOrderExample
                  : langTab === "javascript"
                  ? jsOrderExample
                  : langTab === "nodejs"
                  ? nodeOrderExample
                  : langTab === "python"
                  ? pythonOrderExample
                  : phpOrderExample
              )
            }
            className="absolute right-3 top-3 cursor-pointer rounded-sm border border-[#2E2D28] bg-[#181815] p-1.5 text-[#F2EFE9] hover:border-[#E2603C]/50"
            title="Copy code"
          >
            {copiedId === "code-quickstart" ? (
              <Check className="h-3.5 w-3.5 text-[#5BB893]" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <div className="mt-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Example JSON Response (HTTP 201 Created)
          </p>
          <pre className="mt-2 overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#5BB893]">
{`{
  "success": true,
  "data": {
    "orderId": "API-839201",
    "reference": "SHOP-OKD-10001",
    "network": "MTN",
    "package": "1GB",
    "recipient": "0241234567",
    "amount": 3.80,
    "status": "PENDING",
    "createdAt": "2026-09-12T13:45:00.000Z"
  },
  "requestId": "req_839201"
}`}
          </pre>
        </div>
      </div>

      {/* Batch Orders (Multiple Recipients) */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col gap-3 border-b border-dashed border-[#DFDBD2] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#2E2D28]">
          <div>
            <h3 className="font-display text-base font-bold">Batch Orders (Multiple Recipients)</h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
              <span className={postTagClass}>POST</span>
              <span>/v1/orders</span>
              <span>or</span>
              <span>/v1/orders/batch</span>
            </p>
          </div>
          <div className="w-full sm:w-auto sm:max-w-md">
            <ScrollableTabs
              tabs={[
                { key: "curl", label: "cURL" },
                { key: "javascript", label: "JavaScript" },
                { key: "nodejs", label: "Node.js" },
                { key: "python", label: "Python" },
                { key: "php", label: "PHP" },
              ]}
              activeTab={batchLangTab}
              onChange={(k) => setBatchLangTab(k as any)}
            />
          </div>
        </div>

        <div className="mt-4 rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 p-4 text-xs text-[#141413] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/10 dark:text-[#F2EFE9]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:text-[#D4A017]">
            Automatic Blocked &amp; Duplicate Number Filtering
          </p>
          <p className="mt-1 font-sans leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            When submitting batch orders, phone numbers blocked by providers or invalid formats are automatically separated into{" "}
            <code className="rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-1 py-0.5 font-mono text-[11px] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              filteredOutEntries
            </code>{" "}
            with descriptive reasons. As long as at least one valid recipient remains, the batch succeeds with HTTP 201 Created and you are only charged for valid entries.
          </p>
        </div>

        <div className="relative mt-4">
          <pre className="overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#F2EFE9]">
            {batchLangTab === "curl" && curlBatchExample}
            {batchLangTab === "javascript" && jsBatchExample}
            {batchLangTab === "nodejs" && nodeBatchExample}
            {batchLangTab === "python" && pythonBatchExample}
            {batchLangTab === "php" && phpBatchExample}
          </pre>
          <button
            onClick={() =>
              copy(
                "code-batch",
                batchLangTab === "curl"
                  ? curlBatchExample
                  : batchLangTab === "javascript"
                  ? jsBatchExample
                  : batchLangTab === "nodejs"
                  ? nodeBatchExample
                  : batchLangTab === "python"
                  ? pythonBatchExample
                  : phpBatchExample
              )
            }
            className="absolute right-3 top-3 cursor-pointer rounded-sm border border-[#2E2D28] bg-[#181815] p-1.5 text-[#F2EFE9] hover:border-[#E2603C]/50"
            title="Copy code"
          >
            {copiedId === "code-batch" ? (
              <Check className="h-3.5 w-3.5 text-[#5BB893]" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <div className="mt-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Example Batch Response (HTTP 201 Created)
          </p>
          <pre className="mt-2 overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#5BB893]">
{`{
  "success": true,
  "data": {
    "orderId": "API-CF-BATCH-000185",
    "batchCode": "CF-BATCH-000185",
    "externalReference": "invoice-20260903-batch-001",
    "status": "pending",
    "cost": 55.00,
    "estimatedCost": 55.00,
    "totalCount": 2,
    "processedCount": 0,
    "reused": false,
    "message": "Order submitted successfully",
    "entries": [
      {
        "id": 101,
        "number": "0541234567",
        "allocationGB": 5,
        "status": "pending"
      },
      {
        "id": 102,
        "number": "0541234568",
        "allocationGB": 10,
        "status": "pending"
      }
    ],
    "filteredOutEntries": [
      {
        "number": "0240000000",
        "allocationGB": 2,
        "reason": "Number is blocked by provider",
        "type": "blocked"
      }
    ],
    "order": {
      "orderId": "API-CF-BATCH-000185",
      "externalReference": "invoice-20260903-batch-001",
      "status": "pending",
      "totalCount": 2,
      "processedCount": 0,
      "createdAt": "2026-09-23T20:30:00.000Z",
      "updatedAt": "2026-09-23T20:30:00.000Z",
      "entries": [...]
    }
  },
  "requestId": "req_batch_839201"
}`}
          </pre>
        </div>
      </div>

      {/* Endpoints Table */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <h3 className="border-b border-dashed border-[#DFDBD2] pb-3 font-display text-base font-bold dark:border-[#2E2D28]">
          API Endpoints Summary
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFDBD2] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:text-[#9A968C]">
                <th className="pb-3 pr-3">Method</th>
                <th className="pb-3 pr-3">Endpoint</th>
                <th className="pb-3 pr-3">Scope Required</th>
                <th className="pb-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFDBD2] font-mono dark:divide-[#2E2D28]">
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/networks</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">networks:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">List available mobile data networks</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/networks/status</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">networks:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Check operational &amp; order availability status</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/packages</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">packages:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Get data bundles and tier pricing (?network=mtn)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={postTagClass}>POST</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/orders</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">orders:create</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Create order (single or batch with entries array)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={postTagClass}>POST</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/orders/batch</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">orders:create</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Submit multi-recipient batch order with auto blocked number filter</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/orders/:id</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">orders:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Get order or batch details by orderId or batchCode</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/orders/reference/:ref</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">orders:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Check order or batch status by your external reference</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={postTagClass}>POST</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/orders/status</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">orders:status</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Bulk check up to 100 orders in one request</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/orders</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">orders:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Paginated order history with search and filters</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/balance</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">balance:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Check current wallet balance in GHS</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/webhooks</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">webhooks:read</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Get webhook configuration &amp; delivery history</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={postTagClass}>POST</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/webhooks</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">webhooks:manage</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Configure webhook endpoint &amp; subscriptions</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={postTagClass}>POST</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/webhooks/test</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">webhooks:manage</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Trigger test webhook ping to verify listener</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={postTagClass}>POST/GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  <div className="flex items-center gap-2">
                    <span>/v1/numbers/verify</span>
                    {onOpenPlayground && (
                      <button
                        type="button"
                        onClick={() => onOpenPlayground("post-verify-numbers")}
                        className="cursor-pointer rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 text-[10px] font-semibold text-[#C84B2A] transition hover:border-[#C84B2A]/50 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#E2603C]"
                      >
                        Try ↗
                      </button>
                    )}
                  </div>
                </td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">numbers:verify</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
                  Pre-check if phone numbers are verified before ordering (batch up to 100)
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3"><span className={getTagClass}>GET</span></td>
                <td className="py-2.5 pr-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">/v1/status</td>
                <td className="py-2.5 pr-3 text-[#5C5A54] dark:text-[#9A968C]">None (Public)</td>
                <td className="py-2.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">Operational status of all system components</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Pre-Order Number Verification */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col gap-3 border-b border-dashed border-[#DFDBD2] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#2E2D28]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={postTagClass}>POST / GET</span>
              <h3 className="font-display text-base font-bold">Number Verification</h3>
              {onOpenPlayground && (
                <button
                  type="button"
                  onClick={() => onOpenPlayground("post-verify-numbers")}
                  className="flex cursor-pointer items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] transition hover:border-[#C84B2A]/50 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#E2603C]"
                >
                  <Play className="h-2.5 w-2.5 fill-current" strokeWidth={1.75} />
                  Try in Playground
                </button>
              )}
            </div>
            <p className="mt-1 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
              /v1/numbers/verify · Scope:{" "}
              <code className="font-semibold text-[#141413] dark:text-[#F2EFE9]">numbers:verify</code>
            </p>
          </div>
          <div className="w-full sm:w-auto sm:max-w-xs">
            <ScrollableTabs
              tabs={[
                { key: "curl", label: "cURL" },
                { key: "javascript", label: "JavaScript" },
                { key: "python", label: "Python" },
              ]}
              activeTab={verifyLangTab}
              onChange={(k) => setVerifyLangTab(k as any)}
            />
          </div>
        </div>

        <p className="mt-4 font-sans text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
          Pre-check Ghanaian phone numbers against our verified database{" "}
          <strong className="text-[#141413] dark:text-[#F2EFE9]">before placing an order</strong> to prevent rejected transactions:
        </p>

        <ul className="mt-2 list-inside list-disc space-y-1.5 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
          <li>
            <strong className="text-[#141413] dark:text-[#F2EFE9]">MTN:</strong> Verified against the active database. When number verification is enforced, unverified MTN numbers cannot be ordered.
          </li>
          <li>
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Telecel &amp; AirtelTigo:</strong> Pre-verification is not required. Valid numbers automatically return <code className="font-mono">verified: true</code> and <code className="font-mono">canOrder: true</code>.
          </li>
          <li>
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Sandbox Mode:</strong> When using test keys (<code className="font-mono">ck_test_...</code>), all valid numbers return <code className="font-mono">verified: true</code>.
          </li>
          <li>
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Batch Verification:</strong> Check up to 100 phone numbers in a single POST request (array or single string), or query via GET <code className="font-mono">?number=...</code> or <code className="font-mono">?numbers=...</code>.
          </li>
        </ul>

        <div className="relative mt-4">
          <pre className="overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#F2EFE9]">
            {verifyLangTab === "curl" && curlVerifyExample}
            {verifyLangTab === "javascript" && jsVerifyExample}
            {verifyLangTab === "python" && pythonVerifyExample}
          </pre>
          <button
            onClick={() =>
              copy(
                "verify-code",
                verifyLangTab === "curl"
                  ? curlVerifyExample
                  : verifyLangTab === "javascript"
                  ? jsVerifyExample
                  : pythonVerifyExample
              )
            }
            className="absolute right-3 top-3 cursor-pointer rounded-sm border border-[#2E2D28] bg-[#181815] p-1.5 text-[#F2EFE9] hover:border-[#E2603C]/50"
            title="Copy verification code"
          >
            {copiedId === "verify-code" ? (
              <Check className="h-3.5 w-3.5 text-[#5BB893]" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <div className="mt-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Example JSON Response (HTTP 200 OK)
          </p>
          <pre className="mt-2 overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#5BB893]">
{`{
  "success": true,
  "data": {
    "verified": ["0241234567", "0201234567"],
    "unverified": ["0549999999"],
    "invalid": [],
    "results": [
      {
        "number": "0241234567",
        "network": "MTN",
        "valid": true,
        "verified": true,
        "canOrder": true
      },
      {
        "number": "0201234567",
        "network": "TELECEL",
        "valid": true,
        "verified": true,
        "canOrder": true,
        "note": "TELECEL numbers do not require pre-verification"
      },
      {
        "number": "0549999999",
        "network": "MTN",
        "valid": true,
        "verified": false,
        "canOrder": false,
        "note": "This MTN number is not in our verified database. Ordering will be rejected until it is verified."
      }
    ],
    "summary": {
      "total": 3,
      "verified": 2,
      "unverified": 1,
      "invalid": 0
    }
  },
  "requestId": "req_a1b2c3d4"
}`}
          </pre>
        </div>
      </div>

      {/* Webhook Security & Signatures */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <h3 className="font-display text-base font-bold">Webhook Security &amp; Signature Verification</h3>
        <p className="mt-2 font-sans text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
          Every webhook delivery includes an HMAC SHA-256 signature in the{" "}
          <code className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 font-mono text-[11px] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
            X-CommonTech-Signature
          </code>{" "}
          header and a timestamp in{" "}
          <code className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-1.5 py-0.5 font-mono text-[11px] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
            X-CommonTech-Timestamp
          </code>
          . Compute the HMAC of <code className="font-mono text-[11px]">{`\${timestamp}.\${rawBody}`}</code> using your webhook secret to verify authenticity.
        </p>

        <div className="relative mt-4">
          <pre className="overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#F2EFE9]">
            {webhookVerifyNode}
          </pre>
          <button
            onClick={() => copy("webhook-verify", webhookVerifyNode)}
            className="absolute right-3 top-3 cursor-pointer rounded-sm border border-[#2E2D28] bg-[#181815] p-1.5 text-[#F2EFE9] hover:border-[#E2603C]/50"
            title="Copy verification code"
          >
            {copiedId === "webhook-verify" ? (
              <Check className="h-3.5 w-3.5 text-[#5BB893]" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Error Codes Reference */}
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <h3 className="font-display text-base font-bold">Standardized Error Codes</h3>
        <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
          All error responses share a consistent structure:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-md border border-[#2E2D28] bg-[#10100E] p-4 font-mono text-xs text-[#F2EFE9]">
{`{
  "success": false,
  "error": {
    "code": "INVALID_RECIPIENT",
    "message": "The recipient number is invalid. Enter a valid Ghanaian mobile number e.g. 0241234567"
  },
  "requestId": "req_839201"
}`}
        </pre>

        <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#C84B2A] dark:text-[#E2603C]">UNAUTHORIZED</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">401</span> — Missing or invalid API key.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#C84B2A] dark:text-[#E2603C]">FORBIDDEN</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">403</span> — Insufficient scope, unapproved application, or disabled key.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#B8860B] dark:text-[#D4A017]">INVALID_RECIPIENT</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">400</span> — Number does not match Ghanaian carrier format.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#B8860B] dark:text-[#D4A017]">INVALID_PACKAGE</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">400</span> — Package does not exist or is currently inactive.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#B8860B] dark:text-[#D4A017]">INSUFFICIENT_BALANCE</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">402</span> — Account wallet balance is insufficient for this bundle.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#B8860B] dark:text-[#D4A017]">DUPLICATE_REQUEST</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">409</span> — External reference or Idempotency-Key collision.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#C84B2A] dark:text-[#E2603C]">RATE_LIMIT_EXCEEDED</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">429</span> — Request limit per minute exceeded.
            </p>
          </div>
          <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="font-mono font-bold text-[#C84B2A] dark:text-[#E2603C]">ORDER_PROCESSING_UNAVAILABLE</span>
            <p className="mt-0.5 font-sans text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-mono tabular-nums">503</span> — System maintenance or temporary carrier outage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
