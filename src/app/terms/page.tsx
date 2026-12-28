import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import {
  ShieldCheck,
  CheckCircle2,
  Radio,
  CreditCard,
  Ban,
  Scale,
  Users,
  Store,
  Clock,
  Layers,
  Phone,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service — okdata",
  description:
    "Terms of Service governing data bundle dispatch, agent and reseller storefronts, system verification, and platform usage on okdata.",
};

function SectionHeader({
  index,
  title,
  icon: Icon,
}: {
  index: string;
  title: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </div>
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-medium text-brand-500 dark:text-brand-400">
          {index}
        </span>
        <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
          {title}
        </h2>
      </div>
    </div>
  );
}

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      currentSlug="terms"
      title="Terms of Service"
      badge="Legal Agreement"
      lastUpdated="Updated: 1st October, 2026"
      description="These Terms of Service govern your access to and use of okdata, our telecommunication distribution platform, APIs, and reseller storefronts under the laws of the Republic of Ghana."
    >
      <div className="space-y-9 text-[#5C5A54] dark:text-[#9A968C]">
        {/* Preamble */}
        <section className="space-y-4">
          <p className="text-sm sm:text-[15px] leading-relaxed">
            Welcome to{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">okdata</strong>{" "}
            (&quot;okdata,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). These Terms of Service (&quot;Terms&quot;) govern your access to and use of our website, services, APIs, and storefront platforms (collectively, the &quot;Services&quot;).
          </p>
          <div className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/5 p-4 text-sm leading-relaxed dark:border-[#52B788]/25 dark:bg-[#1F5C45]/10">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#1F5C45] dark:text-[#52B788] block mb-1">
              Binding Agreement
            </span>
            <p className="text-[#141413] dark:text-[#F2EFE9] text-sm">
              By creating an account, making a purchase, or using our Services, you agree to be bound by these Terms and the laws of the Republic of Ghana. If you do not agree with any part of these Terms, please discontinue use of the platform immediately.
            </p>
          </div>
        </section>

        {/* Section 01 */}
        <section id="services" className="space-y-3 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="01" title="Description of Services" icon={Radio} />
          <p className="text-sm leading-relaxed pl-11">
            okdata operates a telecommunication digital distribution platform in Ghana, providing data bundle delivery for supported mobile network operators, including{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">MTN Ghana</strong>,{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Telecel Ghana</strong>, and{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">AT (AirtelTigo)</strong>. We operate as an independent aggregator and technology intermediary.
          </p>
        </section>

        {/* Section 02 */}
        <section id="accounts" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="02" title="User Accounts & Membership Tiers" icon={Users} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                Standard Accounts
              </h3>
              <p className="text-xs sm:text-sm">
                Every customer registering on okdata is initially assigned the status of a Standard User for direct usage of purchased bundles.
              </p>
            </div>

            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <Layers className="h-4 w-4 text-brand-500 dark:text-brand-400" strokeWidth={1.75} />
                Tier Upgrades
              </h3>
              <p className="text-xs sm:text-sm">
                Users may request an account upgrade to specialized tiers (e.g., Agent, Reseller). Upgrades are approved at our sole discretion based on eligibility requirements. Upgraded tiers unlock wholesale pricing, specialized dashboard tools, and extended features.
              </p>
            </div>

            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                Account Responsibility
              </h3>
              <p className="text-xs sm:text-sm">
                You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account.
              </p>
            </div>
          </div>
        </section>

        {/* Section 03 */}
        <section id="storefronts" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="03" title="Agent & Reseller Storefronts" icon={Store} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>
              Agents and Resellers may generate customized storefronts through okdata to sell data bundles directly to third-party end-users.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Independent Seller Capacity:</strong> Resellers act as independent sellers and are solely responsible for setting compliant end-user prices within allowed parameters, managing their direct customer relationships, and addressing preliminary customer inquiries.
              </li>
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Anti-Misrepresentation Clause:</strong> Resellers may not misrepresent themselves as the official mobile network operators (MTN, Telecel, AT) or as sole owners of okdata.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 04 */}
        <section id="verification" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="04" title="Recipient Number Verification & Order Acceptance" icon={ShieldCheck} />
          <div className="pl-11 space-y-4 text-sm leading-relaxed">
            <div className="rounded-md border border-[#B8860B]/35 bg-[#B8860B]/10 p-4 space-y-1">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#7C5A08] dark:text-[#E6C25C]">
                System Verification Requirement
              </h3>
              <p className="text-sm text-[#141413] dark:text-[#F2EFE9]">
                Our platform operates a closed-loop validation safeguard. Data bundles can only be dispatched to phone numbers that are verified and active on the okdata system.
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                Automatic Rejection
              </h3>
              <p>
                If a customer or storefront buyer submits an unverified, malformed, or unlisted phone number, the transaction will be automatically rejected by our system before order completion, and no payment will be accepted or captured.
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                Accuracy of Information
              </h3>
              <p>
                For verified numbers, the buyer remains responsible for ensuring the selected network matches the phone number. Dispatches made to a verified number mistakenly designated by the customer cannot be undone.
              </p>
            </div>
          </div>
        </section>

        {/* Section 05 */}
        <section id="payments" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="05" title="Payments & Pricing" icon={CreditCard} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>
              All payments on okdata are processed securely in Ghana Cedis (GHS) via licensed third-party payment gateways, including{" "}
              <strong className="text-[#141413] dark:text-[#F2EFE9]">Paystack</strong>.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Zero Credential Storage:</strong> We do not store credit/debit card numbers or Mobile Money PINs on our servers.
              </li>
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Dynamic Pricing:</strong> Prices for data bundles are subject to real-time adjustments based on operator tariff updates, wholesale costs, and platform tier status.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 06 */}
        <section id="delivery" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="06" title="Delivery Timelines & Network Outages" icon={Clock} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-[#141413] dark:text-[#F2EFE9]">Express Delivery:</strong> Under normal conditions, data bundle top-ups are automated and processed instantly or within minutes.
            </p>
            <p>
              <strong className="text-[#141413] dark:text-[#F2EFE9]">Third-Party Dependency:</strong> Service delivery relies directly on the gateway infrastructure and network APIs of telecommunication operators (MTN, Telecel, AT). okdata is not liable for delayed dispatches caused by telecommunication network outages, API downtime, or maintenance windows.
            </p>
            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
              <p className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm">
                Reporting Delays (24-Hour Notice)
              </p>
              <p className="mt-1 text-xs sm:text-sm">
                If a bundle is marked as paid but not credited to the recipient&apos;s line, the user must log a support ticket within twenty-four (24) hours. We will investigate with the designated operator and ensure dispatch or issue a resolution.
              </p>
            </div>
          </div>
        </section>

        {/* Section 07 */}
        <section id="prohibited" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="07" title="Prohibited Use" icon={Ban} />
          <div className="pl-11 space-y-2.5 text-sm leading-relaxed">
            <p>You agree not to use the Services for:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Any fraudulent, unauthorized, or illegal transactions.</li>
              <li>
                Exploiting system vulnerabilities, automated scraping, or bot-driven purchases without API authorization.
              </li>
              <li>
                Distributing malicious storefront links or conducting unauthorized financial activities.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 08 */}
        <section id="liability" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="08" title="Limitation of Liability & Governing Law" icon={Scale} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>
              To the maximum extent permitted by Ghanaian law, okdata will not be liable for any indirect, incidental, or consequential damages resulting from network delays or operator-level errors.
            </p>
            <p className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
              These Terms are governed by and construed in accordance with the laws of the Republic of Ghana.
            </p>
          </div>
        </section>

        {/* Section 09 */}
        <section id="contact" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="09" title="Contact & Customer Support" icon={Phone} />
          <div className="pl-11 space-y-4 text-sm leading-relaxed">
            <p>
              For legal inquiries, terms clarification, or customer support regarding order dispatch, reach out to our team:
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Official Email</span>
                <p className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm break-all">
                  <a href="mailto:support@ohkdata.com" className="hover:text-brand-500 dark:hover:text-brand-400">
                    support@ohkdata.com
                  </a>
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Phone / WhatsApp</span>
                <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm tabular-nums">
                  <a href="https://wa.me/233240000000" target="_blank" rel="noopener noreferrer" className="hover:text-brand-500 dark:hover:text-brand-400">
                    0240000000
                  </a>
                </p>
                <p className="font-mono text-[11px] tabular-nums">+233 24 134 9656</p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Operating Hours</span>
                <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9] text-xs tabular-nums">
                  05:00 – 23:59 GMT
                </p>
                <p className="text-[11px]">Monday – Sunday</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </LegalPageShell>
  );
}
