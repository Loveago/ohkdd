import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TrackForm } from "./track-form";
import { ArrowLeft, Clock, HelpCircle } from "lucide-react";
import { storeHref } from "@/components/store/brands";

export const dynamic = "force-dynamic";

export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const storefront = await prisma.storefront.findUnique({
    where: { slug },
    select: { name: true, status: true },
  });
  const enabled = storefront?.status === "ENABLED";

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16">
      {/* Breadcrumb Navigation */}
      <div className="py-4">
        <Link
          href={storeHref(slug)}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C5A54] transition-colors hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          Back to {storefront?.name || "Store"}
        </Link>
      </div>

      {/* Editorial Header */}
      <div className="space-y-3 pb-8 pt-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-sm border border-[#DFDBD2] bg-[#FFFFFF] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#E2603C]">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
          Dispatch Receipt Lookup
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] sm:text-4xl">
          Track Your Bundle Delivery<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
        </h1>
        <p className="mx-auto max-w-lg text-xs text-[#5C5A54] dark:text-[#9A968C] sm:text-sm">
          Check real-time SIM crediting status using your recipient phone number, order ID, or payment reference.
        </p>
      </div>

      {/* Main Lookup Sheet */}
      {enabled ? (
        <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#141413] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815] sm:p-8">
          <TrackForm slug={slug} />
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#FFFFFF] p-12 text-center font-mono text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]">
          This store is not accepting orders at this time.
        </div>
      )}

      {/* USSD Network Verification Strip */}
      <div className="mt-6 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="mb-3 flex items-center gap-2 border-b border-dashed border-[#DFDBD2] pb-2.5 dark:border-[#2E2D28]">
          <HelpCircle className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#141413] dark:text-[#F2EFE9]">
            Verify Non-Expiry Balance on Your Handset
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-md border border-[#DFDBD2] border-l-2 border-l-[#FFCB05] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#7A5900] dark:text-[#FCD34D]">
              MTN Ghana
            </span>
            <span className="text-[#5C5A54] dark:text-[#9A968C]">
              Dial{" "}
              <code className="rounded-xs border border-[#DFDBD2] bg-[#FFFFFF] px-1.5 py-0.5 font-mono font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]">
                *124#
              </code>{" "}
              to check bundle balance.
            </span>
          </div>
          <div className="rounded-md border border-[#DFDBD2] border-l-2 border-l-[#E4002B] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#B40022] dark:text-[#F87171]">
              Telecel Ghana
            </span>
            <span className="text-[#5C5A54] dark:text-[#9A968C]">
              Dial{" "}
              <code className="rounded-xs border border-[#DFDBD2] bg-[#FFFFFF] px-1.5 py-0.5 font-mono font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]">
                *126#
              </code>{" "}
              or open Telecel Play.
            </span>
          </div>
          <div className="rounded-md border border-[#DFDBD2] border-l-2 border-l-[#005FB8] bg-[#F6F4EF] p-3.5 dark:border-[#2E2D28] dark:bg-[#10100E]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#00488C] dark:text-[#6BA9E8]">
              AT Ghana
            </span>
            <span className="text-[#5C5A54] dark:text-[#9A968C]">
              Dial{" "}
              <code className="rounded-xs border border-[#DFDBD2] bg-[#FFFFFF] px-1.5 py-0.5 font-mono font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]">
                *504#
              </code>{" "}
              to check bundle balance.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
