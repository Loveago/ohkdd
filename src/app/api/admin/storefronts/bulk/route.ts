import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleRouteError, apiError } from "@/lib/api-helpers";
import { recordAudit } from "@/lib/audit";

const bulkStorefrontSchema = z.object({
  storefrontIds: z.array(z.string().min(1)).min(1, "Select at least one storefront").max(200),
  action: z.enum(["SUSPEND", "REACTIVATE", "REMOVE"]),
});

/**
 * Admin: bulk suspend, re-enable, or remove storefronts.
 */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const input = bulkStorefrontSchema.parse(await request.json());
    const ids = Array.from(new Set(input.storefrontIds));

    let affected = 0;

    if (input.action === "SUSPEND") {
      const res = await prisma.storefront.updateMany({
        where: { id: { in: ids } },
        data: { status: "SUSPENDED" },
      });
      affected = res.count;
    } else if (input.action === "REACTIVATE") {
      const res = await prisma.storefront.updateMany({
        where: { id: { in: ids } },
        data: { status: "ENABLED" },
      });
      affected = res.count;
    } else if (input.action === "REMOVE") {
      const res = await prisma.storefront.deleteMany({
        where: { id: { in: ids } },
      });
      affected = res.count;
    } else {
      return apiError(400, "Unsupported bulk action");
    }

    await recordAudit({
      userId: admin.id,
      actorLabel: admin.email,
      action: `storefront.bulk_${input.action.toLowerCase()}`,
      target: `storefronts:${ids.length}`,
      newValue: JSON.stringify({ action: input.action, requested: ids.length, affected, ids }),
    });

    return NextResponse.json({
      ok: true,
      action: input.action,
      affected,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
