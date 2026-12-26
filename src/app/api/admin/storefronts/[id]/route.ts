import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleRouteError, apiError } from "@/lib/api-helpers";
import {
  isValidSlug,
  slugify,
  RESERVED_SLUGS,
  fromPesewas,
  toPesewas,
} from "@/lib/storefront";
import { recordAudit } from "@/lib/audit";

const packageUpdateSchema = z.object({
  id: z.string().min(1),
  sellingPriceGHS: z.coerce.number().min(0, "Price cannot be negative").max(50000),
  isActive: z.boolean(),
});

const adminEditStorefrontSchema = z.object({
  name: z.string().trim().min(2, "Store name is required").max(80).optional(),
  slug: z.string().trim().min(3).max(40).optional(),
  description: z.string().max(400).nullable().optional(),
  phone: z.string().max(40).nullable().optional(),
  whatsapp: z.string().max(40).nullable().optional(),
  whatsappGroupLink: z.string().max(300).nullable().optional(),
  email: z.string().max(120).nullable().optional(),
  location: z.string().max(120).nullable().optional(),
  notice: z.string().max(400).nullable().optional(),
  contactText: z.string().max(200).nullable().optional(),
  whatsappLabel: z.string().max(60).nullable().optional(),
  payoutNetwork: z.string().max(30).nullable().optional(),
  payoutNumber: z.string().max(40).nullable().optional(),
  payoutAccountName: z.string().max(120).nullable().optional(),
  status: z.enum(["NOT_ENABLED", "PENDING", "ENABLED", "SUSPENDED", "REJECTED"]).optional(),
  isActive: z.boolean().optional(),
  reviewsEnabled: z.boolean().optional(),
  afaEnabled: z.boolean().optional(),
  packages: z.array(packageUpdateSchema).optional(),
});

/**
 * Admin: load full editable details and packages for a single storefront.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;

    const storefront = await prisma.storefront.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        products: {
          include: {
            dataPackage: {
              select: {
                id: true,
                network: true,
                name: true,
                gbAmount: true,
                retailPriceGHS: true,
                active: true,
              },
            },
          },
          orderBy: [
            { dataPackage: { network: "asc" } },
            { dataPackage: { gbAmount: "asc" } },
          ],
        },
      },
    });

    if (!storefront) return apiError(404, "Storefront not found");

    return NextResponse.json({
      storefront: {
        id: storefront.id,
        userId: storefront.userId,
        ownerName: storefront.user.name,
        ownerEmail: storefront.user.email,
        slug: storefront.slug,
        name: storefront.name,
        description: storefront.description ?? "",
        phone: storefront.phone ?? "",
        whatsapp: storefront.whatsapp ?? "",
        whatsappGroupLink: storefront.whatsappGroupLink ?? "",
        email: storefront.email ?? "",
        location: storefront.location ?? "",
        notice: storefront.notice ?? "",
        contactText: storefront.contactText ?? "",
        whatsappLabel: storefront.whatsappLabel ?? "",
        payoutNetwork: storefront.payoutNetwork ?? "",
        payoutNumber: storefront.payoutNumber ?? "",
        payoutAccountName: storefront.payoutAccountName ?? "",
        status: storefront.status,
        isActive: storefront.isActive,
        reviewsEnabled: storefront.reviewsEnabled,
        afaEnabled: storefront.afaEnabled,
      },
      packages: storefront.products.map((p) => ({
        id: p.id,
        packageId: p.packageId,
        network: p.dataPackage.network,
        name: p.dataPackage.name,
        gbAmount: p.dataPackage.gbAmount,
        retailPriceGHS: p.dataPackage.retailPriceGHS,
        sellingPriceGHS: fromPesewas(p.sellingPrice),
        isActive: p.isActive,
        catalogActive: p.dataPackage.active,
      })),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

/**
 * Admin: update a storefront's identity, slug, WhatsApp/links, payout info,
 * toggles, and package prices/availability.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const input = adminEditStorefrontSchema.parse(await request.json());

    const existing = await prisma.storefront.findUnique({ where: { id } });
    if (!existing) return apiError(404, "Storefront not found");

    const data: Record<string, unknown> = {};

    if (input.name !== undefined) data.name = input.name;
    if (input.slug !== undefined) {
      const nextSlug = slugify(input.slug);
      if (!isValidSlug(nextSlug) || RESERVED_SLUGS.has(nextSlug)) {
        return apiError(400, "Invalid or reserved store slug (use 3–32 lowercase letters, numbers, dashes).");
      }
      if (nextSlug !== existing.slug) {
        const taken = await prisma.storefront.findFirst({
          where: { slug: nextSlug, NOT: { id } },
          select: { id: true },
        });
        if (taken) return apiError(409, "That store slug is already taken by another storefront.");
      }
      data.slug = nextSlug;
    }

    const optStrFields = [
      "description",
      "phone",
      "whatsapp",
      "whatsappGroupLink",
      "email",
      "location",
      "notice",
      "contactText",
      "whatsappLabel",
      "payoutNetwork",
      "payoutNumber",
      "payoutAccountName",
    ] as const;

    for (const f of optStrFields) {
      if (input[f] !== undefined) {
        const v = input[f];
        data[f] = typeof v === "string" && v.trim() === "" ? null : v?.trim() ?? null;
      }
    }

    if (input.status !== undefined) data.status = input.status;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.reviewsEnabled !== undefined) data.reviewsEnabled = input.reviewsEnabled;
    if (input.afaEnabled !== undefined) data.afaEnabled = input.afaEnabled;

    const updated = await prisma.$transaction(async (tx) => {
      const sf = await tx.storefront.update({
        where: { id },
        data,
      });

      if (input.packages && input.packages.length > 0) {
        for (const pkg of input.packages) {
          await tx.storefrontProduct.updateMany({
            where: { id: pkg.id, storefrontId: id },
            data: {
              sellingPrice: toPesewas(pkg.sellingPriceGHS),
              isActive: pkg.isActive,
            },
          });
        }
      }

      return sf;
    });

    await recordAudit({
      userId: admin.id,
      actorLabel: admin.email,
      action: "storefront.admin_edit",
      target: `storefront:${id}`,
      newValue: JSON.stringify({
        name: updated.name,
        slug: updated.slug,
        status: updated.status,
        isActive: updated.isActive,
        packagesUpdated: input.packages?.length ?? 0,
      }),
    });

    return NextResponse.json({ storefront: updated });
  } catch (err) {
    return handleRouteError(err);
  }
}
