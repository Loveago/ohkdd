import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { StatCard } from "@/components/shared";
import { ProfileForms } from "./profile-form";
import { formatGHS, canAccessDeveloperApi } from "@/lib/types";
import { getEffectivePricingProfileForUser } from "@/lib/orders";
import {
  ArrowDownLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Fingerprint,
  Phone,
  Tag,
  Ticket,
  Wallet,
  XCircle,
  ShieldCheck,
  Package,
} from "lucide-react";

export default async function ProfilePage() {
  const current = await getCurrentUser();
  if (!current) return null; // guarded by middleware

  const user = await prisma.user.findUnique({
    where: { id: current.id },
    select: {
      name: true,
      email: true,
      phone: true,
      role: true,
      status: true,
      balance: true,
      createdAt: true,
      pricingProfileId: true,
      referredById: true,
      signupCodeUsage: {
        select: {
          signupCode: { select: { code: true } },
        },
      },
    },
  });
  if (!user) return null;

  const effectiveProfile = await getEffectivePricingProfileForUser({
    id: current.id,
    role: user.role,
    pricingProfileId: user.pricingProfileId,
  });
  const profileName = effectiveProfile?.name ?? "Standard";

  const statusGroups = await prisma.order.groupBy({
    by: ["status"],
    where: { userId: current.id },
    _count: { _all: true },
    _sum: { amount: true },
  });
  const countOf = (s: string) => statusGroups.find((g) => g.status === s)?._count._all ?? 0;
  const totalOrders = statusGroups.reduce((n, g) => n + g._count._all, 0);
  const totalSpend = statusGroups.reduce((n, g) => n + (g._sum.amount ?? 0), 0);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const memberSince = new Date(user.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-semibold text-[#1F5C45] dark:text-[#4FA886]">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                Account &amp; Security
              </span>
              <span>/</span>
              <span>okdata Identity</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl dark:text-[#F2EFE9]">
              Profile &amp; Settings
            </h1>
            <p className="mt-1 text-sm text-[#5C5A54] dark:text-[#9A968C]">
              Manage your personal credentials, authentication security, and account tier status.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
            <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
            Verified User
          </span>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Orders" value={totalOrders.toLocaleString()} icon={ClipboardList} />
        <StatCard title="Successful" value={countOf("SUCCESS").toLocaleString()} icon={CheckCircle2} />
        <StatCard title="Failed" value={countOf("FAILED").toLocaleString()} icon={XCircle} />
        <StatCard title="Total Spend" value={formatGHS(totalSpend)} icon={Wallet} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Identity card + quick links */}
        <div className="space-y-5">
          <div className="overflow-hidden rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
            <div className="bg-[#141413] px-6 py-5 flex items-center justify-between border-b border-[#2E2D28]">
              <span className="flex h-14 w-14 items-center justify-center rounded-md border border-[#E2603C]/50 bg-[#22221E] font-display text-xl font-bold text-[#F2EFE9]">
                {initials}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/50 bg-[#1F5C45]/20 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6CC7A2]">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {user.status.toLowerCase()}
              </span>
            </div>

            <div className="px-6 py-5">
              <h2 className="truncate font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                {user.name}
              </h2>
              <p className="truncate font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                {user.email}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]">
                  {user.role}
                </span>
                <span className="rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A93A1E] dark:text-[#E2603C]">
                  Tier: {profileName}
                </span>
              </div>

              <dl className="mt-5 space-y-3 border-t border-dashed border-[#DFDBD2] pt-4 text-xs dark:border-[#2E2D28]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    <Fingerprint strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                    User ID
                  </dt>
                  <dd
                    className="max-w-[140px] truncate font-mono text-[11px] font-semibold text-[#141413] dark:text-[#F2EFE9]"
                    title={current.id}
                  >
                    {current.id}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    <Phone strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                    Phone
                  </dt>
                  <dd className="truncate font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {user.phone || "Not set"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    <Tag strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                    Pricing
                  </dt>
                  <dd className="truncate font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    {profileName}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    <Wallet strokeWidth={1.75} className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA886]" />
                    Balance
                  </dt>
                  <dd className="font-mono text-sm font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                    {formatGHS(user.balance)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    <CalendarDays strokeWidth={1.75} className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" />
                    Joined
                  </dt>
                  <dd className="font-mono text-[11px] text-[#141413] dark:text-[#F2EFE9]">
                    {memberSince}
                  </dd>
                </div>
                {user.signupCodeUsage?.signupCode?.code && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      <Ticket strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                      Signup Code
                    </dt>
                    <dd className="rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#A93A1E] dark:text-[#E2603C]">
                      {user.signupCodeUsage.signupCode.code}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/dashboard/billing"
              className="group rounded-lg border border-[#DFDBD2] bg-white p-4 transition hover:border-[#C84B2A]/50 dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#E2603C]/50"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]">
                <ArrowDownLeft strokeWidth={1.75} className="h-4 w-4" />
              </div>
              <p className="mt-3 text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">Top up wallet</p>
              <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Instant deposit</p>
            </Link>
            {canAccessDeveloperApi(user.role, user.referredById) ? (
              <Link
                href="/dashboard/api-docs"
                className="group rounded-lg border border-[#DFDBD2] bg-white p-4 transition hover:border-[#C84B2A]/50 dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#E2603C]/50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]">
                  <BookOpen strokeWidth={1.75} className="h-4 w-4" />
                </div>
                <p className="mt-3 text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">API Reference</p>
                <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Integrate &amp; automate</p>
              </Link>
            ) : (
              <Link
                href="/dashboard/packages"
                className="group rounded-lg border border-[#DFDBD2] bg-white p-4 transition hover:border-[#C84B2A]/50 dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#E2603C]/50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]">
                  <Package strokeWidth={1.75} className="h-4 w-4" />
                </div>
                <p className="mt-3 text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">Data Packages</p>
                <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Wholesale rates</p>
              </Link>
            )}
          </div>
        </div>

        {/* Right Column: Forms */}
        <div className="lg:col-span-2">
          <ProfileForms initial={{ name: user.name, email: user.email, phone: user.phone ?? "" }} />
        </div>
      </div>
    </div>
  );
}
