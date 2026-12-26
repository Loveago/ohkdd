import { NextRequest, NextResponse } from "next/server";
import { getRequestOrigin } from "@/lib/api-helpers";
import { settleBuyNowOrder } from "@/lib/buy-now-paystack";

/**
 * Callback URL after Paystack hosted checkout for a direct Buy Now order.
 * Verifies the charge idempotently, creates & dispatches the Order, then
 * redirects back to /dashboard/buy-now with status & orderId.
 */
export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);
  const rawRef =
    request.nextUrl.searchParams.get("reference") ??
    request.nextUrl.searchParams.get("trxref") ??
    "";
  const reference = rawRef.trim();

  if (!reference) {
    return NextResponse.redirect(new URL("/dashboard/buy-now?paystack=failed", origin));
  }

  let outcome: "success" | "pending" | "failed" = "failed";
  let orderId: number | undefined;

  try {
    let result = await settleBuyNowOrder(reference);

    if (!result.settled && result.status !== "failed" && result.status !== "abandoned") {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      result = await settleBuyNowOrder(reference);
    }

    if (result.settled) {
      outcome = "success";
      orderId = result.orderId;
    } else if (result.status === "ongoing" || result.status === "pending") {
      outcome = "pending";
    } else {
      outcome = "failed";
    }
  } catch (err) {
    console.error("Buy Now Paystack callback error:", err);
    outcome = "failed";
  }

  const dest = new URL("/dashboard/buy-now", origin);
  dest.searchParams.set("paystack", outcome);
  dest.searchParams.set("reference", reference);
  if (orderId) dest.searchParams.set("orderId", String(orderId));

  return NextResponse.redirect(dest);
}
