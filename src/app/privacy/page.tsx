import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import {
  Database,
  Lock,
  Share2,
  FileText,
  UserCheck,
  Mail,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — okdata",
  description:
    "Privacy Policy and data governance compliance under the Data Protection Act, 2012 (Act 843) of Ghana for okdata users, agents, and buyers.",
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

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      currentSlug="privacy"
      title="Privacy Policy"
      badge="Data Protection Act (Act 843)"
      lastUpdated="Updated: 1st October, 2026"
      description="okdata is committed to safeguarding your personal data in full compliance with the Data Protection Act, 2012 (Act 843) of the Republic of Ghana."
    >
      <div className="space-y-9 text-[#5C5A54] dark:text-[#9A968C]">
        {/* Preamble */}
        <section className="space-y-3">
          <p className="text-sm sm:text-[15px] leading-relaxed">
            <strong className="text-[#141413] dark:text-[#F2EFE9]">okdata</strong> (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is dedicated to protecting your personal information. This Privacy Policy outlines our data handling practices in compliance with the{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Data Protection Act, 2012 (Act 843) of Ghana</strong>.
          </p>
        </section>

        {/* Section 01 */}
        <section id="collection" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="01" title="Information We Collect" icon={Database} />
          <div className="pl-11 space-y-3 text-sm leading-relaxed">
            <p>We collect the following personal and transactional details:</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm">Account Information</h3>
                <p className="text-xs leading-relaxed">
                  Name, email address, phone number, and account tier credentials (for Users, Agents, and Resellers).
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm">Order &amp; Recipient Data</h3>
                <p className="text-xs leading-relaxed">
                  Phone numbers submitted for data bundle top-ups, transaction amounts, carrier selection (MTN, Telecel, AT), and status logs.
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm">Verification Data</h3>
                <p className="text-xs leading-relaxed">
                  Data used to authenticate authorized phone numbers within our delivery database.
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <h3 className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm">Technical Data</h3>
                <p className="text-xs leading-relaxed">
                  IP address, browser type, device information, and transaction timestamps collected automatically via system logs and cookies.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02 */}
        <section id="usage" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="02" title="How We Use Your Information" icon={FileText} />
          <div className="pl-11 space-y-2.5 text-sm leading-relaxed">
            <p>We use your data strictly to:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Verify recipient phone numbers and execute data bundle orders.</li>
              <li>Communicate order statuses, platform updates, and technical notifications.</li>
              <li>Authenticate user accounts, manage Reseller/Agent storefronts, and prevent fraudulent transactions.</li>
              <li>Comply with Ghanaian financial record-keeping standards and anti-fraud regulations.</li>
            </ul>
          </div>
        </section>

        {/* Section 03 */}
        <section id="sharing" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="03" title="Data Sharing & Third Parties" icon={Share2} />
          <div className="pl-11 space-y-4 text-sm leading-relaxed">
            <div className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/5 p-4 text-sm leading-relaxed dark:border-[#52B788]/25 dark:bg-[#1F5C45]/10">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#1F5C45] dark:text-[#52B788] block mb-1">
                Privacy Guarantee
              </span>
              <p className="text-[#141413] dark:text-[#F2EFE9]">
                We do not sell, rent, or trade your personal information. We only share information with trusted third parties necessary to provide our services.
              </p>
            </div>

            <ul className="list-disc pl-5 space-y-2.5">
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Mobile Network Operators (MTN Ghana, Telecel Ghana, AirtelTigo):</strong> Recipient phone numbers and purchase specifications are shared to provision data bundles.
              </li>
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Payment Processors (Paystack):</strong> Payment card details and Mobile Money details are handled directly by Paystack via encrypted, PCI-DSS compliant interfaces. okdata does not store your payment PINs or card credentials.
              </li>
              <li>
                <strong className="text-[#141413] dark:text-[#F2EFE9]">Regulatory &amp; Law Enforcement Authorities:</strong> Only when mandated by Ghanaian law, court order, or an official regulatory directive.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 04 */}
        <section id="security" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="04" title="Data Security & Storage" icon={Lock} />
          <div className="pl-11 space-y-2.5 text-sm leading-relaxed">
            <ul className="list-disc pl-5 space-y-2">
              <li>
                All communications between your browser and our website are protected using{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9]">TLS/HTTPS 256-bit encryption</strong>.
              </li>
              <li>
                Internal access to customer databases and verification lists is strictly role-restricted to authorized technical personnel.
              </li>
              <li>
                Transactional records are retained only for the duration required by Ghanaian tax, accounting, and anti-fraud compliance mandates.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 05 */}
        <section id="rights" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="05" title="Your Rights Under Act 843 (Ghana)" icon={UserCheck} />
          <div className="pl-11 space-y-2.5 text-sm leading-relaxed">
            <p>
              Under the <strong className="text-[#141413] dark:text-[#F2EFE9]">Data Protection Act, 2012 (Act 843)</strong>, you have the right to:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Access the personal information we hold about you.</li>
              <li>Request the correction of inaccurate or incomplete contact details.</li>
              <li>
                Request the deactivation of your account and deletion of your records, subject to statutory transaction retention periods.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 06 */}
        <section id="contact" className="space-y-4 border-t border-[#DFDBD2] pt-8 dark:border-[#2E2D28]">
          <SectionHeader index="06" title="Contact Information" icon={Mail} />
          <div className="pl-11 space-y-4 text-sm leading-relaxed">
            <p>
              For inquiries regarding these policies or to exercise your privacy rights, please contact our data governance desk:
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Designated Entity</span>
                <p className="font-display font-bold text-[#141413] dark:text-[#F2EFE9] text-sm">
                  okdata<span className="text-brand-500 dark:text-brand-400">.</span>
                </p>
                <p className="text-[11px]">Republic of Ghana</p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Privacy Email</span>
                <p className="font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm break-all">
                  <a href="mailto:support@ohkdata.com" className="hover:text-brand-500 dark:hover:text-brand-400">
                    support@ohkdata.com
                  </a>
                </p>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Support Desk</span>
                <p className="font-mono font-semibold text-[#141413] dark:text-[#F2EFE9] text-sm tabular-nums">
                  <a href="https://wa.me/233240000000" target="_blank" rel="noopener noreferrer" className="hover:text-brand-500 dark:hover:text-brand-400">
                    0240000000
                  </a>
                </p>
                <p className="font-mono text-[11px] tabular-nums">+233 24 134 9656</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </LegalPageShell>
  );
}
