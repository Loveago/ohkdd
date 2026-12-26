import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Search,
  ExternalLink,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fromPesewas } from "@/lib/storefront";
import { buildWhatsAppLink } from "@/lib/storefront-utils";
import { NETWORK_BRANDS, storeHref } from "@/components/store/brands";
import type { NetworkProvider } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUS_CONFIG: Record<
  string,
  {
    icon: React.ElementType;
    iconCls: string;
    cardCls: string;
    stampCls: string;
    label: string;
    message: string;
  }
> = {
  PENDING: {
    icon: Clock,
    iconCls: "text-[#8A6406] dark:text-[#D9A626]",
    cardCls: "border-[#B8860B]/35 bg-[#B8860B]/10 text-[#5A4205] dark:border-[#D9A626]/35 dark:text-[#F5DC93]",
    stampCls: "border-[#B8860B] text-[#7A5900] dark:border-[#D9A626] dark:text-[#D9A626]",
    label: "Queued",
    message: "Payment received. Your order is queued on the carrier switch for SIM crediting.",
  },
  PROCESSING: {
    icon: Clock,
    iconCls: "text-[#C84B2A] dark:text-[#E2603C]",
    cardCls: "border-[#C84B2A]/35 bg-[#C84B2A]/10 text-[#6E2514] dark:border-[#E2603C]/35 dark:text-[#F4C0AE]",
    stampCls: "border-[#C84B2A] text-[#C84B2A] dark:border-[#E2603C] dark:text-[#E2603C]",
    label: "Dispatching",
    message: "Packet is routing through the telecom pipeline. Crediting typically takes 1–3 mins.",
  },
  COMPLETED: {
    icon: CheckCircle2,
    iconCls: "text-[#1F5C45] dark:text-[#4BB089]",
    cardCls: "border-[#1F5C45]/35 bg-[#1F5C45]/10 text-[#123829] dark:border-[#4BB089]/35 dark:text-[#B8E6D3]",
    stampCls: "border-[#1F5C45] text-[#1F5C45] dark:border-[#4BB089] dark:text-[#4BB089]",
    label: "Delivered",
    message: "Your non-expiry data package has been credited to the recipient SIM.",
  },
  SUCCESS: {
    icon: CheckCircle2,
    iconCls: "text-[#1F5C45] dark:text-[#4BB089]",
    cardCls: "border-[#1F5C45]/35 bg-[#1F5C45]/10 text-[#123829] dark:border-[#4BB089]/35 dark:text-[#B8E6D3]",
    stampCls: "border-[#1F5C45] text-[#1F5C45] dark:border-[#4BB089] dark:text-[#4BB089]",
    label: "Delivered",
    message: "Your non-expiry data package has been credited to the recipient SIM.",
  },
  FAILED: {
    icon: XCircle,
    iconCls: "text-[#B42318] dark:text-[#F06454]",
    cardCls: "border-[#B42318]/35 bg-[#B42318]/10 text-[#7A1810] dark:border-[#F06454]/35 dark:text-[#F7B6AE]",
    stampCls: "border-[#B42318] text-[#B42318] dark:border-[#F06454] dark:text-[#F06454]",
    label: "Failed",
    message: "Delivery could not complete automatically. Contact the store with your reference number.",
  },
  CANCELLED: {
    icon: XCircle,
    iconCls: "text-[#5C5A54] dark:text-[#9A968C]",
    cardCls: "border-[#DFDBD2] bg-[#EDEAE2] text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]",
    stampCls: "border-[#5C5A54] text-[#5C5A54] dark:border-[#9A968C] dark:text-[#9A968C]",
    label: "Cancelled",
    message: "This order was cancelled. Please contact the store if you have questions.",
  },
  REFUNDED: {
    icon: AlertCircle,
    iconCls: "text-[#8A6406] dark:text-[#D9A626]",
    cardCls: "border-[#B8860B]/35 bg-[#B8860B]/10 text-[#5A4205] dark:border-[#D9A626]/35 dark:text-[#F5DC93]",
    stampCls: "border-[#B8860B] text-[#7A5900] dark:border-[#D9A626] dark:text-[#D9A626]",
    label: "Refunded",
    message: "This order has been refunded. Please contact the store if you have questions.",
  },
};

export default async function OrderReferencePage({
  params,
}: {
  params: Promise<{ slug: string; reference: string }>;
}) {
  const { slug, reference } = await params;

  let order = await prisma.storefrontOrder.findFirst({
    where: {
      paymentReference: reference,
      storefront: { slug },
    },
    include: {
      product: { include: { dataPackage: true } },
      storefront: true,
      underlyingOrder: true,
    },
  });

  if (!order && /^\d+$/.test(reference)) {
    order = await prisma.storefrontOrder.findFirst({
      where: {
        seq: parseInt(reference, 10),
        storefront: { slug },
      },
      include: {
        product: { include: { dataPackage: true } },
        storefront: true,
        underlyingOrder: true,
      },
    });
  }

  if (!order) notFound();

  if (order.status === "PENDING" && order.paymentReference) {
    try {
      const { verifyAndSettleStorefrontOrder } = await import("@/lib/storefront");
      const updated = await verifyAndSettleStorefrontOrder(order.paymentReference);
      if (updated?.settled) {
        order.status = "PROCESSING";
      }
    } catch (err) {
      console.error("Storefront order verify error:", err);
    }
  }

  if (order.underlyingOrder && (order.underlyingOrder.status === "PENDING" || order.underlyingOrder.status === "PROCESSING")) {
    try {
      const { syncTskconnectOrder } = await import("@/lib/provider-apis/router");
      const syncRes = await syncTskconnectOrder(order.underlyingOrder, "Storefront Order Page Sync");
      if (syncRes.changed && syncRes.newStatus) {
        order.underlyingOrder.status = syncRes.newStatus;
      }
    } catch (syncErr) {
      console.error("Storefront order sync error:", syncErr);
    }
  }

  let effectiveStatus = order.status;
  if (order.underlyingOrder) {
    effectiveStatus = order.underlyingOrder.status === "SUCCESS" ? "COMPLETED" : order.underlyingOrder.status;
  }

  const cfg = STATUS_CONFIG[effectiveStatus] ?? STATUS_CONFIG.PENDING;
  const StatusIcon = cfg.icon;
  const network = order.product.dataPackage.network as NetworkProvider;
  const brand = NETWORK_BRANDS[network] || NETWORK_BRANDS.MTN;
  const gbAmount = order.product.dataPackage.gbAmount;
  const amountGhs = fromPesewas(order.sellingPrice);
  const paystackFee = Math.round(amountGhs * 0.02 * 100) / 100;
  const totalPaid = Math.round((amountGhs + paystackFee) * 100) / 100;

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-6 sm:py-10">
      {/* Compact Status Notice */}
      <div className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-xs ${cfg.cardCls}`}>
        <StatusIcon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconCls}`} strokeWidth={1.75} />
        <div className="min-w-0">
          <span className="font-mono font-bold uppercase tracking-wider">{cfg.label}.</span>{" "}
          <span className="opacity-90">{cfg.message}</span>
        </div>
      </div>

      {/* Printed Dispatch Receipt */}
      <article className="overflow-hidden rounded-md border border-[#DFDBD2] border-t-2 border-t-[#141413] bg-[#FFFFFF] dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
        {/* Receipt Masthead */}
        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#DFDBD2] p-5 dark:border-[#2E2D28]">
          <div>
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#5C5A54] dark:text-[#9A968C]">
              okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> / Dispatch Receipt
            </span>
            <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              Order Summary
            </h1>
            <p className="mt-0.5 font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              {(() => {
                const d = new Date(order.createdAt);
                const dd = String(d.getDate()).padStart(2, "0");
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const yyyy = d.getFullYear();
                const time = d.toLocaleTimeString("en-GH", { hour: "2-digit", minute: "2-digit" });
                return `${dd}-${mm}-${yyyy} · ${time}`;
              })()}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-sm border-2 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${cfg.stampCls}`}
          >
            {cfg.label}
          </span>
        </div>

        {/* Receipt Body */}
        <div className="space-y-4 p-5 text-xs">
          {/* 01 / Dispatch Details */}
          <div className="space-y-2.5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              01 / Dispatch Details
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5C5A54] dark:text-[#9A968C]">Merchant</span>
              <span className="text-right font-semibold text-[#141413] dark:text-[#F2EFE9]">
                {order.storefront.name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5C5A54] dark:text-[#9A968C]">Carrier</span>
              <span
                className={`inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                  network === "MTN"
                    ? "border-[#D9AB00]/40 bg-[#FFCB05]/20 text-[#7A5900] dark:text-[#FCD34D]"
                    : network === "TELECEL"
                    ? "border-[#E4002B]/30 bg-[#E4002B]/10 text-[#B40022] dark:text-[#F87171]"
                    : "border-[#005FB8]/30 bg-[#005FB8]/10 text-[#00488C] dark:text-[#6BA9E8]"
                }`}
              >
                {brand.label}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5C5A54] dark:text-[#9A968C]">Bundle Size</span>
              <span className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                {gbAmount} GB
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5C5A54] dark:text-[#9A968C]">Recipient SIM</span>
              <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                {order.customerPhone}
              </span>
            </div>

            {order.customerEmail && !order.customerEmail.endsWith("@pycbundles.com") && (
              <div className="flex items-center justify-between gap-4">
                <span className="shrink-0 text-[#5C5A54] dark:text-[#9A968C]">Receipt Email</span>
                <span className="truncate font-mono text-[11px] text-[#141413] dark:text-[#F2EFE9]">
                  {order.customerEmail}
                </span>
              </div>
            )}
          </div>

          {/* Dashed Tear Line */}
          <div className="border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28] space-y-2.5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              02 / Settlement Ledger
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5C5A54] dark:text-[#9A968C]">Bundle Price</span>
              <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                ₵{amountGhs.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5C5A54] dark:text-[#9A968C]">Paystack Fee (2%)</span>
              <span className="font-mono font-semibold tabular-nums text-[#8A6406] dark:text-[#D9A626]">
                +₵{paystackFee.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-dashed border-[#DFDBD2] pt-2.5 font-bold text-[#141413] dark:border-[#2E2D28] dark:text-[#F2EFE9]">
              <span className="font-mono text-[11px] uppercase tracking-wider">Total Paid</span>
              <span className="font-mono text-base tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                ₵{totalPaid.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Dashed Tear Line / Reference */}
          <div className="border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28] space-y-2">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              03 / Reference
            </div>
            <div className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 text-center font-mono text-xs font-semibold tabular-nums text-[#141413] select-all dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]">
              {reference}
            </div>
          </div>
        </div>
      </article>

      {/* Stacked Action Buttons */}
      <div className="space-y-2.5">
        <Link
          href={storeHref(slug, "track")}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] font-mono text-xs font-semibold uppercase tracking-wider text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
        >
          <Search className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          <span>Track Order</span>
        </Link>

        <Link
          href={storeHref(slug)}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#C84B2A] font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
        >
          <span>Buy Another Bundle</span>
        </Link>
      </div>

      {/* WhatsApp Support Link */}
      {(() => {
        const waNumber = order.storefront.whatsapp || order.storefront.phone;
        const waLink = buildWhatsAppLink(
          waNumber,
          `Hello, I have a question about order ${reference} for ${order.customerPhone}`
        );
        if (!waLink) return null;
        return (
          <div className="pt-1 text-center">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#1F5C45] hover:underline dark:text-[#4BB089]"
            >
              <span>Need help? Chat with {order.storefront.name} on WhatsApp</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </a>
          </div>
        );
      })()}
    </div>
  );
}
