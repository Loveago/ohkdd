import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, getClientIp } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { handleRouteError, apiError, getRequestOrigin } from "@/lib/api-helpers";
import { getOrderAvailabilityStatus, isNetworkEnabled, resolveUserWholesalePrice } from "@/lib/orders";
import {
  isPaystackConfigured,
  initializeTransaction,
  calculatePaystackFee,
} from "@/lib/paystack";
import { BUY_NOW_REF_PREFIX, type BuyNowMetadata } from "@/lib/buy-now-paystack";
import {
  validateMtnOrderRecipient,
  isMtnVerificationEnabled,
  normalizeGhanaPhoneNumber,
} from "@/lib/mtn-verification";

const buyNowPaystackSchema = z.object({
  packageId: z.string().min(1),
  phoneNumber: z.string().trim().min(9).max(15),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    if (user.status === "FROZEN") {
      return apiError(403, "Your account is frozen. You cannot place orders. Please contact support.");
    }

    const availability = await getOrderAvailabilityStatus();
    if (!availability.available) {
      return apiError(503, availability.message);
    }

    if (!(await isPaystackConfigured())) {
      return apiError(
        503,
        "Paystack is not configured yet. Please contact the administrator to enable direct payments."
      );
    }

    const body = await request.json();
    const input = buyNowPaystackSchema.parse(body);

    const normalizedPhone = normalizeGhanaPhoneNumber(input.phoneNumber);
    if (!/^0\d{9}$/.test(normalizedPhone)) {
      return apiError(400, "Enter a valid 10-digit Ghana phone number (e.g. 0241234567).");
    }

    const pkg = await prisma.dataPackage.findUnique({
      where: { id: input.packageId },
    });
    if (!pkg || !pkg.active) {
      return apiError(400, "The selected data bundle is currently unavailable.");
    }

    if (!(await isNetworkEnabled(pkg.network))) {
      const label =
        pkg.network === "AIRTELTIGO_BIGTIME"
          ? "AT Big Time"
          : pkg.network === "AIRTELTIGO"
          ? "AT iShare"
          : pkg.network;
      return apiError(503, `${label} orders are currently turned off by administrator.`);
    }

    // Check active in-flight order for the same phone number
    const latestOrder = await prisma.order.findFirst({
      where: { phoneNumber: normalizedPhone },
      orderBy: { createdAt: "desc" },
      select: { phoneNumber: true, status: true },
    });
    if (latestOrder && (latestOrder.status === "PENDING" || latestOrder.status === "PROCESSING")) {
      return apiError(
        400,
        `Cannot place order for ${latestOrder.phoneNumber}: this number currently has an active order in ${latestOrder.status.toLowerCase()} status.`
      );
    }

    // MTN verification check if enabled
    if (pkg.network.toUpperCase() === "MTN" && (await isMtnVerificationEnabled())) {
      const check = await validateMtnOrderRecipient(normalizedPhone, pkg.network, user.id, {
        throwOnFailure: false,
      });
      if (!check.allowed) {
        return apiError(400, check.reason || "This MTN number is not verified for dispatch.");
      }
    }

    const resolved = await resolveUserWholesalePrice(user, pkg);
    const baseAmount =
      typeof resolved === "number" && resolved > 0 ? resolved : pkg.retailPriceGHS;

    if (!baseAmount || baseAmount <= 0) {
      return apiError(400, `No valid price configured for ${pkg.network} ${pkg.gbAmount}GB.`);
    }

    const feeCalc = calculatePaystackFee(baseAmount);
    const reference = `${BUY_NOW_REF_PREFIX}${Date.now().toString(36).toUpperCase()}-${randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    const metadata: BuyNowMetadata = {
      type: "BUY_NOW_PAYSTACK",
      packageId: pkg.id,
      network: pkg.network,
      gbAmount: pkg.gbAmount,
      phoneNumber: normalizedPhone,
      baseAmount: Math.round(baseAmount * 100) / 100,
      feeAmount: feeCalc.feeGhs,
      chargedAmount: feeCalc.totalGhs,
    };

    const tx = await prisma.walletTransaction.create({
      data: {
        userId: user.id,
        type: "BUY_NOW_PAYSTACK",
        amount: metadata.baseAmount,
        status: "PENDING",
        reference,
        note: JSON.stringify(metadata),
      },
    });

    try {
      const origin = getRequestOrigin(request);
      const auth = await initializeTransaction({
        email: user.email,
        amountPesewas: feeCalc.totalPesewas,
        reference,
        callbackUrl: `${origin}/api/orders/buy-now/paystack/callback`,
        metadata: {
          ...metadata,
          walletTransactionId: tx.id,
          userId: user.id,
        },
      });

      await recordAudit({
        userId: user.id,
        actorLabel: user.email,
        action: "order.buy_now_paystack_init",
        target: `transaction:${tx.id}`,
        newValue: JSON.stringify({
          reference,
          packageId: pkg.id,
          network: pkg.network,
          gbAmount: pkg.gbAmount,
          phoneNumber: normalizedPhone,
          baseAmount: metadata.baseAmount,
          feeAmount: metadata.feeAmount,
          chargedAmount: metadata.chargedAmount,
        }),
        ip: await getClientIp(),
      });

      return NextResponse.json({
        reference,
        authorizationUrl: auth.authorization_url,
        baseAmount: metadata.baseAmount,
        feeAmount: metadata.feeAmount,
        chargedAmount: metadata.chargedAmount,
      });
    } catch (initErr) {
      await prisma.walletTransaction.delete({ where: { id: tx.id } }).catch(() => undefined);
      return apiError(
        502,
        initErr instanceof Error ? initErr.message : "Paystack initialization failed"
      );
    }
  } catch (err) {
    return handleRouteError(err);
  }
}
