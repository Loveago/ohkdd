import { prisma } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";
import { distributeAffiliateCommissions } from "@/lib/affiliate";
import {
  PAYSTACK_CURRENCY,
  PAYSTACK_FEE_PERCENT,
  verifyTransaction,
  type PaystackVerification,
} from "@/lib/paystack";

export const BUY_NOW_REF_PREFIX = "BNO-";

export function isBuyNowReference(reference: string): boolean {
  return reference.startsWith(BUY_NOW_REF_PREFIX);
}

export interface BuyNowMetadata {
  type: "BUY_NOW_PAYSTACK";
  packageId: string;
  network: string;
  gbAmount: number;
  phoneNumber: string;
  baseAmount: number;
  feeAmount: number;
  chargedAmount: number;
  orderId?: number;
}

export function parseBuyNowMetadata(note: string | null): BuyNowMetadata | null {
  if (!note) return null;
  try {
    const parsed = JSON.parse(note) as Partial<BuyNowMetadata>;
    if (
      parsed &&
      parsed.type === "BUY_NOW_PAYSTACK" &&
      typeof parsed.phoneNumber === "string" &&
      typeof parsed.network === "string" &&
      typeof parsed.gbAmount === "number" &&
      typeof parsed.baseAmount === "number"
    ) {
      return parsed as BuyNowMetadata;
    }
  } catch {
    return null;
  }
  return null;
}

export interface SettleBuyNowResult {
  settled: boolean;
  alreadySettled: boolean;
  status?: string;
  orderId?: number;
  reference: string;
  reason?: string;
}

/**
 * Verifies a direct Buy Now Paystack transaction and atomically creates
 * the Order (and queues auto-dispatch). Strictly idempotent — safe when
 * both the redirect callback and Paystack webhook fire.
 */
export async function settleBuyNowOrder(
  reference: string,
  webhookEventData?: {
    status?: string;
    amount?: number;
    currency?: string;
    channel?: string;
  }
): Promise<SettleBuyNowResult> {
  const ref = reference.trim();
  if (!ref) {
    return { settled: false, alreadySettled: false, reference: ref, reason: "Missing reference" };
  }

  const txRow = await prisma.walletTransaction.findFirst({
    where: { reference: ref, type: "BUY_NOW_PAYSTACK" },
  });

  if (!txRow) {
    return {
      settled: false,
      alreadySettled: false,
      reference: ref,
      reason: "Buy Now payment record not found",
    };
  }

  if (txRow.status === "APPROVED") {
    const existingOrder = await prisma.order.findFirst({
      where: { externalReference: ref },
      select: { id: true },
    });
    return {
      settled: true,
      alreadySettled: true,
      status: "success",
      orderId: existingOrder?.id,
      reference: ref,
    };
  }

  if (txRow.status !== "PENDING") {
    return {
      settled: false,
      alreadySettled: false,
      status: txRow.status.toLowerCase(),
      reference: ref,
      reason: `Payment record is ${txRow.status}`,
    };
  }

  const meta = parseBuyNowMetadata(txRow.note);
  if (!meta) {
    return {
      settled: false,
      alreadySettled: false,
      reference: ref,
      reason: "Invalid Buy Now order metadata",
    };
  }

  const basePesewas = Math.round(meta.baseAmount * 100);
  const feePesewas = Math.round(basePesewas * PAYSTACK_FEE_PERCENT);
  const expectedTotalPesewas = basePesewas + feePesewas;

  let verification: PaystackVerification | null = null;
  let channel = webhookEventData?.channel;

  try {
    verification = await verifyTransaction(ref);
    channel = verification.channel || channel;
  } catch (err) {
    if (!webhookEventData) {
      return {
        settled: false,
        alreadySettled: false,
        reference: ref,
        reason: err instanceof Error ? err.message : "Paystack verification failed",
      };
    }
  }

  const status = verification?.status ?? webhookEventData?.status ?? "unknown";
  const currency = verification?.currency ?? webhookEventData?.currency;
  const amount = verification?.amount ?? webhookEventData?.amount ?? 0;

  if (status !== "success") {
    return {
      settled: false,
      alreadySettled: false,
      status,
      reference: ref,
      reason: `Payment status is ${status}`,
    };
  }

  const amountValid = amount === expectedTotalPesewas || amount === basePesewas;
  if (currency !== PAYSTACK_CURRENCY || !amountValid) {
    return {
      settled: false,
      alreadySettled: false,
      status,
      reference: ref,
      reason: `Verification mismatch: currency=${currency}, amount=${amount}, expected=${expectedTotalPesewas}`,
    };
  }

  const createdResult = await prisma.$transaction(async (tx) => {
    const claimed = await tx.walletTransaction.updateMany({
      where: { id: txRow.id, status: "PENDING" },
      data: {
        status: "APPROVED",
        note: JSON.stringify({
          ...meta,
          channel: channel ?? "paystack",
        }),
      },
    });

    if (claimed.count === 0) {
      const existingOrder = await tx.order.findFirst({
        where: { externalReference: ref },
        select: { id: true },
      });
      return { alreadySettled: true as const, order: existingOrder };
    }

    const order = await tx.order.create({
      data: {
        userId: txRow.userId,
        phoneNumber: meta.phoneNumber,
        network: meta.network,
        gbAmount: meta.gbAmount,
        amount: meta.baseAmount,
        packageId: meta.packageId || undefined,
        status: "PENDING",
        source: "WEB",
        externalReference: ref,
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: "PENDING",
        note: `Direct Buy Now payment confirmed via Paystack${channel ? ` (${channel})` : ""} · Ref ${ref}`,
        changedBy: "paystack",
      },
    });

    await tx.walletTransaction.update({
      where: { id: txRow.id },
      data: {
        note: JSON.stringify({
          ...meta,
          orderId: order.id,
          channel: channel ?? "paystack",
        }),
      },
    });

    // Distribute cascading affiliate commissions
    try {
      await distributeAffiliateCommissions(tx, {
        originOrderId: order.id,
        userId: txRow.userId,
        packageId: order.packageId,
        gbAmount: order.gbAmount,
        network: order.network,
        amount: order.amount,
      });
    } catch (affErr) {
      console.error("Buy Now affiliate commission error:", affErr);
    }

    return { alreadySettled: false as const, order };
  });

  if (createdResult.alreadySettled) {
    return {
      settled: true,
      alreadySettled: true,
      status: "success",
      orderId: createdResult.order?.id,
      reference: ref,
    };
  }

  const orderId = createdResult.order!.id;

  await recordAudit({
    userId: txRow.userId,
    actorLabel: "paystack",
    action: "order.buy_now_paystack_settled",
    target: `order:${orderId}`,
    newValue: JSON.stringify({
      reference: ref,
      network: meta.network,
      gbAmount: meta.gbAmount,
      phoneNumber: meta.phoneNumber,
      baseAmount: meta.baseAmount,
      feeAmount: meta.feeAmount,
      chargedAmount: meta.chargedAmount,
      channel,
    }),
  });

  // Trigger automated provider dispatch
  try {
    const { getProviderRoutingConfig, dispatchOrdersBatch, shouldAutoDispatch } = await import(
      "@/lib/provider-apis/router"
    );
    const config = await getProviderRoutingConfig();
    if (shouldAutoDispatch(config)) {
      dispatchOrdersBatch([orderId]).catch((err) => {
        console.error("Buy Now auto-dispatch error:", err);
      });
    }
  } catch (err) {
    console.error("Buy Now auto-dispatch check error:", err);
  }

  return {
    settled: true,
    alreadySettled: false,
    status: "success",
    orderId,
    reference: ref,
  };
}
