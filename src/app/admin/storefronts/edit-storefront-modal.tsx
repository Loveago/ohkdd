"use client";

import * as React from "react";
import { X, Loader2, Save, Store, Package } from "lucide-react";

interface EditableStorefront {
  id: string;
  userId: string;
  ownerName: string;
  ownerEmail: string;
  slug: string;
  name: string;
  description: string;
  phone: string;
  whatsapp: string;
  whatsappGroupLink: string;
  email: string;
  location: string;
  notice: string;
  contactText: string;
  whatsappLabel: string;
  payoutNetwork: string;
  payoutNumber: string;
  payoutAccountName: string;
  status: string;
  isActive: boolean;
  reviewsEnabled: boolean;
  afaEnabled: boolean;
}

interface EditablePackage {
  id: string;
  packageId: string;
  network: string;
  name: string;
  gbAmount: number;
  retailPriceGHS: number;
  sellingPriceGHS: number;
  isActive: boolean;
  catalogActive: boolean;
}

export function EditStorefrontModal({
  storefrontId,
  onClose,
  onSaved,
}: {
  storefrontId: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [tab, setTab] = React.useState<"identity" | "packages">("identity");
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<EditableStorefront | null>(null);
  const [packages, setPackages] = React.useState<EditablePackage[]>([]);
  const [pkgNetFilter, setPkgNetFilter] = React.useState<string>("ALL");

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/admin/storefronts/${storefrontId}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load storefront");
        if (active) {
          setForm(data.storefront);
          setPackages(data.packages ?? []);
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load storefront");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [storefrontId]);

  const updateField = <K extends keyof EditableStorefront>(key: K, value: EditableStorefront[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const updatePkg = (id: string, patch: Partial<EditablePackage>) => {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const networks = React.useMemo(
    () => Array.from(new Set(packages.map((p) => p.network))),
    [packages]
  );

  const visiblePackages = React.useMemo(
    () => (pkgNetFilter === "ALL" ? packages : packages.filter((p) => p.network === pkgNetFilter)),
    [packages, pkgNetFilter]
  );

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/storefronts/${storefrontId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          description: form.description,
          phone: form.phone,
          whatsapp: form.whatsapp,
          whatsappGroupLink: form.whatsappGroupLink,
          email: form.email,
          location: form.location,
          notice: form.notice,
          contactText: form.contactText,
          whatsappLabel: form.whatsappLabel,
          payoutNetwork: form.payoutNetwork,
          payoutNumber: form.payoutNumber,
          payoutAccountName: form.payoutAccountName,
          status: form.status,
          isActive: form.isActive,
          reviewsEnabled: form.reviewsEnabled,
          afaEnabled: form.afaEnabled,
          packages: packages.map((p) => ({
            id: p.id,
            sellingPriceGHS: Number(p.sellingPriceGHS),
            isActive: p.isActive,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save storefront");
      onSaved(`Saved changes to ${form.name} (/${data.storefront.slug}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save storefront");
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "h-9 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]";
  const labelCls =
    "block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-[#10100E]/65 backdrop-blur-[2px]"
        onClick={() => !saving && onClose()}
      />
      <form
        onSubmit={handleSave}
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#DFDBD2] bg-[#F6F4EF] px-5 py-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#C84B2A] dark:text-[#E2603C]">
              Edit Storefront
            </p>
            <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
              {form ? form.name : "Loading…"}
            </h3>
            {form && (
              <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                {form.ownerName} · {form.ownerEmail}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-sm border border-[#DFDBD2] p-1.5 text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:text-[#9A968C] cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Underline Tabs */}
        <div className="flex items-center gap-1 border-b border-[#DFDBD2] px-5 dark:border-[#2E2D28]">
          <button
            type="button"
            onClick={() => setTab("identity")}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider -mb-px cursor-pointer ${
              tab === "identity"
                ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C]"
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Identity &amp; Links
          </button>
          <button
            type="button"
            onClick={() => setTab("packages")}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider -mb-px cursor-pointer ${
              tab === "packages"
                ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C]"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Packages ({packages.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="rounded-md border border-[#B3261E]/30 bg-[#B3261E]/10 px-3 py-2 text-xs text-[#B3261E] dark:text-[#E05A4F]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#C84B2A] dark:text-[#E2603C]" />
            </div>
          ) : form && tab === "identity" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Store Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Store Slug (/store/…)</label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) =>
                      updateField("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))
                    }
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Phone Number</label>
                  <input
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="0241234567"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp Number</label>
                  <input
                    value={form.whatsapp}
                    onChange={(e) => updateField("whatsapp", e.target.value)}
                    placeholder="+233241234567"
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>WhatsApp Group Link</label>
                <input
                  value={form.whatsappGroupLink}
                  onChange={(e) => updateField("whatsappGroupLink", e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Contact Email</label>
                  <input
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Storefront Notice / Marquee Banner</label>
                <input
                  value={form.notice}
                  onChange={(e) => updateField("notice", e.target.value)}
                  placeholder="Announcement shown at top of storefront"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Contact Widget Text</label>
                  <input
                    value={form.contactText}
                    onChange={(e) => updateField("contactText", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp Button Label</label>
                  <input
                    value={form.whatsappLabel}
                    onChange={(e) => updateField("whatsappLabel", e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Payout Account */}
              <div className="rounded-md border border-dashed border-[#DFDBD2] p-3.5 dark:border-[#2E2D28] space-y-3">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                  MoMo Payout Account
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Network</label>
                    <select
                      value={form.payoutNetwork}
                      onChange={(e) => updateField("payoutNetwork", e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Not set</option>
                      <option value="MTN">MTN</option>
                      <option value="TELECEL">Telecel</option>
                      <option value="AIRTELTIGO">AirtelTigo</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>MoMo Number</label>
                    <input
                      value={form.payoutNumber}
                      onChange={(e) => updateField("payoutNumber", e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Account Name</label>
                    <input
                      value={form.payoutAccountName}
                      onChange={(e) => updateField("payoutAccountName", e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Status & Feature Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className={labelCls}>Store Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                    className={`${inputCls} font-mono`}
                  >
                    <option value="ENABLED">ENABLED</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="NOT_ENABLED">NOT_ENABLED (Revoked)</option>
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-5 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => updateField("isActive", e.target.checked)}
                      className="rounded-sm accent-[#C84B2A]"
                    />
                    <span>Open (Not paused)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.reviewsEnabled}
                      onChange={(e) => updateField("reviewsEnabled", e.target.checked)}
                      className="rounded-sm accent-[#C84B2A]"
                    />
                    <span>Reviews</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.afaEnabled}
                      onChange={(e) => updateField("afaEnabled", e.target.checked)}
                      className="rounded-sm accent-[#C84B2A]"
                    />
                    <span>AFA</span>
                  </label>
                </div>
              </div>
            </div>
          ) : form && tab === "packages" ? (
            <div className="space-y-3">
              {networks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {["ALL", ...networks].map((net) => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setPkgNetFilter(net)}
                      className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider cursor-pointer ${
                        pkgNetFilter === net
                          ? "border-[#141413] bg-[#141413] text-[#F2EFE9] dark:border-[#E2603C] dark:bg-[#E2603C]"
                          : "border-[#DFDBD2] bg-white text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C]"
                      }`}
                    >
                      {net === "ALL" ? `All (${packages.length})` : net}
                    </button>
                  ))}
                </div>
              )}

              {visiblePackages.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#5C5A54]">
                  No packages configured on this storefront yet.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border border-[#DFDBD2] dark:border-[#2E2D28]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                      <tr>
                        <th className="px-3 py-2">Package</th>
                        <th className="px-3 py-2 text-right">Base</th>
                        <th className="px-3 py-2 text-right">Selling (GHS)</th>
                        <th className="px-3 py-2 text-center">Active</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                      {visiblePackages.map((p) => (
                        <tr key={p.id}>
                          <td className="px-3 py-2">
                            <p className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                              {p.name || `${p.network} ${p.gbAmount}GB`}
                            </p>
                            <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                              {p.network} · {p.gbAmount}GB
                            </p>
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                            GHS {p.retailPriceGHS.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={p.sellingPriceGHS}
                              onChange={(e) =>
                                updatePkg(p.id, { sellingPriceGHS: Number(e.target.value) })
                              }
                              className="h-8 w-24 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2 text-right font-mono text-xs tabular-nums text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
                            />
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={p.isActive}
                              onChange={(e) => updatePkg(p.id, { isActive: e.target.checked })}
                              className="rounded-sm accent-[#1F5C45] cursor-pointer"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#DFDBD2] bg-[#F6F4EF] px-5 py-3 dark:border-[#2E2D28] dark:bg-[#10100E]">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-9 rounded-md border border-[#DFDBD2] bg-white px-4 font-mono text-xs font-semibold text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || saving || !form}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#C84B2A] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
