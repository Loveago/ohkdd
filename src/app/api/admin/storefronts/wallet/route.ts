import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleRouteError, apiError } from "@/lib/api-helpers";
import { adminStorefrontWalletAdjustSchema } from "@/lib/validation";
import { ensureWallet, toPesewas, fromPesewas } from "@/lib/storefront";
import { recordAudit } from "@/lib/audit";

/**
 * Admin: atomically credit or debit a reseller's Storefront Wallet.
 * Recorded in StorefrontWalletTransaction and AuditLog.
 */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const input = adminStorefrontWalletAdjustSchema.parse(await request.json());

    const target = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { id: true, name: true, email: true },
    });
    if (!target) return apiError(404, "User not found");

    const deltaPesewas = toPesewas(input.amountGHS);
    if (deltaPesewas <= 0) {
      return apiError(400, "Amount must be at least GHS 0.01");
    }

    await ensureWallet(input.userId);

    const updated = await prisma.$transaction(async (tx) => {
      const wallet = await tx.storefrontWallet.findUnique({
        where: { userId: input.userId },
      });
      if (!wallet) throw new Error("WALLET_NOT_FOUND");

      if (input.direction === "DEBIT" && wallet.balance < deltaPesewas) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      const nextWallet = await tx.storefrontWallet.update({
        where: { userId: input.userId },
        data: {
          balance:
            input.direction === "CREDIT"
              ? { increment: deltaPesewas }
              : { decrement: deltaPesewas },
        },
      });

      await tx.storefrontWalletTransaction.create({
        data: {
          walletId: wallet.id,
          type: "ADJUSTMENT",
          amount: input.direction === "CREDIT" ? deltaPesewas : -deltaPesewas,
          balanceBefore: wallet.balance,
          balanceAfter: nextWallet.balance,
          pendingBefore: wallet.pendingBalance,
          pendingAfter: wallet.pendingBalance,
          reference: `ADM-${Date.now().toString(36).toUpperCase()}`,
          description: `${input.direction === "CREDIT" ? "Admin credit" : "Admin debit"} by ${admin.email}: ${input.note}`,
        },
      });

      return nextWallet;
    });

    await recordAudit({
      userId: admin.id,
      actorLabel: admin.email,
      action: `storefront.wallet_${input.direction.toLowerCase()}`,
      target: `storefront-wallet:${input.userId}`,
      newValue: JSON.stringify({
        direction: input.direction,
        amountGHS: input.amountGHS,
        newBalanceGHS: fromPesewas(updated.balance),
        note: input.note,
      }),
    });

    return NextResponse.json({
      balance: updated.balance,
      balanceGHS: fromPesewas(updated.balance),
      pendingBalance: updated.pendingBalance,
      pendingBalanceGHS: fromPesewas(updated.pendingBalance),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_BALANCE") {
      return apiError(400, "Debit exceeds the reseller's available storefront balance.");
    }
    return handleRouteError(err);
  }
}
