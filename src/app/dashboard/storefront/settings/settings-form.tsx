"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  Loader2,
  Megaphone,
  Building2,
  Wallet,
  Star,
  Upload,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { cleanDomain, buildStorefrontUrl } from "@/lib/storefront-utils";

interface Initial {
  slug: string;
  name: string;
  description: string;
  whatsapp: string;
  phone: string;
  whatsappGroupLink: string;
  location: string;
  contactText: string;
  whatsappLabel: string;
  notice: string;
  reviewsEnabled: boolean;
  logoUrl: string;
  afaEnabled: boolean;
  afaPriceGHS: string;
  payoutNetwork: string;
  payoutNumber: string;
  payoutAccountName: string;
}

export function StorefrontSettingsForm({
  initial,
  storefrontDomain = "shop.okdata.com",
  afaBaseFeeGHS = 11,
  globalAfaEnabled = true,
}: {
  initial: Initial;
  storefrontDomain?: string;
  afaBaseFeeGHS?: number;
  globalAfaEnabled?: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = React.useState(initial);
  const [msg, setMsg] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Slug specific state
  const [currentSlug, setCurrentSlug] = React.useState(initial.slug);
  const [slugInput, setSlugInput] = React.useState(initial.slug);
  const [slugMsg, setSlugMsg] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [slugBusy, setSlugBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const cleanDomainStr = cleanDomain(storefrontDomain);
  const liveStoreUrl = buildStorefrontUrl(currentSlug, cleanDomainStr);
  const previewStoreUrl = buildStorefrontUrl(slugInput.trim() || currentSlug, cleanDomainStr);

  const set = (k: keyof Initial) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    let val = e.target.value;
    if (k === "phone" || k === "whatsapp" || k === "payoutNumber") {
      val = val.replace(/\D/g, "").slice(0, 10);
    }
    setForm((f) => ({ ...f, [k]: val }));
  };

  function handleSlugChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    setSlugInput(val);
    if (slugMsg) setSlugMsg(null);
  }

  async function copyStoreLink() {
    try {
      await navigator.clipboard.writeText(liveStoreUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  async function saveSlug(e: React.FormEvent) {
    e.preventDefault();
    const cleanSlug = slugInput
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (cleanSlug.length < 3 || cleanSlug.length > 32) {
      setSlugMsg({ kind: "err", text: "Address slug must be between 3 and 32 characters." });
      return;
    }

    if (cleanSlug === currentSlug) {
      setSlugMsg({ kind: "ok", text: "Store address is already set to this." });
      return;
    }

    setSlugBusy(true);
    setSlugMsg(null);
    try {
      const res = await fetch("/api/storefront/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: cleanSlug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update store address");

      const savedSlug = data.storefront?.slug || cleanSlug;
      setCurrentSlug(savedSlug);
      setSlugInput(savedSlug);
      setSlugMsg({
        kind: "ok",
        text: `Store address updated successfully to ${cleanDomainStr}/${savedSlug}!`,
      });
      router.refresh();
    } catch (err) {
      setSlugMsg({ kind: "err", text: err instanceof Error ? err.message : "Failed to update store address" });
    } finally {
      setSlugBusy(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: form.name,
          description: form.description,
          phone: form.phone,
          whatsappGroupLink: form.whatsappGroupLink,
          supportPhone: form.whatsapp || form.phone,
          location: form.location,
          contactText: form.contactText,
          whatsappLabel: form.whatsappLabel,
          notice: form.notice,
          reviewsEnabled: form.reviewsEnabled,
          logoUrl: form.logoUrl || null,
          afaEnabled: form.afaEnabled,
          afaPriceGHS: form.afaPriceGHS ? parseFloat(form.afaPriceGHS) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save");
      setMsg({ kind: "ok", text: "Storefront profile calibrated and saved." });
      router.refresh();
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Failed to save" });
    } finally {
      setBusy(false);
    }
  }

  async function savePayout(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/storefront/settings/payout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payoutNetwork: form.payoutNetwork,
          payoutNumber: form.payoutNumber,
          payoutAccountName: form.payoutAccountName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save");
      setMsg({ kind: "ok", text: "Default MoMo payout coordinates saved." });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Failed to save" });
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "h-10 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none transition-colors";
  const labelCls =
    "mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]";

  return (
    <div className="space-y-6">
      {/* Store Address / Slug Card */}
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] p-2 text-[#C84B2A] dark:text-[#E2603C]">
              <Globe className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">
                Public Storefront Slug
              </h2>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Your dedicated domain slug for customer checkouts and shareable links.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={liveStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-3 text-[11px] font-mono uppercase tracking-wider font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
              Visit Store
            </a>
            <button
              type="button"
              onClick={copyStoreLink}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 px-3 text-[11px] font-mono uppercase tracking-wider font-medium text-[#C84B2A] dark:text-[#E2603C] hover:bg-[#C84B2A]/15 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA685]" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              {copied ? "Copied" : "Copy URL"}
            </button>
          </div>
        </div>

        {slugMsg && (
          <div
            className={`mt-4 rounded-md border px-4 py-3 text-xs font-medium ${
              slugMsg.kind === "ok"
                ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
                : "border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
            }`}
          >
            {slugMsg.text}
          </div>
        )}

        <form onSubmit={saveSlug} className="mt-5 space-y-3">
          <div>
            <label className={labelCls}>Customize Web Slug</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex h-10 flex-1 items-stretch overflow-hidden rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] focus-within:border-[#C84B2A] dark:focus-within:border-[#E2603C]">
                <span className="flex items-center bg-[#EDEAE2] dark:bg-[#22221E] px-3 text-xs font-mono text-[#5C5A54] dark:text-[#9A968C] select-none border-r border-[#DFDBD2] dark:border-[#2E2D28]">
                  {cleanDomainStr.startsWith("localhost") || cleanDomainStr.startsWith("127.0.0.1")
                    ? `http://${cleanDomainStr}/store/`
                    : `https://${cleanDomainStr}/`}
                </span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={handleSlugChange}
                  placeholder="kofi-bundles"
                  maxLength={32}
                  className="flex-1 bg-transparent px-3 font-mono text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={slugBusy || slugInput.trim() === currentSlug || slugInput.trim().length < 3}
                className="inline-flex h-10 items-center justify-center rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-5 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer"
              >
                {slugBusy ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                    Updating…
                  </>
                ) : (
                  "Update Slug"
                )}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              <span>Allowed: 3–32 characters (lowercase letters, numbers, hyphens).</span>
              <span className="font-mono text-[#C84B2A] dark:text-[#E2603C]">Preview: {previewStoreUrl}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-md border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 p-3 text-xs text-[#8F6706] dark:text-[#D4A22A]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <p>
              <strong>Notice:</strong> Changing your web address re-routes your storefront link immediately. Update any shared banners or social links.
            </p>
          </div>
        </form>
      </div>

      {msg && (
        <div
          className={`rounded-md border px-4 py-3 text-xs font-medium ${
            msg.kind === "ok"
              ? "border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
              : "border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Store Profile Form */}
      <form
        onSubmit={saveProfile}
        className="space-y-5 rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6"
      >
        <div className="flex items-center gap-3 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] p-2 text-[#C84B2A] dark:text-[#E2603C]">
            <Building2 className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">
              Storefront Branding &amp; Customer Support
            </h2>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Information displayed on your public customer checkout interface.
            </p>
          </div>
        </div>

        <div>
          <label className={labelCls}>Store Brand Name</label>
          <input value={form.name} onChange={set("name")} placeholder="Kofi Express Bundles" required className={inputCls} />
        </div>

        <div>
          <label className={labelCls}>Storefront Bio Description</label>
          <textarea
            value={form.description}
            onChange={set("description")}
            placeholder="Affordable non-expiry MTN, Telecel, and AirtelTigo data bundles with automated MoMo processing."
            rows={2}
            className="w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 py-2 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Primary Contact Phone</label>
            <input value={form.phone} onChange={set("phone")} placeholder="0241234567" inputMode="tel" maxLength={10} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Community Group Link</label>
            <input value={form.whatsappGroupLink} onChange={set("whatsappGroupLink")} placeholder="https://chat.whatsapp.com/..." className={inputCls} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Customer Support WhatsApp</label>
            <input value={form.whatsapp} onChange={set("whatsapp")} placeholder="0241234567" inputMode="tel" maxLength={10} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Location Tag (Optional)</label>
            <input value={form.location} onChange={set("location")} placeholder="Accra, Ghana" className={inputCls} />
          </div>
        </div>

        {/* Floating WhatsApp Bubble Config */}
        <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4">
          <p className="mb-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
            Floating WhatsApp Support Pill
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Bubble Tooltip Text</label>
              <input
                value={form.contactText}
                onChange={set("contactText")}
                placeholder="Need help? Chat with us on WhatsApp"
                maxLength={120}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Button Label</label>
              <input
                value={form.whatsappLabel}
                onChange={set("whatsappLabel")}
                placeholder="Chat Support"
                maxLength={40}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        {/* Marquee Notice Banner Config */}
        <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
              <h3 className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                Storefront Marquee Notice Banner
              </h3>
            </div>
            {form.notice && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, notice: "" }))}
                className="text-[11px] font-mono uppercase tracking-wider text-red-700 dark:text-red-400 hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-mono tabular-nums">
              Notice Text ({form.notice.length}/300 chars)
            </label>
            <input
              value={form.notice}
              onChange={set("notice")}
              maxLength={300}
              placeholder="Fast MoMo checkout — bundles delivered instantly to any network."
              className={inputCls}
            />
          </div>

          {/* Live Preview */}
          <div>
            <span className="mb-1.5 block text-[10px] font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Live Preview
            </span>
            <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-3 py-2">
              <div className="flex items-center justify-center gap-2 text-xs text-[#141413] dark:text-[#F2EFE9]">
                <span className="rounded-sm bg-[#C84B2A] dark:bg-[#E2603C] px-1.5 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-[#FFFFFF]">
                  Alert
                </span>
                <span className="truncate">
                  {form.notice.trim() || "Fast MoMo checkout — bundles delivered instantly to any network."}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Templates */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Preset Templates
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Instant MoMo checkout — high-speed non-expiry data delivered in seconds.",
                "24/7 Automated telecom fulfillment across MTN, Telecel, and AirtelTigo.",
                "Flash Promo active! Special discounted bundle packages available today.",
                "Network notice: Telecel gateway processing is experiencing brief delays.",
                "Questions or inquiries? Reach our live WhatsApp helpdesk anytime.",
              ].map((tmpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, notice: tmpl }))}
                  className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-2.5 py-1 text-left text-[11px] text-[#5C5A54] dark:text-[#9A968C] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 hover:text-[#141413] dark:hover:text-[#F2EFE9] transition-colors cursor-pointer"
                >
                  {tmpl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Storefront Logo Upload */}
        <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] flex items-center justify-center overflow-hidden shrink-0">
                {form.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.logoUrl} alt={form.name || "Store logo"} className="h-full w-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src="/icon.svg" alt={form.name || "Default store logo"} className="h-8 w-8 object-contain" />
                )}
              </div>
              <div>
                <h3 className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                  Storefront Logo
                </h3>
                <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                  Displayed before your store name on your public storefront (PNG, JPG, WebP).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 text-[11px] font-mono uppercase tracking-wider font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 cursor-pointer transition-colors">
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{form.logoUrl ? "Change" : "Upload"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const img = new Image();
                      img.onload = () => {
                        const maxSide = 256;
                        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
                        const w = Math.max(1, Math.round(img.width * scale));
                        const h = Math.max(1, Math.round(img.height * scale));
                        const canvas = document.createElement("canvas");
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                          ctx.drawImage(img, 0, 0, w, h);
                          const dataUrl = canvas.toDataURL("image/webp", 0.88);
                          setForm((f) => ({ ...f, logoUrl: dataUrl }));
                        }
                      };
                      img.src = String(reader.result || "");
                    };
                    reader.readAsDataURL(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, logoUrl: "" }))}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 px-2.5 text-[11px] font-mono uppercase tracking-wider font-medium text-red-700 dark:text-red-400 hover:bg-red-700/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Storefront AFA Registration Toggle & Pricing */}
        {globalAfaEnabled && (
          <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-md border transition-colors ${form.afaEnabled ? "border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]" : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]"}`}>
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                    AFA Registration on Storefront
                  </h3>
                  <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                    Allow visitors to submit AFA registrations. Base cost:{" "}
                    <span className="font-mono tabular-nums">GHS {afaBaseFeeGHS.toFixed(2)}</span>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.afaEnabled}
                onClick={() => setForm((f) => ({ ...f, afaEnabled: !f.afaEnabled }))}
                className={`relative h-6 w-11 shrink-0 rounded-md border transition-colors cursor-pointer ${
                  form.afaEnabled
                    ? "bg-[#C84B2A] dark:bg-[#E2603C] border-[#C84B2A] dark:border-[#E2603C]"
                    : "bg-[#EDEAE2] dark:bg-[#22221E] border-[#DFDBD2] dark:border-[#2E2D28]"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4.5 w-4.5 rounded-sm bg-[#FFFFFF] transition-all ${
                    form.afaEnabled ? "left-[21px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
            {form.afaEnabled && (
              <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] grid gap-3 sm:grid-cols-2 items-end">
                <div>
                  <label className="mb-1 block text-[10px] font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Storefront AFA Price (GHS)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={afaBaseFeeGHS}
                    value={form.afaPriceGHS}
                    onChange={set("afaPriceGHS")}
                    className={inputCls}
                  />
                </div>
                <div className="text-xs text-[#5C5A54] dark:text-[#9A968C] pb-2">
                  Profit per registration:{" "}
                  <span className="font-mono font-semibold tabular-nums text-[#1F5C45] dark:text-[#4FA685]">
                    GHS {Math.max(0, (parseFloat(form.afaPriceGHS || "0") || 0) - afaBaseFeeGHS).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Customer Reviews Feature Toggle */}
        <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-md border transition-colors ${form.reviewsEnabled ? "border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]" : "border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]"}`}>
                <Star className={`h-4 w-4 ${form.reviewsEnabled ? "fill-current" : ""}`} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
                  Customer Reviews &amp; Testimonials
                </h3>
                <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                  Allow customers to view approved ratings and submit feedback on your storefront.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, reviewsEnabled: !f.reviewsEnabled }))}
              className={`relative h-6 w-11 shrink-0 rounded-md border transition-colors cursor-pointer ${
                form.reviewsEnabled
                  ? "bg-[#C84B2A] dark:bg-[#E2603C] border-[#C84B2A] dark:border-[#E2603C]"
                  : "bg-[#EDEAE2] dark:bg-[#22221E] border-[#DFDBD2] dark:border-[#2E2D28]"
              }`}
              role="switch"
              aria-checked={form.reviewsEnabled}
            >
              <span
                className={`absolute top-0.5 h-4.5 w-4.5 rounded-sm bg-[#FFFFFF] transition-all ${
                  form.reviewsEnabled ? "left-[21px]" : "left-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className="text-[#5C5A54] dark:text-[#9A968C] uppercase tracking-wider text-[10px]">Visibility:</span>
            {form.reviewsEnabled ? (
              <span className="font-medium text-[#1F5C45] dark:text-[#4FA685] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#4FA685]" />
                Enabled — Reviews tab is visible
              </span>
            ) : (
              <span className="font-medium text-[#5C5A54] dark:text-[#9A968C] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5C5A54] dark:bg-[#9A968C]" />
                Disabled — Reviews tab is hidden
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="h-10 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-6 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
        >
          {busy ? "Saving Profile…" : "Save Storefront Profile"}
        </button>
      </form>

      {/* Default MoMo Payout Form */}
      <form
        onSubmit={savePayout}
        className="space-y-4 rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6"
      >
        <div className="flex items-center gap-3 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] p-2 text-[#C84B2A] dark:text-[#E2603C]">
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">
              Default MoMo Settlement Coordinates
            </h2>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Auto-fills whenever you submit a profit cash-out request.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Mobile Money Provider</label>
            <select
              value={form.payoutNetwork}
              onChange={set("payoutNetwork")}
              className="h-10 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 font-mono text-xs font-medium text-[#141413] dark:text-[#F2EFE9] focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none [&>option]:bg-[#FFFFFF] dark:[&>option]:bg-[#181815]"
            >
              <option value="MTN">MTN MoMo</option>
              <option value="TELECEL">Telecel Cash</option>
              <option value="AIRTELTIGO">AirtelTigo Money</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Subscriber MoMo Number</label>
            <input value={form.payoutNumber} onChange={set("payoutNumber")} placeholder="0241234567" inputMode="tel" maxLength={10} className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Registered Account Name</label>
          <input value={form.payoutAccountName} onChange={set("payoutAccountName")} placeholder="Official Account Name" className={inputCls} />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="h-10 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-6 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
        >
          {busy ? "Saving Coordinates…" : "Save Settlement Account"}
        </button>
      </form>
    </div>
  );
}
