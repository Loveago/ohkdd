import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { handleRouteError, apiError } from "@/lib/api-helpers";
import { requestAffiliateWithdrawal } from "@/lib/affiliate";

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (user.referredById) {
      return apiError(403, "Sub-agents do not have an affiliate account.");
    }
    const body = await request.json();

    if (body?.payoutMethod === "MAIN_WALLET") {
      return apiError(400, "Transfers to main wallet are disabled. Only Mobile Money (MoMo) withdrawals are supported.");
    }

    const withdrawal = await requestAffiliateWithdrawal(user.id, {
      ...body,
      payoutMethod: "MOMO",
    });

    return NextResponse.json({
      success: true,
      withdrawal,
    });
  } catch (err: any) {
    if (err.message && err.message.includes("Insufficient")) {
      return apiError(400, err.message);
    }
    return handleRouteError(err);
  }
}
