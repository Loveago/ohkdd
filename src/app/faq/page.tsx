import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import { FaqAccordion } from "@/components/legal/faq-accordion";

export const metadata: Metadata = {
  title: "Frequently Asked Questions — okdata.",
  description:
    "Answers to common questions about ordering data bundles, Paystack & wallet payments, bulk dispatch, MTN verification, refunds, and reseller storefronts on okdata.",
};

export default function FaqPage() {
  return (
    <LegalPageShell
      currentSlug="faq"
      title="Frequently Asked Questions"
      badge="Help Center"
      lastUpdated="Updated: 2026"
      description="Quick answers on buying data, bulk orders, MTN verification, wallet funding, refunds, storefronts, and our browser app."
    >
      <FaqAccordion />
    </LegalPageShell>
  );
}
