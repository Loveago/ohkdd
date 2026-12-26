"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { cleanDomain, buildStorefrontUrl } from "@/lib/storefront-utils";
import { Wallet, Search, X, ExternalLink, Pause, Play, Pencil, Trash2 } from "lucide-react";
import { EditStorefrontModal } from "./edit-storefront-modal";

interface StorefrontRow {
  id: string;
  userId: string;
  slug: string;
  name: string;
  status: string;
  isActive?: boolean;
  owner: string;
  ownerName?: string;
  ownerEmail?: string;
  balanceGHS: number;
  pendingBalanceGHS: number;
  orderCount: number;
  grossSalesGHS: number;
  commissionGHS: number;
}
interface Candidate {
  id: string;
  label: string;
}
interface WithdrawalRow {
  id: string;
  owner: string;
  amount: number; // GHS
  network: string;
  momoNumber: string;
  accountName: string;
  reference: string;
}
interface ApplicationRow {
  id: string;
  userId: string;
  name: string;
  slug: string;
  phone?: string | null;
  whatsappGroupLink?: string | null;
  owner: string;
  status: string;
  rejectionNote: string | null;
  requestedAt: string;
}

export function AdminStorefrontPanel({
  storefronts,
  candidates,
  pendingWithdrawals,
  applications,
  initialStorefrontEnabled = true,
}: {
  storefronts: StorefrontRow[];
  candidates: Candidate[];
  pendingWithdrawals: WithdrawalRow[];
  applications: ApplicationRow[];
  initialStorefrontEnabled?: boolean;
}) {
  const router = useRouter();
  const [storefrontDomain, setStorefrontDomain] = React.useState(() =>
    cleanDomain(process.env.NEXT_PUBLIC_STOREFRONT_DOMAIN, "")
  );
  React.useEffect(() => {
    if (!process.env.NEXT_PUBLIC_STOREFRONT_DOMAIN && typeof window !== "undefined") {
      setStorefrontDomain(cleanDomain(window.location.host, "localhost:3000"));
    }
  }, []);
  const [storefrontsActive, setStorefrontsActive] = React.useState(initialStorefrontEnabled);
  const [togglingMaster, setTogglingMaster] = React.useState(false);
  const [userId, setUserId] = React.useState(candidates[0]?.id ?? "");
  const [slug, setSlug] = React.useState("");
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [approveSlugs, setApproveSlugs] = React.useState<Record<string, string>>({});
  const [msg, setMsg] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Search / filter + Bulk selection + Wallet/Edit modal state
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [editTargetId, setEditTargetId] = React.useState<string | null>(null);
  const [adjustTarget, setAdjustTarget] = React.useState<StorefrontRow | null>(null);
  const [adjustDir, setAdjustDir] = React.useState<"CREDIT" | "DEBIT">("CREDIT");
  const [adjustAmount, setAdjustAmount] = React.useState("");
  const [adjustNote, setAdjustNote] = React.useState("");
  const [adjustBusy, setAdjustBusy] = React.useState(false);

  const totalBalanceGHS = React.useMemo(
    () => storefronts.reduce((sum, s) => sum + (s.balanceGHS || 0), 0),
    [storefronts]
  );
  const totalPendingGHS = React.useMemo(
    () => storefronts.reduce((sum, s) => sum + (s.pendingBalanceGHS || 0), 0),
    [storefronts]
  );
  const totalPendingWithdrawalGHS = React.useMemo(
    () => pendingWithdrawals.reduce((sum, w) => sum + (w.amount || 0), 0),
    [pendingWithdrawals]
  );
  const enabledCount = React.useMemo(
    () => storefronts.filter((s) => s.status === "ENABLED").length,
    [storefronts]
  );

  const statusCounts = React.useMemo(() => {
    const counts = {
      ALL: storefronts.length,
      ENABLED: 0,
      PAUSED: 0,
      SUSPENDED: 0,
      PENDING: 0,
      REJECTED: 0,
      NOT_ENABLED: 0,
    };
    for (const s of storefronts) {
      if (s.status === "ENABLED" && s.isActive === false) counts.PAUSED++;
      if (s.status === "ENABLED" && s.isActive !== false) counts.ENABLED++;
      else if (s.status === "SUSPENDED") counts.SUSPENDED++;
      else if (s.status === "PENDING") counts.PENDING++;
      else if (s.status === "REJECTED") counts.REJECTED++;
      else if (s.status === "NOT_ENABLED") counts.NOT_ENABLED++;
    }
    return counts;
  }, [storefronts]);

  const filteredStorefronts = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return storefronts.filter((s) => {
      if (statusFilter === "PAUSED") {
        if (!(s.status === "ENABLED" && s.isActive === false)) return false;
      } else if (statusFilter === "ENABLED") {
        if (!(s.status === "ENABLED" && s.isActive !== false)) return false;
      } else if (statusFilter !== "ALL" && s.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.owner.toLowerCase().includes(q)
      );
    });
  }, [storefronts, search, statusFilter]);

  const allVisibleSelected =
    filteredStorefronts.length > 0 &&
    filteredStorefronts.every((s) => selectedIds.includes(s.id));

  function toggleSelectAllVisible() {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredStorefronts.map((s) => s.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...filteredStorefronts.map((s) => s.id)]))
      );
    }
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function runBulkAction(action: "SUSPEND" | "REACTIVATE" | "REMOVE") {
    if (selectedIds.length === 0) return;
    if (action === "REMOVE") {
      const confirmed = window.confirm(
        `Permanently remove ${selectedIds.length} selected storefront${selectedIds.length === 1 ? "" : "s"}? This also removes their storefront products, orders, and reviews.`
      );
      if (!confirmed) return;
    }
    const ok = await call(
      "/api/admin/storefronts/bulk",
      { storefrontIds: selectedIds, action },
      `Bulk ${
        action === "SUSPEND"
          ? "suspend"
          : action === "REACTIVATE"
          ? "re-enable"
          : "remove"
      } completed for ${selectedIds.length} storefront${selectedIds.length === 1 ? "" : "s"}.`
    );
    if (ok) setSelectedIds([]);
  }

  async function toggleActive(sf: StorefrontRow) {
    const next = sf.isActive === false;
    await call(
      "/api/admin/storefronts",
      { userId: sf.userId, action: "TOGGLE_ACTIVE", isActive: next },
      `Storefront ${next ? "resumed" : "paused"} for ${sf.name}.`
    );
  }

  async function submitWalletAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustTarget) return;
    setAdjustBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/storefronts/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: adjustTarget.userId,
          direction: adjustDir,
          amountGHS: Number(adjustAmount),
          note: adjustNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Adjustment failed");
      setMsg({
        kind: "ok",
        text: `${adjustDir === "CREDIT" ? "Credited" : "Debited"} GHS ${Number(adjustAmount).toFixed(2)} ${adjustDir === "CREDIT" ? "to" : "from"} ${adjustTarget.name} (new balance: GHS ${Number(data.balanceGHS).toFixed(2)}).`,
      });
      setAdjustTarget(null);
      setAdjustAmount("");
      setAdjustNote("");
      router.refresh();
    } catch (err) {
      setMsg({ kind: "err", text: err instanceof Error ? err.message : "Adjustment failed" });
    } finally {
      setAdjustBusy(false);
    }
  }

  async function toggleMasterStorefronts() {
    setTogglingMaster(true);
    setMsg(null);
    try {
      const nextVal = !storefrontsActive;
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storefront_feature_enabled: nextVal ? "true" : "false" }),
      });
      if (!res.ok) throw new Error("Failed to update master storefront status");
      setStorefrontsActive(nextVal);
      setMsg({
        kind: "ok",
        text: nextVal
          ? "All storefronts have been enabled successfully."
          : "All storefronts have been disabled (maintenance mode active).",
      });
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Failed to update storefronts" });
    } finally {
      setTogglingMaster(false);
    }
  }

  async function call(url: string, body: unknown, okText: string) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Action failed");
      setMsg({ kind: "ok", text: okText });
      router.refresh();
      return true;
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Action failed" });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function enable(e: React.FormEvent) {
    e.preventDefault();
    const ok = await call("/api/admin/storefronts", { userId, action: "ENABLE", slug: slug || undefined }, "Storefront enabled.");
    if (ok) {
      setSlug("");
      setUserId(candidates.filter((c) => c.id !== userId)[0]?.id ?? "");
    }
  }

  async function setStatus(sf: StorefrontRow, action: "SUSPEND" | "REVOKE" | "REACTIVATE") {
    await call(
      "/api/admin/storefronts",
      { userId: sf.userId, action },
      `Storefront ${
        action === "SUSPEND"
          ? "suspended"
          : action === "REACTIVATE"
          ? "re-enabled"
          : "revoked"
      }.`
    );
  }

  async function reviewWithdrawal(id: string, action: "APPROVE" | "REJECT") {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/withdrawals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, adminNote: notes[id] ?? "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Action failed");
      setMsg({ kind: "ok", text: `Withdrawal ${action === "APPROVE" ? "approved — wallet debited" : "rejected"}.` });
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Action failed" });
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "h-10 w-full rounded-lg border border-[#DFDBD2] px-3 text-sm text-[#141413] placeholder:text-[#5C5A54]/70 dark:border-[#2E2D28] dark:bg-transparent dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60";

  return (
    <div className="space-y-6">
      {msg && (
        <p className={`rounded-lg px-3 py-2 text-sm ${msg.kind === "ok" ? "bg-forest-500/10 text-forest-500 dark:bg-forest-500/10 dark:text-[#34966F]" : "bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#B3261E]/20 dark:text-[#E05A4F]"}`}>
          {msg.text}
        </p>
      )}

      {/* 4-Cell Storefront Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-lg border border-[#DFDBD2] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DFDBD2] dark:border-[#2E2D28] dark:bg-[#181815] dark:divide-[#2E2D28]">
        <div className="px-4 py-3.5 border-r lg:border-r-0 border-[#DFDBD2] dark:border-[#2E2D28]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            Storefronts
          </p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {storefronts.length}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#1F5C45] dark:text-[#4FA886]">
            {enabledCount} live
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            Available Wallets
          </p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
            GHS {totalBalanceGHS.toFixed(2)}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
            Withdrawable total
          </p>
        </div>
        <div className="px-4 py-3.5 border-r lg:border-r-0 border-[#DFDBD2] dark:border-[#2E2D28]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            Pending Clearing
          </p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#8F6700] dark:text-[#E5B842]">
            GHS {totalPendingGHS.toFixed(2)}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
            Awaiting delivery
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            Pending Payouts
          </p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
            GHS {totalPendingWithdrawalGHS.toFixed(2)}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
            {pendingWithdrawals.length} request{pendingWithdrawals.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* Master Storefront Killswitch Card */}
      <div className={`rounded-lg border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition ${
        storefrontsActive
          ? "border-forest-500/30 bg-forest-500/50 dark:border-forest-500/20 dark:bg-forest-500/5"
          : "border-[#B8860B]/30 bg-[#B8860B]/10 dark:border-[#E5B842]/30 dark:bg-[#B8860B]/15"
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${storefrontsActive ? "bg-forest-500 animate-pulse" : "bg-[#B8860B]"}`} />
            <h3 className="text-sm font-bold text-[#141413] dark:text-white">
              Master Storefront Status: {storefrontsActive ? "All Storefronts Active" : "All Storefronts Disabled"}
            </h3>
          </div>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
            {storefrontsActive
              ? "All customer-facing storefronts are operational and accepting orders."
              : "All customer storefront links are currently disabled and show maintenance mode."}
          </p>
        </div>
        <button
          type="button"
          disabled={busy || togglingMaster}
          onClick={toggleMasterStorefronts}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition shadow-sm ${
            storefrontsActive
              ? "bg-[#B8860B] text-white hover:bg-[#9A6E08]"
              : "bg-forest-500 text-white hover:bg-forest-500"
          }`}
        >
          {togglingMaster ? "Updating…" : storefrontsActive ? "Disable All Storefronts" : "Enable All Storefronts"}
        </button>
      </div>

      {/* Store applications (user-submitted) */}
      <section>
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#5C5A54]">
          Store applications ({applications.filter((a) => a.status === "PENDING").length} pending)
        </h2>
        <div className="space-y-3">
          {applications.length === 0 && (
            <p className="rounded-lg border border-dashed border-[#DFDBD2] p-6 text-center text-sm text-[#5C5A54] dark:border-[#2E2D28]">
              No store applications yet. Users apply from their dashboard with a store name.
            </p>
          )}
          {applications.map((a) => (
            <div key={a.id} className="rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#141413] dark:text-white">
                    {a.name}
                    <span className="ml-2 rounded-full bg-[#EDEAE2] px-2 py-0.5 text-xs font-semibold text-[#5C5A54] dark:bg-[#2E2D28]">
                      {a.status === "PENDING" ? "Under review" : "Rejected"}
                    </span>
                  </p>
                  <p className="text-xs text-[#5C5A54]">
                    {a.owner} · applied {a.requestedAt}
                    {a.rejectionNote ? ` · last note: “${a.rejectionNote}”` : ""}
                  </p>
                  {(a.phone || a.whatsappGroupLink) && (
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
                      {a.phone && (
                        <span className="text-[#5C5A54] dark:text-[#D4CFC5]">
                          <strong>Tel:</strong> {a.phone}
                        </span>
                      )}
                      {a.whatsappGroupLink && (
                        <a
                          href={a.whatsappGroupLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-forest-500 hover:underline dark:text-[#34966F]"
                        >
                          WhatsApp Group Link ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
                {a.status === "PENDING" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#5C5A54]">/store/</span>
                      <input
                        value={approveSlugs[a.id] ?? a.slug}
                        onChange={(e) =>
                          setApproveSlugs((s) => ({ ...s, [a.id]: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))
                        }
                        className={`${inputCls} h-9 w-48 pl-14 text-xs`}
                        aria-label="Public store address"
                      />
                    </div>
                    <button
                      onClick={() => call("/api/admin/storefronts", { userId: a.userId, action: "APPROVE", slug: approveSlugs[a.id] ?? a.slug }, "Application approved — store is live.")}
                      disabled={busy}
                      className="h-9 rounded-lg bg-forest-500 px-3 text-xs font-semibold text-white hover:bg-forest-500 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <input
                      value={notes[a.id] ?? ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))}
                      placeholder="Reason (optional)"
                      className="h-9 w-40 rounded-lg border border-[#DFDBD2] px-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 dark:border-[#2E2D28] dark:bg-transparent dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60"
                    />
                    <button
                      onClick={() => call("/api/admin/storefronts", { userId: a.userId, action: "REJECT", note: notes[a.id] ?? "" }, "Application rejected.")}
                      disabled={busy}
                      className="h-9 rounded-lg bg-[#B3261E] px-3 text-xs font-semibold text-white hover:bg-[#B3261E] disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-[#5C5A54]">The user can re-apply from their dashboard.</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Enable form */}
      <form onSubmit={enable} className="flex flex-wrap items-center gap-3 rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C5A54]">Enable storefront</h2>
        <select value={userId} onChange={(e) => setUserId(e.target.value)} className={`${inputCls} max-w-xs dark:bg-[#181815]`} required>
          {candidates.length === 0 && <option value="">No eligible users</option>}
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <div className="relative flex-1 min-w-56">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#5C5A54]">/store/</span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
            placeholder="store-address e.g. kofi-data"
            pattern="[a-z0-9][a-z0-9-]{2,31}"
            required
            className={`${inputCls} pl-16`}
          />
        </div>
        <button type="submit" disabled={busy || candidates.length === 0} className="h-10 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50">
          Enable
        </button>
      </form>

      {/* Search & Status Filter Pills Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search store name, slug, or owner…"
              className="h-9 w-full rounded-md border border-[#DFDBD2] bg-white pl-9 pr-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: "All", count: statusCounts.ALL },
                { id: "ENABLED", label: "Live", count: statusCounts.ENABLED },
                { id: "PAUSED", label: "Paused", count: statusCounts.PAUSED },
                { id: "SUSPENDED", label: "Suspended", count: statusCounts.SUSPENDED },
                { id: "PENDING", label: "Pending", count: statusCounts.PENDING },
                { id: "REJECTED", label: "Rejected", count: statusCounts.REJECTED },
                { id: "NOT_ENABLED", label: "Revoked", count: statusCounts.NOT_ENABLED },
              ] as const
            ).map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-sm border px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-white"
                      : "border-[#DFDBD2] bg-white text-[#5C5A54] hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                  }`}
                >
                  {f.label} ({f.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 px-4 py-2.5 dark:border-[#E2603C]/40 dark:bg-[#E2603C]/15">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] underline cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => runBulkAction("SUSPEND")}
                className="rounded-md bg-[#B8860B] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#9A6E08] disabled:opacity-50 cursor-pointer"
              >
                Bulk Suspend
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => runBulkAction("REACTIVATE")}
                className="rounded-md bg-[#1F5C45] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#184836] disabled:opacity-50 cursor-pointer"
              >
                Bulk Re-enable
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => runBulkAction("REMOVE")}
                className="inline-flex items-center gap-1 rounded-md bg-[#B3261E] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#8E1E18] disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Bulk Remove
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Storefront list with Wallet Balances, Bulk Select & Edit Controls */}
      <div className="overflow-x-auto rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
            <tr>
              <th className="pl-4 pr-2 py-2.5 w-8">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAllVisible}
                  aria-label="Select all visible storefronts"
                  className="rounded-sm accent-[#C84B2A] cursor-pointer"
                />
              </th>
              <th className="px-4 py-2.5">Owner &amp; Store</th>
              <th className="px-4 py-2.5 text-right">Available Bal</th>
              <th className="px-4 py-2.5 text-right">Pending Bal</th>
              <th className="px-4 py-2.5 text-right">Orders / Sales</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
            {filteredStorefronts.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-xs text-[#5C5A54]">No storefronts match your filter.</td></tr>
            )}
            {filteredStorefronts.map((s) => (
              <tr
                key={s.id}
                className={`transition-colors ${
                  selectedIds.includes(s.id)
                    ? "bg-[#C84B2A]/5 dark:bg-[#E2603C]/10"
                    : "hover:bg-[#F6F4EF]/60 dark:hover:bg-[#22221E]/40"
                }`}
              >
                <td className="pl-4 pr-2 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(s.id)}
                    onChange={() => toggleSelectOne(s.id)}
                    aria-label={`Select ${s.name}`}
                    className="rounded-sm accent-[#C84B2A] cursor-pointer"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">{s.name}</span>
                    <a
                      href={buildStorefrontUrl(s.slug, storefrontDomain)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 hover:text-brand-500 dark:text-brand-400"
                      title={`Open /store/${s.slug}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                    /{s.slug} · {s.owner}
                  </p>
                </td>
                <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886] whitespace-nowrap">
                  GHS {s.balanceGHS.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#8F6700] dark:text-[#E5B842] whitespace-nowrap">
                  GHS {s.pendingBalanceGHS.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <p className="font-mono text-xs font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {s.orderCount} orders
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                    GHS {s.grossSalesGHS.toFixed(2)} gross
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${s.status === "ENABLED" ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4FA886]/30 dark:text-[#4FA886]" : s.status === "SUSPENDED" ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#7A5900] dark:border-[#E5B842]/30 dark:text-[#E5B842]" : s.status === "PENDING" ? "border-brand-500/30 bg-brand-500/10 text-brand-700 dark:text-brand-300" : s.status === "REJECTED" ? "border-[#B3261E]/30 bg-[#B3261E]/10 text-[#B3261E] dark:border-[#E05A4F]/30 dark:text-[#E05A4F]" : "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#2E2D28]"}`}>
                      {s.status}
                    </span>
                    {s.status === "ENABLED" && s.isActive === false && (
                      <span className="rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#7A5900] dark:text-[#E5B842]">
                        Paused
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setEditTargetId(s.id)}
                      disabled={busy}
                      className="inline-flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] cursor-pointer disabled:opacity-50"
                      title="Edit store slug, name, WhatsApp link & packages"
                    >
                      <Pencil className="h-3 w-3 text-[#C84B2A] dark:text-[#E2603C]" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAdjustTarget(s);
                        setAdjustDir("CREDIT");
                        setAdjustAmount("");
                        setAdjustNote("");
                      }}
                      disabled={busy}
                      className="inline-flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] cursor-pointer disabled:opacity-50"
                      title="Credit or debit storefront wallet"
                    >
                      <Wallet className="h-3 w-3 text-[#C84B2A] dark:text-[#E2603C]" />
                      Wallet
                    </button>

                    {s.status === "ENABLED" && (
                      <button
                        type="button"
                        onClick={() => toggleActive(s)}
                        disabled={busy}
                        className="inline-flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:text-[#F2EFE9] cursor-pointer disabled:opacity-50"
                      >
                        {s.isActive === false ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                        {s.isActive === false ? "Resume" : "Pause"}
                      </button>
                    )}

                    {s.status === "ENABLED" ? (
                      <button onClick={() => setStatus(s, "SUSPEND")} disabled={busy} className="rounded-md bg-[#B8860B] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#9A6E08] cursor-pointer disabled:opacity-50">
                        Suspend
                      </button>
                    ) : s.status === "SUSPENDED" ? (
                      <>
                        <button
                          onClick={() => setStatus(s, "REACTIVATE")}
                          disabled={busy}
                          className="rounded-md bg-[#1F5C45] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#184836] cursor-pointer disabled:opacity-50"
                        >
                          Re-enable
                        </button>
                        <button
                          onClick={() => setStatus(s, "REVOKE")}
                          disabled={busy}
                          className="rounded-md bg-[#B3261E] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#8E1E18] cursor-pointer disabled:opacity-50"
                        >
                          Revoke
                        </button>
                      </>
                    ) : s.status === "NOT_ENABLED" || s.status === "REJECTED" ? (
                      <button
                        onClick={() => setStatus(s, "REACTIVATE")}
                        disabled={busy}
                        className="rounded-md bg-[#1F5C45] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#184836] cursor-pointer disabled:opacity-50"
                      >
                        Re-enable
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Storefront Modal (identity, slug, WhatsApp, payout, packages) */}
      {editTargetId && (
        <EditStorefrontModal
          storefrontId={editTargetId}
          onClose={() => setEditTargetId(null)}
          onSaved={(message) => {
            setEditTargetId(null);
            setMsg({ kind: "ok", text: message });
            router.refresh();
          }}
        />
      )}

      {/* Wallet Adjustment Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#10100E]/65 backdrop-blur-[2px]"
            onClick={() => !adjustBusy && setAdjustTarget(null)}
          />
          <form
            onSubmit={submitWalletAdjust}
            className="relative z-10 w-full max-w-md rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white p-5 space-y-4 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#C84B2A] dark:text-[#E2603C]">
                  Storefront Wallet Control
                </p>
                <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                  {adjustTarget.name}
                </h3>
                <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                  Current available: <strong className="text-[#1F5C45] dark:text-[#4FA886]">GHS {adjustTarget.balanceGHS.toFixed(2)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                disabled={adjustBusy}
                className="rounded-sm border border-[#DFDBD2] p-1 text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:text-[#9A968C] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-1 dark:border-[#2E2D28] dark:bg-[#10100E]">
              {(["CREDIT", "DEBIT"] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setAdjustDir(dir)}
                  className={`h-8 rounded-sm font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    adjustDir === dir
                      ? dir === "CREDIT"
                        ? "bg-[#1F5C45] text-white"
                        : "bg-[#B3261E] text-white"
                      : "text-[#5C5A54] dark:text-[#9A968C]"
                  }`}
                >
                  {dir === "CREDIT" ? "+ Credit" : "− Debit"}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Amount (GHS)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="50.00"
                className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-sm tabular-nums text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Reason / Audit Note
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder="e.g. Commission correction or manual payout"
                className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-xs text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
              />
            </div>

            <button
              type="submit"
              disabled={adjustBusy}
              className={`h-10 w-full rounded-md font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors cursor-pointer disabled:opacity-50 ${
                adjustDir === "CREDIT" ? "bg-[#1F5C45] hover:bg-[#184836]" : "bg-[#B3261E] hover:bg-[#8E1E18]"
              }`}
            >
              {adjustBusy ? "Applying…" : `Confirm ${adjustDir === "CREDIT" ? "Credit" : "Debit"}`}
            </button>
          </form>
        </div>
      )}

      {/* Pending withdrawals */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C5A54]">Pending withdrawals ({pendingWithdrawals.length})</h2>
          <a href="/admin/storefronts/withdrawals" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Open Dedicated Withdrawals Page →
          </a>
        </div>
        <div className="space-y-3">
          {pendingWithdrawals.length === 0 && (
            <p className="rounded-lg border border-dashed border-[#DFDBD2] p-6 text-center text-sm text-[#5C5A54] dark:border-[#2E2D28]">No withdrawal requests awaiting review.</p>
          )}
          {pendingWithdrawals.map((w) => (
            <div key={w.id} className="rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#141413] dark:text-white">GHS {w.amount.toFixed(2)} · {w.network} {w.momoNumber}</p>
                  <p className="text-xs text-[#5C5A54]">{w.owner} · {w.accountName} · Ref {w.reference}</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={notes[w.id] ?? ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [w.id]: e.target.value }))}
                    placeholder="Note (optional)"
                    className="h-9 w-44 rounded-lg border border-[#DFDBD2] px-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 dark:border-[#2E2D28] dark:bg-transparent dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60"
                  />
                  <button onClick={() => reviewWithdrawal(w.id, "APPROVE")} disabled={busy} className="h-9 rounded-lg bg-forest-500 px-3 text-xs font-semibold text-white hover:bg-forest-500 disabled:opacity-50">
                    Approve &amp; pay
                  </button>
                  <button onClick={() => reviewWithdrawal(w.id, "REJECT")} disabled={busy} className="h-9 rounded-lg bg-[#B3261E] px-3 text-xs font-semibold text-white hover:bg-[#B3261E] disabled:opacity-50">
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
