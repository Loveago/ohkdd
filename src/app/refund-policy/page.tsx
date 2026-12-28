import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import {
  Clock,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Wallet,
  CreditCard,
  Phone,
  AlertCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy — okdata",
  description:
    "Refund and Cancellation Policy for data bundle top-ups, unverified recipient numbers, wallet reversals, and MoMo disputes on okdata.",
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

export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      currentSlug="refund-policy"
      title="Refund & Cancellation Policy"
      badge="Consumer Protection"
      lastUpdated="Updated: 1st October, 2026"
      description="Because telecommunication data bundles are digital services fulfilled and consumed immediately upon transfer, this policy outlines the conditions under which transactions may be cancelled, escalated, or refunded."
    >
      <div className="space-y-9 text-[#5C5A54] dark:text-[#9A968C]">
        {/* Preamble */}
        <section className="space-y-3">
          <p className="text-sm sm:text-[15px] leading-relaxed">
            At <strong className="text-[#141413] dark:text-[#F2EFE9]">okdata</strong>, we strive to provide reliable and automated data bundle delivery. Because data bundles are digital services consumed immediately upon transfer, this Refund and Cancellation Policy outlines the conditions under which transactions may be cancelled or refunded.
          </p>
        </section>

        {/* Section 01 */}
        <section id="failed-deliveries" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="01" title="Failed Deliveries & Network Delays" icon={Clock} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[#B8860B]" strokeWidth={1.75} />
                Automated Escalation
              </h3>
              <p className="text-xs sm:text-sm">
                If you make a successful payment, but the data bundle is not delivered due to a network timeout, operator API disruption, or system error, you must notify customer support via your dashboard ticket or our official support channels within{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9]">twenty-four (24) hours</strong>.
              </p>
            </div>

            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-500 dark:text-brand-400" strokeWidth={1.75} />
                Resolution Period
              </h3>
              <p className="text-xs sm:text-sm">
                Our technical team will investigate the transaction with the designated mobile network operator (<strong className="text-[#141413] dark:text-[#F2EFE9]">MTN</strong>, <strong className="text-[#141413] dark:text-[#F2EFE9]">Telecel</strong>, or <strong className="text-[#141413] dark:text-[#F2EFE9]">AT</strong>). We will attempt to resolve the issue and manually push the data delivery within{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9]">12 to 24 hours</strong>.
              </p>
            </div>

            <div className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/5 p-4 dark:border-[#52B788]/25 dark:bg-[#1F5C45]/10 space-y-1">
              <h3 className="font-semibold text-[#1F5C45] dark:text-[#52B788] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                Refund Trigger
              </h3>
              <p className="text-[#141413] dark:text-[#F2EFE9] text-xs sm:text-sm">
                If the network provider confirms delivery failure or if the bundle cannot be delivered within 24 hours from when the issue is logged, you are entitled to a{" "}
                <strong>full refund</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* Section 02 */}
        <section id="unverified-numbers" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="02" title="Unverified Numbers" icon={ShieldCheck} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>
              Orders to unverified numbers are systematically blocked before processing.
            </p>
            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E]">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-brand-500 dark:text-brand-400 block mb-1">
                Latency Anomaly Protection
              </span>
              <p className="text-xs sm:text-sm text-[#141413] dark:text-[#F2EFE9]">
                In the rare event that a payment gateway pre-authorizes or debits funds for an unverified recipient number due to a latency error, our system will automatically flag the anomaly, and a{" "}
                <strong>full refund will be processed immediately</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* Section 03 */}
        <section id="non-refundable" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="03" title="Non-Refundable Transactions" icon={ShieldAlert} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>Refunds will not be granted under the following circumstances:</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  Successful Dispatch
                </div>
                <p className="text-xs leading-relaxed">
                  The data bundle has already been successfully delivered and confirmed by the telecommunication network&apos;s SMS or API response.
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  Customer Entry Error
                </div>
                <p className="text-xs leading-relaxed">
                  You entered a verified number belonging to another person by mistake, and the network successfully delivered the bundle to that recipient.
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  Telco-Side Line Ineligibility
                </div>
                <p className="text-xs leading-relaxed">
                  The recipient number is barred, suspended, or inactive by the carrier&apos;s network policies.
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  Change of Mind
                </div>
                <p className="text-xs leading-relaxed">
                  You change your mind after the payment has been captured and the bundle has been queued or delivered.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04 */}
        <section id="timelines" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="04" title="Refund Methods & Timelines" icon={Wallet} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                Wallet Credit
              </h3>
              <p className="text-xs sm:text-sm">
                For registered users, agents, and resellers, refunds are typically credited to your okdata account wallet{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9]">instantly upon approval</strong>, enabling immediate re-orders without delay.
              </p>
            </div>

            <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
              <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-brand-500 dark:text-brand-400" strokeWidth={1.75} />
                Original Payment Method (Paystack / Mobile Money)
              </h3>
              <p className="text-xs sm:text-sm">
                If a customer requests a reversal directly back to their original Mobile Money wallet or bank card, the refund will be initiated via{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Paystack</strong>. Gateway reversals typically reflect within{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9]">24 to 48 hours</strong>, subject to standard Mobile Money network and banking clearing times.
              </p>
            </div>
          </div>
        </section>

        {/* Section 05 */}
        <section id="dispute-resolution" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="05" title="Dispute Resolution" icon={Phone} />
          <div className="pl-11 space-y-4 text-sm leading-relaxed">
            <p>
              If you have an unresolved issue, please reach out directly to our dedicated support operations before filing a payment dispute with your payment provider:
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Support Email</span>
                <p className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm break-all">
                  <a href="mailto:support@ohkdata.com" className="hover:text-brand-500 dark:hover:text-brand-400">
                    support@ohkdata.com
                  </a>
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">WhatsApp / Phone</span>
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
