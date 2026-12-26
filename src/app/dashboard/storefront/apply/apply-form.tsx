"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export function StoreApplyForm({
  rejected,
  rejectionNote,
  previousName,
  previousPhone,
  previousWhatsappGroupLink,
  previousDescription,
}: {
  rejected: boolean;
  rejectionNote: string | null;
  previousName: string;
  previousPhone?: string;
  previousWhatsappGroupLink?: string;
  previousDescription: string;
}) {
  const router = useRouter();
  const [storeName, setStoreName] = React.useState(rejected ? "" : previousName);
  const [contactNumber, setContactNumber] = React.useState(rejected ? "" : (previousPhone ?? ""));
  const [whatsappGroupLink, setWhatsappGroupLink] = React.useState(
    rejected ? "" : (previousWhatsappGroupLink ?? "")
  );
  const [description, setDescription] = React.useState(previousDescription);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const cleanLink = whatsappGroupLink.trim();
      const normalizedLink = cleanLink.startsWith("http://") || cleanLink.startsWith("https://")
        ? cleanLink
        : `https://${cleanLink}`;

      const res = await fetch("/api/storefront/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: storeName.trim(),
          contactNumber: contactNumber.trim(),
          whatsappGroupLink: normalizedLink,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not submit your application");
      setDone(true);
      router.refresh();
      setTimeout(() => router.push("/dashboard/storefront/pending"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your application");
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "h-10 w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none transition-colors";

  if (done) {
    return (
      <div className="rounded-lg border border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 p-8 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-[#1F5C45] dark:text-[#4FA685]" strokeWidth={1.75} />
        <p className="mt-3 text-xs font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
          Application Submitted
        </p>
        <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C]">
          Redirecting to verification status…
        </p>
      </div>
    );
  }

  const isValid =
    storeName.trim().length >= 2 &&
    contactNumber.trim().length === 10 &&
    whatsappGroupLink.trim().length >= 5;

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6"
    >
      {rejected && (
        <div className="rounded-md border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 p-4 text-xs text-red-700 dark:text-red-400">
          <p className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            Previous submission was not approved
          </p>
          {rejectionNote && <p className="mt-1 font-mono">Feedback: {rejectionNote}</p>}
          <p className="mt-1 text-[#5C5A54] dark:text-[#9A968C]">
            Update your details and submit a new application below.
          </p>
        </div>
      )}

      <div>
        <label htmlFor="storeName" className="mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
          Storefront Brand Name <span className="text-[#C84B2A] dark:text-[#E2603C]">*</span>
        </label>
        <input
          id="storeName"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          placeholder="e.g. Kofi Data Hub"
          required
          minLength={2}
          maxLength={60}
          className={inputCls}
        />
        <p className="mt-1 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
          Visible to retail buyers. Your dedicated web slug is provisioned on approval.
        </p>
      </div>

      <div>
        <label htmlFor="contactNumber" className="mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
          Primary Contact Phone <span className="text-[#C84B2A] dark:text-[#E2603C]">*</span>
        </label>
        <input
          id="contactNumber"
          type="tel"
          inputMode="tel"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
          placeholder="0241234567"
          required
          maxLength={10}
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="whatsappGroupLink" className="mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
          WhatsApp Community Link <span className="text-[#C84B2A] dark:text-[#E2603C]">*</span>
        </label>
        <input
          id="whatsappGroupLink"
          type="text"
          value={whatsappGroupLink}
          onChange={(e) => setWhatsappGroupLink(e.target.value)}
          placeholder="https://chat.whatsapp.com/..."
          required
          minLength={5}
          maxLength={255}
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="storeDesc" className="mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
          Storefront Description <span className="font-normal">(optional)</span>
        </label>
        <textarea
          id="storeDesc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell buyers about your fast non-expiry data bundles"
          rows={3}
          maxLength={600}
          className="w-full rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] px-3 py-2 font-mono text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/60 focus:border-[#C84B2A] dark:focus:border-[#E2603C] focus:outline-none transition-colors"
        />
      </div>

      {error && (
        <div className="rounded-md border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 p-3 text-xs font-medium text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-4 space-y-2.5">
        <button
          type="submit"
          disabled={busy || !isValid}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] disabled:opacity-40 transition-colors cursor-pointer"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
          {busy ? "Submitting Application…" : "Submit Storefront Application"}
        </button>
        <p className="text-center text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
          Administrative review is usually rapid. Status updates automatically.
        </p>
      </div>
    </form>
  );
}
