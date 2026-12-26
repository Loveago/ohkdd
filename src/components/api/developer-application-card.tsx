"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle, AlertOctagon, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";
import { formatDateTime } from "@/lib/types";

interface ApplicationData {
  id: string;
  businessName: string;
  websiteUrl: string;
  usageDescription: string;
  expectedMonthlyVolume: string;
  contactEmail: string;
  contactPhone: string;
  applicationType: string;
  webhookUrl: string | null;
  status: string;
  adminNotes: string | null;
  allowedScopes: string;
  rateLimitPerMin: number;
  dailyRequestLimit: number;
  maxOrderVolume: number;
  ipRestrictions: string | null;
  webhookPermissions: boolean;
  sandboxAccess: boolean;
  productionAccess: boolean;
  reviewedAt: string | null;
  createdAt: string;
}

export function DeveloperApplicationCard({
  application,
  onApplied,
}: {
  application: ApplicationData | null;
  onApplied?: () => void;
}) {
  const { toast } = useToast();
  const [showApplyModal, setShowApplyModal] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  // Form states
  const [businessName, setBusinessName] = React.useState("");
  const [websiteUrl, setWebsiteUrl] = React.useState("");
  const [usageDescription, setUsageDescription] = React.useState("");
  const [expectedMonthlyVolume, setExpectedMonthlyVolume] = React.useState("100-500 orders");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [applicationType, setApplicationType] = React.useState("WEBSITE");
  const [webhookUrl, setWebhookUrl] = React.useState("");
  const [termsAccepted, setTermsAccepted] = React.useState(false);

  const status = application ? application.status : "NOT_APPLIED";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      toast("You must accept the Developer Terms of Service", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/developer/application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: businessName.trim(),
          websiteUrl: websiteUrl.trim(),
          usageDescription: usageDescription.trim(),
          expectedMonthlyVolume,
          contactEmail: contactEmail.trim(),
          contactPhone: contactPhone.trim(),
          applicationType,
          webhookUrl: webhookUrl.trim() || undefined,
          termsAccepted: true,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Submission failed", "error");
        return;
      }

      toast("Application submitted successfully!", "success");
      setShowApplyModal(false);
      if (onApplied) onApplied();
    } catch {
      toast("An error occurred submitting your application", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "APPROVED") {
    return (
      <div className="rounded-lg border border-[#1F5C45]/30 bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#4EA885]/30 dark:bg-[#181815]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 p-2 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                  API Access Approved
                </h3>
                <span className="rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]">
                  Active
                </span>
              </div>
              <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Your account is approved for production API access. Generate production credentials and automate live data orders.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-[#DFDBD2] pt-4 text-xs sm:grid-cols-4 dark:border-[#2E2D28]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Rate Limit</p>
            <p className="mt-0.5 font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              {application?.rateLimitPerMin || 60} req/min
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Daily Limit</p>
            <p className="mt-0.5 font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              {application?.dailyRequestLimit?.toLocaleString() || "5,000"} req/day
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Production</p>
            <p className="mt-0.5 font-mono font-semibold text-[#1F5C45] dark:text-[#5BB893]">ENABLED</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Sandbox</p>
            <p className="mt-0.5 font-mono font-semibold text-[#B8860B] dark:text-[#D4A017]">ENABLED</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "PENDING") {
    return (
      <div className="rounded-lg border border-[#B8860B]/40 bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#D4A017]/40 dark:bg-[#181815]">
        <div className="flex items-start gap-3">
          <div className="rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 p-2 text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]">
            <Clock className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                Application Under Review
              </h3>
              <span className="rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8860B] dark:border-[#D4A017]/30 dark:bg-[#D4A017]/15 dark:text-[#D4A017]">
                Pending
              </span>
            </div>
            <p className="font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              We received your application for <strong className="text-[#141413] dark:text-[#F2EFE9]">{application?.businessName}</strong>. Our team reviews developer applications within 24 hours. In the meantime, you can test with Sandbox credentials in the API Playground.
            </p>
            <p className="pt-1 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              Submitted: {application?.createdAt ? formatDateTime(application.createdAt) : "Recently"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "REJECTED") {
    return (
      <div className="rounded-lg border border-[#C84B2A]/40 bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#E2603C]/40 dark:bg-[#181815]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 p-2 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
              <XCircle className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
                  Application Not Approved
                </h3>
                <span className="rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
                  Rejected
                </span>
              </div>
              <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
                {application?.adminNotes
                  ? `Admin feedback: ${application.adminNotes}`
                  : "Your application could not be approved at this time. Please update your details and re-apply."}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => setShowApplyModal(true)}
            className="rounded-md bg-[#C84B2A] text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
          >
            Update Application
          </Button>
        </div>
      </div>
    );
  }

  if (status === "SUSPENDED" || status === "REVOKED") {
    return (
      <div className="rounded-lg border border-[#C84B2A]/50 bg-[#C84B2A]/5 p-5 sm:p-6 dark:border-[#E2603C]/50 dark:bg-[#E2603C]/10">
        <div className="flex items-start gap-3">
          <AlertOctagon className="h-5 w-5 shrink-0 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          <div>
            <h3 className="font-display text-base font-bold text-[#C84B2A] dark:text-[#E2603C]">
              API Access {status}
            </h3>
            <p className="mt-1 font-sans text-xs text-[#141413] dark:text-[#F2EFE9]">
              {application?.adminNotes
                ? `Reason: ${application.adminNotes}`
                : "Your API access has been temporarily suspended. Please contact okdata support for reinstatement."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // NOT_APPLIED State
  return (
    <>
      <div className="rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]">
            okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Developer Program
          </span>
          <h2 className="mt-3 font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Connect your website or application to okdata and automate data orders.
          </h2>
          <p className="mt-2 font-sans text-sm text-[#5C5A54] dark:text-[#9A968C]">
            Get direct API access to dispatch MTN, Telecel, and AirtelTigo data bundles programmatically from your e-commerce storefront, mobile app, or reseller portal.
          </p>

          <div className="mt-5">
            <Button
              onClick={() => setShowApplyModal(true)}
              className="cursor-pointer gap-2 rounded-md bg-[#C84B2A] font-semibold text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
            >
              Apply for API Access <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      </div>

      {/* Application Form Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100E]/75 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
            <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
              Apply for Developer API Access
            </h3>
            <p className="mt-1 font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Provide information about your business or integration to receive production credentials.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Business / Website Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DataShop Ghana"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Website URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://yourwebsite.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  API Usage Description *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your platform and how you will use the okdata API..."
                  value={usageDescription}
                  onChange={(e) => setUsageDescription(e.target.value)}
                  className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Intended Application Type *
                  </label>
                  <select
                    value={applicationType}
                    onChange={(e) => setApplicationType(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs font-semibold text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                  >
                    <option value="WEBSITE">Website / Web App</option>
                    <option value="MOBILE_APP">Mobile Application (iOS / Android)</option>
                    <option value="RESELLER_PORTAL">Reseller Platform</option>
                    <option value="ERP_ECOMMERCE">E-Commerce / ERP Integration</option>
                    <option value="OTHER">Other Integration</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Expected Monthly Volume *
                  </label>
                  <select
                    value={expectedMonthlyVolume}
                    onChange={(e) => setExpectedMonthlyVolume(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs font-semibold text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                  >
                    <option value="1-100 orders">1 - 100 orders/month</option>
                    <option value="100-500 orders">100 - 500 orders/month</option>
                    <option value="500-2,000 orders">500 - 2,000 orders/month</option>
                    <option value="2,000+ orders">2,000+ orders/month</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="dev@yourcompany.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    maxLength={10}
                    required
                    placeholder="0241234567"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Webhook URL (Optional initially)
                </label>
                <input
                  type="url"
                  placeholder="https://yourwebsite.com/api/webhooks/okdata"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-xs text-[#141413] placeholder:text-[#5C5A54]/60 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/60 dark:focus:border-[#E2603C]"
                />
              </div>

              <div className="flex items-start gap-2 pt-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 rounded-sm border-[#DFDBD2] accent-[#C84B2A] dark:border-[#2E2D28] dark:accent-[#E2603C]"
                />
                <label htmlFor="terms" className="font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  I agree to the{" "}
                  <Link href="/terms" target="_blank" className="font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]">
                    okdata Terms of Service
                  </Link>{" "}
                  and understand that automated order fulfillment will debit from my account balance.
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowApplyModal(false)}
                  className="rounded-md border-[#DFDBD2] dark:border-[#2E2D28]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="rounded-md bg-[#C84B2A] text-white hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
                >
                  {submitting ? <Spinner className="h-4 w-4" /> : "Submit Application"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
