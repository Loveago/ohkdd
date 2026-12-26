"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sliders, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

interface Pkg {
  id: string;
  network: string;
  gbAmount: number;
  name: string;
  cost: number; // GHS
}
interface Prod {
  packageId: string;
  sellingPrice: number; // GHS
  isActive: boolean;
}

const NETWORK_STYLES: Record<string, string> = {
  MTN: "border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]",
  TELECEL: "border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]",
  AIRTELTIGO: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]",
};

export function PricingEditor({
  packages,
  products,
  minMarkup = 0,
  maxMarkup = null,
  disabled,
}: {
  packages: Pkg[];
  products: Prod[];
  minMarkup?: number;
  maxMarkup?: number | null;
  disabled: boolean;
}) {
  const router = useRouter();
  const [packageList, setPackageList] = React.useState<Pkg[]>(packages);
  const [productList, setProductList] = React.useState<Prod[]>(products);
  const byId = React.useMemo(() => new Map(productList.map((p) => [p.packageId, p])), [productList]);

  const [prices, setPrices] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(packages.map((p) => [p.id, byId.get(p.id)?.sellingPrice?.toFixed(2) ?? p.cost.toFixed(2)]))
  );

  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [bulkMarkup, setBulkMarkup] = React.useState("");
  const [filter, setFilter] = React.useState<string>("MTN");
  const [msg, setMsg] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [bulkBusy, setBulkBusy] = React.useState(false);
  const [syncing, setSyncing] = React.useState(false);

  // Sync state if props change
  React.useEffect(() => {
    setPackageList(packages);
  }, [packages]);

  React.useEffect(() => {
    setProductList(products);
    const map = new Map(products.map((p) => [p.packageId, p]));
    setPrices((prev) => {
      const next: Record<string, string> = { ...prev };
      for (const pkg of packages) {
        if (next[pkg.id] !== undefined) continue;
        const prod = map.get(pkg.id);
        next[pkg.id] = prod ? prod.sellingPrice.toFixed(2) : pkg.cost.toFixed(2);
      }
      return next;
    });
  }, [products, packages]);

  // Non-blocking auto-sync on mount (runs once, never in a loop)
  const refreshData = React.useCallback(async (overwritePrices = false) => {
    try {
      const res = await fetch("/api/storefront/products");
      if (!res.ok) return;
      const data = await res.json();
      const pkgs: Pkg[] = Array.isArray(data.packages) ? data.packages : [];
      if (pkgs.length > 0) {
        setPackageList(pkgs);
      }
      if (Array.isArray(data.products)) {
        const prods: Prod[] = data.products.map((p: any) => ({
          packageId: p.packageId,
          sellingPrice: p.sellingPrice / 100,
          isActive: p.isActive,
        }));
        setProductList(prods);
        const pMap = new Map(prods.map((p) => [p.packageId, p]));
        setPrices((prev) => {
          const next: Record<string, string> = { ...prev };
          for (const pkg of pkgs) {
            if (!overwritePrices && next[pkg.id] !== undefined) continue;
            const match = pMap.get(pkg.id);
            next[pkg.id] = match ? match.sellingPrice.toFixed(2) : pkg.cost.toFixed(2);
          }
          return next;
        });
      }
    } catch {
      // non-blocking
    }
  }, []);

  React.useEffect(() => {
    refreshData(false);
  }, [refreshData]);

  const visible = React.useMemo(() => {
    return [...packageList]
      .filter((p) => filter === "ALL" || p.network === filter)
      .sort((a, b) => {
        if (filter === "ALL" && a.network !== b.network) {
          return a.network.localeCompare(b.network);
        }
        return a.gbAmount - b.gbAmount;
      });
  }, [packageList, filter]);

  const allVisibleSelected = visible.length > 0 && visible.every((p) => selected.has(p.id));

  const toggleAllVisible = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        for (const p of visible) next.delete(p.id);
      } else {
        for (const p of visible) next.add(p.id);
      }
      return next;
    });
  };

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  async function syncPricesWithProfile() {
    setSyncing(true);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/products/sync", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to sync storefront prices");
      setMsg({ kind: "ok", text: data.message || "Storefront package prices synced with your pricing profile!" });
      await refreshData(true);
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Failed to sync storefront prices" });
    } finally {
      setSyncing(false);
    }
  }

  async function savePrice(packageId: string) {
    const val = parseFloat(prices[packageId] || "0");
    if (isNaN(val) || val <= 0) {
      setMsg({ kind: "err", text: "Please enter a valid retail price" });
      return;
    }
    setSavingId(packageId);
    setMsg(null);
    try {
      const currentProd = byId.get(packageId);
      const res = await fetch("/api/storefront/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          sellingPrice: val,
          isActive: currentProd?.isActive ?? true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save retail price");
      setMsg({ kind: "ok", text: "Product retail price calibrated and live." });
      setProductList((prev) => {
        const next = prev.filter((p) => p.packageId !== packageId);
        next.push({
          packageId,
          sellingPrice: data.product.sellingPrice / 100,
          isActive: data.product.isActive,
        });
        return next;
      });
      setPrices((prev) => ({ ...prev, [packageId]: (data.product.sellingPrice / 100).toFixed(2) }));
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Failed to save retail price" });
    } finally {
      setSavingId(null);
    }
  }

  async function toggleActive(packageId: string, isActive: boolean) {
    const currentPrice = parseFloat(prices[packageId] || "0") || (byId.get(packageId)?.sellingPrice ?? 0);
    setTogglingId(packageId);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          sellingPrice: currentPrice,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update package state");
      setProductList((prev) => {
        const next = prev.filter((p) => p.packageId !== packageId);
        next.push({
          packageId,
          sellingPrice: data.product.sellingPrice / 100,
          isActive: data.product.isActive,
        });
        return next;
      });
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Failed to update package state" });
    } finally {
      setTogglingId(null);
    }
  }

  async function applyBulk() {
    setBulkBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageIds: [...selected], markupPercent: parseFloat(bulkMarkup || "0") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Bulk calibration failed");
      setMsg({ kind: "ok", text: `Updated ${data.updated} product packages across storefront` });
      setSelected(new Set());
      await refreshData(true);
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Bulk calibration failed" });
    } finally {
      setBulkBusy(false);
    }
  }

  // Silence unused prop lint if min/max aren't displayed inline
  void minMarkup;
  void maxMarkup;

  const networkTabs = Array.from(
    new Set(["MTN", "TELECEL", "AIRTELTIGO", ...packageList.map((p) => p.network)])
  );

  return (
    <div className="space-y-5">
      {msg && (
        <div
          className={`flex items-center gap-2.5 rounded-md border px-4 py-3 text-xs font-medium ${
            msg.kind === "ok"
              ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
              : "border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
          }`}
        >
          {msg.kind === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          )}
          <span>{msg.text}</span>
        </div>
      )}
      {disabled && (
        <div className="flex items-center gap-2.5 rounded-md border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 px-4 py-3 text-xs font-medium text-[#8F6706] dark:text-[#D4A22A]">
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Your reseller storefront is inactive — pricing matrix is operating in read-only mode.</span>
        </div>
      )}

      {/* Bulk Markup Command Bar */}
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] p-2 text-[#C84B2A] dark:text-[#E2603C]">
              <Sliders className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                Batch Margin Calibration
              </p>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Apply a uniform profit markup on top of wholesale cost for selected packages.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={syncPricesWithProfile}
              disabled={syncing || disabled}
              type="button"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#1F5C45]/35 dark:border-[#4FA685]/40 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 px-3.5 text-[11px] font-mono uppercase tracking-wider font-medium text-[#1F5C45] dark:text-[#4FA685] hover:bg-[#1F5C45]/15 dark:hover:bg-[#4FA685]/20 disabled:opacity-40 transition-colors cursor-pointer"
              title="Sync all storefront package prices directly from your active pricing profile"
            >
              {syncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>Sync Prices</span>
            </button>
            <div className="relative flex-1 sm:flex-none">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                GHS
              </span>
              <input
                value={bulkMarkup}
                onChange={(e) => setBulkMarkup(e.target.value)}
                placeholder="2.00"
                inputMode="decimal"
                className="h-9 w-full sm:w-28 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] pl-11 pr-3 font-mono text-xs tabular-nums font-medium text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none"
              />
            </div>
            <button
              onClick={applyBulk}
              disabled={bulkBusy || selected.size === 0 || disabled}
              className="inline-flex h-9 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-4 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
            >
              {bulkBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
              <span>Apply ({selected.size})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Network Underline Filter Strip */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        {networkTabs.map((n) => {
          const isActive = filter === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => setFilter(n)}
              className={`-mb-px border-b-2 px-4 py-2.5 text-[11px] font-mono uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? "border-[#C84B2A] dark:border-[#E2603C] text-[#141413] dark:text-[#F2EFE9] font-semibold"
                  : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>

      {/* Architectural Pricing Matrix Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815]">
        {/* Mobile Rows (sm:hidden) */}
        <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] sm:hidden">
          {visible.map((p) => {
            const prod = byId.get(p.id);
            const priceVal = parseFloat(prices[p.id] || "0");
            const markup = prod || priceVal > 0 ? (priceVal || prod?.sellingPrice || 0) - p.cost : null;
            const isSaving = savingId === p.id;
            const isToggling = togglingId === p.id;
            const isBusy = disabled || isSaving || isToggling;
            const checked = selected.has(p.id);

            return (
              <div
                key={p.id}
                className={`p-4 space-y-3 ${checked ? "bg-[#C84B2A]/5 dark:bg-[#E2603C]/5" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(p.id)}
                      disabled={isBusy}
                      className="rounded-sm border-[#DFDBD2] dark:border-[#2E2D28] accent-[#C84B2A] dark:accent-[#E2603C]"
                      aria-label={`Select ${p.network} ${p.gbAmount} GB`}
                    />
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase ${NETWORK_STYLES[p.network] ?? "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]"}`}>
                      {p.network}
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {p.gbAmount} GB
                    </span>
                  </div>
                  {prod && (
                    <button
                      type="button"
                      onClick={() => toggleActive(p.id, !prod.isActive)}
                      disabled={isBusy}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider border transition-colors cursor-pointer ${
                        prod.isActive
                          ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
                          : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]"
                      }`}
                    >
                      {isToggling && <Loader2 className="h-2.5 w-2.5 animate-spin" strokeWidth={1.75} />}
                      <span className={`h-1.5 w-1.5 rounded-full ${prod.isActive ? "bg-[#1F5C45] dark:bg-[#4FA685]" : "bg-[#5C5A54] dark:bg-[#9A968C]"}`} />
                      <span>{prod.isActive ? "Listed" : "Hidden"}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#5C5A54] dark:text-[#9A968C]">
                    Wholesale: <strong className="text-[#141413] dark:text-[#F2EFE9]">GHS {p.cost.toFixed(2)}</strong>
                  </span>
                  <span
                    className={`font-semibold ${
                      markup != null && markup < 0
                        ? "text-red-700 dark:text-red-400"
                        : "text-[#1F5C45] dark:text-[#4FA685]"
                    }`}
                  >
                    {markup != null
                      ? markup < 0
                        ? `−GHS ${Math.abs(markup).toFixed(2)}`
                        : `+GHS ${markup.toFixed(2)}`
                      : "—"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      GHS
                    </span>
                    <input
                      value={prices[p.id]}
                      onChange={(e) => setPrices((s) => ({ ...s, [p.id]: e.target.value }))}
                      placeholder="0.00"
                      inputMode="decimal"
                      disabled={isBusy}
                      className="h-9 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] pl-11 pr-3 font-mono text-xs tabular-nums font-semibold text-[#141413] dark:text-[#F2EFE9] focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => savePrice(p.id)}
                    disabled={isBusy}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-4 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
                    <span>Save</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View (hidden sm:block) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#22221E]/60 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                    disabled={disabled || visible.length === 0}
                    className="rounded-sm border-[#DFDBD2] dark:border-[#2E2D28] accent-[#C84B2A] dark:accent-[#E2603C]"
                    aria-label="Select all visible packages"
                  />
                </th>
                <th className="px-4 py-3">Network</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3 text-right">Wholesale Cost</th>
                <th className="px-4 py-3 text-right">Retail Price (GHS)</th>
                <th className="px-4 py-3 text-right">Margin / Profit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] font-mono tabular-nums">
              {visible.map((p) => {
                const prod = byId.get(p.id);
                const priceVal = parseFloat(prices[p.id] || "0");
                const markup = prod || priceVal > 0 ? (priceVal || prod?.sellingPrice || 0) - p.cost : null;
                const isSaving = savingId === p.id;
                const isToggling = togglingId === p.id;
                const isBusy = disabled || isSaving || isToggling;
                const checked = selected.has(p.id);

                return (
                  <tr
                    key={p.id}
                    className={`transition-colors ${
                      checked
                        ? "bg-[#C84B2A]/6 dark:bg-[#E2603C]/8"
                        : "hover:bg-[#F6F4EF]/80 dark:hover:bg-[#22221E]/45"
                    }`}
                  >
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(p.id)}
                        disabled={isBusy}
                        className="rounded-sm border-[#DFDBD2] dark:border-[#2E2D28] accent-[#C84B2A] dark:accent-[#E2603C]"
                        aria-label={`Select ${p.network} ${p.gbAmount} GB`}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase ${NETWORK_STYLES[p.network] ?? "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]"}`}>
                        {p.network}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">{p.gbAmount} GB</span>
                      {p.name && (
                        <span className="ml-2 font-sans text-[11px] text-[#5C5A54] dark:text-[#9A968C] hidden lg:inline">
                          {p.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#5C5A54] dark:text-[#9A968C]">
                      GHS {p.cost.toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <input
                        value={prices[p.id]}
                        onChange={(e) => setPrices((s) => ({ ...s, [p.id]: e.target.value }))}
                        placeholder="0.00"
                        inputMode="decimal"
                        disabled={isBusy}
                        aria-label={`Retail price for ${p.network} ${p.gbAmount} GB`}
                        className="h-8 w-24 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-2.5 text-right font-mono text-xs tabular-nums font-semibold text-[#141413] dark:text-[#F2EFE9] focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span
                        className={`font-semibold ${
                          markup != null && markup < 0
                            ? "text-red-700 dark:text-red-400"
                            : "text-[#1F5C45] dark:text-[#4FA685]"
                        }`}
                      >
                        {markup != null
                          ? markup < 0
                            ? `−GHS ${Math.abs(markup).toFixed(2)}`
                            : `+GHS ${markup.toFixed(2)}`
                          : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      {prod ? (
                        <button
                          type="button"
                          onClick={() => toggleActive(p.id, !prod.isActive)}
                          disabled={isBusy}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider border transition-colors cursor-pointer ${
                            prod.isActive
                              ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
                              : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]"
                          }`}
                        >
                          {isToggling && <Loader2 className="h-2.5 w-2.5 animate-spin" strokeWidth={1.75} />}
                          <span className={`h-1.5 w-1.5 rounded-full ${prod.isActive ? "bg-[#1F5C45] dark:bg-[#4FA685]" : "bg-[#5C5A54] dark:bg-[#9A968C]"}`} />
                          <span>{prod.isActive ? "Listed" : "Hidden"}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                          Unpublished
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => savePrice(p.id)}
                        disabled={isBusy}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-3 text-[10px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        {isSaving && <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.75} />}
                        <span>Save</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
