"use client";

import * as React from "react";
import { Plus, Copy, Check, Key, Power, RefreshCw, Trash2, ShieldAlert, AlertTriangle } from "lucide-react";
import { Spinner } from "@/components/shared";
import { StatusBadge } from "@/components/status-badge";
import { useToast } from "@/components/toast";
import { formatDateTime } from "@/lib/types";

interface CredentialRow {
  id: string;
  name: string;
  environment: string;
  keyPrefix: string;
  status: string;
  scopes: string;
  rateLimitPerMin: number;
  dailyLimit: number;
  requestCount: number;
  lastUsedAt: string | null;
  createdAt: string;
}

export function DeveloperCredentials({
  isApprovedForProduction,
  applicationStatus,
}: {
  isApprovedForProduction: boolean;
  applicationStatus: string;
}) {
  const { toast } = useToast();
  const [credentials, setCredentials] = React.useState<CredentialRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [createName, setCreateName] = React.useState("");
  const [createEnv, setCreateEnv] = React.useState<"PRODUCTION" | "SANDBOX">(
    isApprovedForProduction ? "PRODUCTION" : "SANDBOX"
  );
  const [creating, setCreating] = React.useState(false);
  const [newKeyModal, setNewKeyModal] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/developer/credentials");
      const json = await res.json();
      setCredentials(json.credentials ?? []);
    } catch {
      toast("Failed to load API credentials", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) return;

    if (createEnv === "PRODUCTION" && !isApprovedForProduction) {
      toast("Production credentials require an approved API application", "error");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/developer/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: createName.trim(), environment: createEnv }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Failed to generate key", "error");
        return;
      }
      setShowCreateModal(false);
      setCreateName("");
      setNewKeyModal(json.apiKey);
      try {
        localStorage.setItem("okdata_playground_api_key", json.apiKey);
      } catch {}
      toast("Credential created successfully", "success");
      load();
    } catch {
      toast("Failed to create credential", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleAction = async (id: string, action: "DISABLE" | "ENABLE" | "REVOKE" | "ROTATE") => {
    if (
      action === "REVOKE" &&
      !confirm("Are you sure you want to permanently revoke this credential? Any system using it will immediately fail.")
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/developer/credentials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Action failed", "error");
        return;
      }

      if (action === "ROTATE" && json.newApiKey) {
        setNewKeyModal(json.newApiKey);
        try {
          localStorage.setItem("okdata_playground_api_key", json.newApiKey);
        } catch {}
        toast("Key rotated successfully. Save your new key.", "success");
      } else {
        toast(`Credential ${action.toLowerCase()}d`, "success");
      }
      load();
    } catch {
      toast("Failed to update credential", "error");
    }
  };

  const copyKey = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast("API key copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
        <div>
          <h2 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            API Authentication Credentials
          </h2>
          <p className="font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
            Generate and rotate cryptographic access keys for your automated telecom endpoints.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#C84B2A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} /> Generate New Key
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : credentials.length === 0 ? (
          <div className="space-y-3 p-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
              <Key className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
              No API credentials generated yet
            </p>
            <p className="mx-auto max-w-sm font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Create your first credential to authorize REST requests against the okdata gateway.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#C84B2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} /> Create Key
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DFDBD2] bg-[#EDEAE2] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <tr>
                  <th className="px-5 py-3">Credential &amp; Key Prefix</th>
                  <th className="px-4 py-3">Environment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Requests</th>
                  <th className="px-4 py-3">Rate Limit</th>
                  <th className="hidden px-4 py-3 md:table-cell">Last Used</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                {credentials.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-[#EDEAE2]/50 dark:hover:bg-[#22221E]/50">
                    <td className="px-5 py-3">
                      <p className="font-sans font-semibold text-[#141413] dark:text-[#F2EFE9]">{c.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                        {c.keyPrefix}••••••••••••
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                          c.environment === "PRODUCTION"
                            ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                            : "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]"
                        }`}
                      >
                        {c.environment}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {c.requestCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {c.rateLimitPerMin}/min
                    </td>
                    <td className="hidden px-4 py-3 font-mono text-[11px] tabular-nums text-[#5C5A54] md:table-cell dark:text-[#9A968C]">
                      {c.lastUsedAt ? formatDateTime(c.lastUsedAt) : "Never"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {c.status === "ACTIVE" ? (
                          <button
                            onClick={() => handleAction(c.id, "DISABLE")}
                            title="Disable Key"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] transition hover:border-[#B8860B]/50 hover:text-[#B8860B] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#D4A017]/50 dark:hover:text-[#D4A017]"
                          >
                            <Power className="h-3 w-3" strokeWidth={1.75} /> Disable
                          </button>
                        ) : c.status === "DISABLED" ? (
                          <button
                            onClick={() => handleAction(c.id, "ENABLE")}
                            title="Enable Key"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                          >
                            <Power className="h-3 w-3" strokeWidth={1.75} /> Enable
                          </button>
                        ) : null}

                        {c.status !== "REVOKED" && (
                          <>
                            <button
                              onClick={() => handleAction(c.id, "ROTATE")}
                              title="Rotate Key"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
                            >
                              <RefreshCw className="h-3 w-3" strokeWidth={1.75} /> Rotate
                            </button>
                            <button
                              onClick={() => handleAction(c.id, "REVOKE")}
                              title="Revoke Key"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] transition hover:border-[#C84B2A]/60 dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                            >
                              <Trash2 className="h-3 w-3" strokeWidth={1.75} /> Revoke
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100E]/75 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
            <h3 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Generate API Credential
            </h3>
            <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Create a cryptographic Bearer token to authorize automated requests from your application.
            </p>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Credential Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Production Webhook Server, Mobile App"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3.5 py-2.5 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Environment
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => isApprovedForProduction && setCreateEnv("PRODUCTION")}
                    disabled={!isApprovedForProduction}
                    className={`cursor-pointer rounded-md border p-3 text-left transition ${
                      createEnv === "PRODUCTION"
                        ? "border-[#1F5C45] bg-[#1F5C45]/10 text-[#141413] dark:border-[#5BB893] dark:bg-[#1F5C45]/20 dark:text-[#F2EFE9]"
                        : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]"
                    } ${!isApprovedForProduction ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    <p className="font-mono text-xs font-bold">PRODUCTION</p>
                    <p className="mt-0.5 font-sans text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      Live money &amp; dispatches
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreateEnv("SANDBOX")}
                    className={`cursor-pointer rounded-md border p-3 text-left transition ${
                      createEnv === "SANDBOX"
                        ? "border-[#B8860B] bg-[#B8860B]/10 text-[#141413] dark:border-[#D4A017] dark:bg-[#D4A017]/15 dark:text-[#F2EFE9]"
                        : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]"
                    }`}
                  >
                    <p className="font-mono text-xs font-bold">SANDBOX</p>
                    <p className="mt-0.5 font-sans text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      Mock responses &amp; testing
                    </p>
                  </button>
                </div>

                {!isApprovedForProduction && (
                  <p className="flex items-center gap-1.5 pt-1 font-mono text-[11px] text-[#B8860B] dark:text-[#D4A017]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    Production keys require approved access (Status: {applicationStatus}).
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="cursor-pointer rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-4 py-2 text-xs font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="cursor-pointer rounded-md bg-[#C84B2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B03E20] disabled:opacity-50 dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
                >
                  {creating ? <Spinner className="h-4 w-4" /> : "Authorize & Generate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Secret Shown Once Modal */}
      {newKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100E]/75 p-4">
          <div className="w-full max-w-lg rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="flex items-center gap-2.5 text-[#B8860B] dark:text-[#D4A017]">
              <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
              <h3 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                Store Your API Key Immediately
              </h3>
            </div>
            <p className="mt-2 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              This token is displayed <strong className="text-[#141413] dark:text-[#F2EFE9]">only once</strong> for cryptographic safety. Store it in your secure environment variables.
            </p>

            <div className="mt-4 rounded-md border border-[#2E2D28] bg-[#10100E] p-4">
              <div className="flex items-center justify-between gap-3">
                <code className="break-all font-mono text-xs font-semibold text-[#F2EFE9]">
                  {newKeyModal}
                </code>
                <button
                  onClick={() => copyKey(newKeyModal)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-[#2E2D28] bg-[#181815] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F2EFE9] hover:border-[#E2603C]/50"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#5BB893]" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setNewKeyModal(null)}
                className="cursor-pointer rounded-md bg-[#C84B2A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
              >
                I Have Stored My Key Safely
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
