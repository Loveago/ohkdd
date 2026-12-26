"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import { formatDateTime } from "@/lib/types";
import { KeyRound, Trash2, Copy } from "lucide-react";

interface KeyRow {
  id: string;
  name: string;
  prefix: string;
  active: boolean;
  lastUsedAt: string | null;
  requestCount: number;
  createdAt: string;
}

export function KeysPanel() {
  const { toast } = useToast();
  const [keys, setKeys] = React.useState<KeyRow[]>([]);
  const [name, setName] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [secret, setSecret] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/keys");
    const json = await res.json();
    setKeys(json.keys ?? []);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const create = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name || "Default key" }),
      });
      const json = await res.json();
      if (!res.ok) return toast(json.error ?? "Failed to create key", "error");
      setSecret(json.key.secret);
      setName("");
      load();
      toast("API key created", "success");
    } finally {
      setCreating(false);
    }
  };

  const toggle = async (id: string) => {
    await fetch(`/api/keys/${id}`, { method: "PATCH" });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/keys/${id}`, { method: "DELETE" });
    load();
    toast("Key deleted", "info");
  };

  return (
    <div className="space-y-4">
      {secret && (
        <div className="rounded-md border border-[#B8860B]/40 bg-[#B8860B]/10 p-4 dark:border-[#D4A017]/40 dark:bg-[#D4A017]/10">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:text-[#D4A017]">
            Copy your key now — it won&apos;t be shown again
          </p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 break-all rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-2.5 py-1.5 font-mono text-xs text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              {secret}
            </code>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(secret);
                toast("Copied", "info");
              }}
              className="rounded-md border-[#DFDBD2] dark:border-[#2E2D28]"
            >
              <Copy className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="keyName" className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Key name
          </Label>
          <Input
            id="keyName"
            placeholder="e.g. Production server"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border-[#DFDBD2] bg-[#FFFFFF] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
          />
        </div>
        <Button
          onClick={create}
          disabled={creating}
          className="rounded-md bg-[#C84B2A] text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
        >
          {creating ? <Spinner /> : <KeyRound className="h-4 w-4" strokeWidth={1.75} />} Generate key
        </Button>
      </div>

      {keys.length === 0 ? (
        <p className="py-6 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">No API keys yet.</p>
      ) : (
        <div className="divide-y divide-dashed divide-[#DFDBD2] dark:divide-[#2E2D28]">
          {keys.map((k) => (
            <div key={k.id} className="flex items-center gap-3 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-sans font-medium text-[#141413] dark:text-[#F2EFE9]">
                  {k.name}{" "}
                  <span
                    className={`ml-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      k.active
                        ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                        : "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]"
                    }`}
                  >
                    {k.active ? "active" : "disabled"}
                  </span>
                </p>
                <p className="font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">{k.prefix}••••</p>
                <p className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                  {k.requestCount} requests · created {formatDateTime(k.createdAt)}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toggle(k.id)}
                className="rounded-md border-[#DFDBD2] bg-[#F6F4EF] text-xs text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
              >
                {k.active ? "Disable" : "Enable"}
              </Button>
              <button
                onClick={() => remove(k.id)}
                className="cursor-pointer text-[#5C5A54] transition hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C]"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
