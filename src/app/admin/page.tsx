import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { getOrderStats, isOrderProcessingHalted } from "@/lib/orders";
import { formatGHS, formatDateTime } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { DashboardAutoRefresh } from "@/components/admin/dashboard-auto-refresh";
import {
  Users,
  Layers,
  CheckCircle2,
  Wallet,
  AlertTriangle,
  TrendingUp,
  Smartphone,
  Ticket,
  Clock,
  ArrowDownLeft,
  ShieldCheck,
  Banknote,
  Activity,
  PlusCircle,
  FileSpreadsheet,
  Server,
  Megaphone,
  ArrowUpRight,
  ChevronRight,
  Radio,
  Zap,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    stats,
    userCount,
    resellerAgg,
    activeUsers,
    recent,
    halted,
    incomingTodayAgg,
    unclaimedAgg,
    claimedTodayAgg,
    claimsTodayCount,
    activeSignupCodesCount,
    codeRegistrationsCount,
    acceptedMtnCount,
    pendingMtnCount,
    processingMtnCount,
    rejectedMtnCount,
    blockedMtnCount,
    pendingWithdrawalsCount,
    pendingDisputesCount,
    providerMtnSetting,
    providerTelecelSetting,
    providerAtSetting,
  ] = await Promise.all([
    getOrderStats({}),
    prisma.user.count(),
    prisma.user.aggregate({ where: { role: { in: ["RESELLER", "AGENT", "USER"] } }, _sum: { balance: true } }),
    prisma.user.count({ where: { lastLoginAt: { gte: since } } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { name: true, email: true } } },
    }),
    isOrderProcessingHalted(),
    // INCOMING MOMO TODAY
    prisma.incomingMomoTransaction.aggregate({
      where: { createdAt: { gte: startOfDay } },
      _sum: { amount: true },
      _count: { id: true },
    }),
    // UNCLAIMED MOMO
    prisma.incomingMomoTransaction.aggregate({
      where: { status: "AVAILABLE" },
      _sum: { amount: true },
      _count: { id: true },
    }),
    // CLAIMED TODAY
    prisma.incomingMomoTransaction.aggregate({
      where: { status: "CLAIMED", updatedAt: { gte: startOfDay } },
      _sum: { amount: true },
      _count: { id: true },
    }),
    // CLAIMS TODAY
    prisma.sendClaim.count({
      where: { createdAt: { gte: startOfDay } },
    }),
    // ACTIVE SIGNUP CODES
    prisma.signupCode.count({
      where: { status: "ACTIVE" },
    }),
    // CODE REGISTRATIONS
    prisma.signupCodeUsage.count(),
    // MTN NUMBER VERIFICATION
    prisma.acceptedMtnNumber.count(),
    prisma.mtnVerificationRequest.count({ where: { status: "SUBMITTED" } }),
    prisma.mtnVerificationRequest.count({ where: { status: "PROCESSING" } }),
    prisma.mtnVerificationRequest.count({ where: { status: "REJECTED" } }),
    prisma.blockedMtnNumber.count(),
    prisma.storefrontWithdrawal.count({ where: { status: "PENDING" } }),
    prisma.deliveryReport.count({ where: { status: "UNDER_REVIEW" } }),
    // PROVIDER ROUTING MODES
    prisma.systemSetting.findUnique({ where: { key: "provider_routing_mode_mtn" } }),
    prisma.systemSetting.findUnique({ where: { key: "provider_routing_mode_telecel" } }),
    prisma.systemSetting.findUnique({ where: { key: "provider_routing_mode_airteltigo" } }),
  ]);

  const totalActionItems = pendingWithdrawalsCount + pendingDisputesCount + pendingMtnCount;

  return (
    <div className="space-y-6">
      {/* Top Header Command Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
              Platform Command Center
            </h1>
            <span className="rounded-sm bg-forest-500/10 text-forest-500 dark:text-[#34966F] border border-forest-500/25 dark:border-[#34966F]/30 px-2 py-0.5 text-[10px] font-bold font-mono uppercase">
              LIVE ENGINE
            </span>
          </div>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-1">
            Real-time telecom dispatch, financial settlements, provider routing &amp; platform health
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <DashboardAutoRefresh />
          <Link
            href="/admin/orders"
            className="flex items-center gap-1.5 rounded-md bg-white hover:bg-[#EDEAE2] dark:bg-[#181815] dark:hover:bg-[#22221E] border border-[#DFDBD2] dark:border-[#2E2D28] px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-brand-500 dark:text-brand-400" />
            <span>Orders Desk</span>
          </Link>
          <Link
            href="/admin/notifications"
            className="flex items-center gap-1.5 rounded-md bg-brand-500 hover:bg-brand-600 dark:bg-brand-400 dark:hover:bg-brand-500 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-white transition-all active:scale-95"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>Broadcast</span>
          </Link>
        </div>
      </div>

      {/* Emergency Status Alert if halted */}
      {halted && (
        <div className="rounded-lg border border-[#B3261E]/30 bg-[#B3261E] p-4 text-xs font-medium text-[#B3261E] dark:text-[#E05A4F] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#B3261E] animate-ping" />
            <AlertTriangle className="h-4 w-4 text-[#B3261E] shrink-0" />
            <span>
              <strong className="text-[#B3261E] dark:text-white">Order processing is currently HALTED.</strong> All incoming order submissions are blocked platform-wide.
            </span>
          </div>
          <Link
            href="/admin/settings"
            className="rounded-md bg-[#B3261E] px-3.5 py-1.5 font-bold text-white hover:bg-[#B3261E] transition-colors"
          >
            Resume Processing →
          </Link>
        </div>
      )}

      {/* Urgent Attention Queue Banner */}
      {totalActionItems > 0 && (
        <div className="rounded-lg border border-accent-500/30 bg-accent-500/5 dark:bg-accent-400/5 p-4 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-accent-600 dark:text-accent-400 font-mono font-bold uppercase tracking-wider text-[11px]">
              <span className="h-2 w-2 rounded-full bg-accent-500 animate-pulse" />
              <span>Operational Attention Needed ({totalActionItems} Pending Items)</span>
            </div>
            <span className="text-[10px] text-accent-600 dark:text-accent-400/80 font-mono">Immediate Review</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {pendingWithdrawalsCount > 0 && (
              <Link
                href="/admin/storefronts/withdrawals"
                className="flex items-center justify-between p-3 rounded-md bg-white dark:bg-[#181815] border border-accent-500/25 dark:border-accent-400/20 hover:border-accent-500 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Banknote className="h-4 w-4 text-accent-500 shrink-0" />
                  <div>
                    <div className="font-bold text-[#141413] dark:text-[#F2EFE9] tabular-nums">{pendingWithdrawalsCount} Payout Requests</div>
                    <div className="text-[10px] text-[#5C5A54] dark:text-[#9A968C]">Storefront MoMo transfers</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-accent-500" />
              </Link>
            )}

            {pendingDisputesCount > 0 && (
              <Link
                href="/admin/delivery-reports"
                className="flex items-center justify-between p-3 rounded-md bg-white dark:bg-[#181815] border border-[#B3261E]/30 dark:border-[#E05A4F]/30 hover:border-[#B3261E]/30 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-[#B3261E] shrink-0" />
                  <div>
                    <div className="font-bold text-[#141413] dark:text-[#F2EFE9] tabular-nums">{pendingDisputesCount} Open Disputes</div>
                    <div className="text-[10px] text-[#5C5A54] dark:text-[#9A968C]">&quot;Not Received&quot; reports</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#B3261E]" />
              </Link>
            )}

            {pendingMtnCount > 0 && (
              <Link
                href="/admin/mtn-verification"
                className="flex items-center justify-between p-3 rounded-md bg-white dark:bg-[#181815] border border-brand-500/25 dark:border-brand-400/20 hover:border-brand-500 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-brand-500 dark:text-brand-400 shrink-0" />
                  <div>
                    <div className="font-bold text-[#141413] dark:text-[#F2EFE9] tabular-nums">{pendingMtnCount} MTN Submissions</div>
                    <div className="text-[10px] text-[#5C5A54] dark:text-[#9A968C]">Awaiting verification batch</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-brand-500 dark:text-brand-400" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Row 1: High-Density Executive Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Orders Volume */}
        <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-3.5 sm:p-4 space-y-2 hover:border-brand-500/40 dark:hover:border-brand-400/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono uppercase tracking-wider text-[10px] font-semibold">Orders Volume</span>
            <span className="p-1.5 rounded-md bg-brand-500/10 text-brand-500 dark:text-brand-400">
              <Layers className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums">
            {stats.total.toLocaleString()}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
            <span className="text-forest-500 dark:text-[#34966F] font-semibold tabular-nums">{stats.success} completed</span>
            <span>·</span>
            <span className="text-accent-600 dark:text-accent-400 font-semibold tabular-nums">{stats.pending} in queue</span>
          </div>
        </div>

        {/* Reseller Float / Wallet Balances */}
        <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-3.5 sm:p-4 space-y-2 hover:border-brand-500/40 dark:hover:border-brand-400/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono uppercase tracking-wider text-[10px] font-semibold">Reseller Float</span>
            <span className="p-1.5 rounded-md bg-brand-500/10 text-brand-500 dark:text-brand-400">
              <Wallet className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-brand-500 dark:text-brand-400 font-mono tabular-nums break-all">
            {formatGHS(resellerAgg._sum.balance ?? 0)}
          </div>
          <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
            Active wallet liability held by users
          </div>
        </div>

        {/* MoMo Received Today */}
        <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-3.5 sm:p-4 space-y-2 hover:border-brand-500/40 dark:hover:border-brand-400/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono uppercase tracking-wider text-[10px] font-semibold">MoMo Today</span>
            <span className="p-1.5 rounded-md bg-forest-500/10 text-forest-500 dark:text-[#34966F]">
              <Smartphone className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums break-all">
            {formatGHS(incomingTodayAgg._sum.amount ?? 0)}
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
            <span className="tabular-nums">{incomingTodayAgg._count.id} deposits</span>
            <span className="text-accent-600 dark:text-accent-400 font-mono tabular-nums">{formatGHS(unclaimedAgg._sum.amount ?? 0)} unclaimed</span>
          </div>
        </div>

        {/* Active Accounts */}
        <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-3.5 sm:p-4 space-y-2 hover:border-brand-500/40 dark:hover:border-brand-400/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono uppercase tracking-wider text-[10px] font-semibold">Active Resellers</span>
            <span className="p-1.5 rounded-md bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]">
              <Users className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums">
            {userCount.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
            {activeUsers} active in past 7 days
          </div>
        </div>
      </div>

      {/* Row 2: Telecom Carrier Dispatch Hub */}
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-brand-500 dark:text-brand-400" />
            <h2 className="font-mono text-xs font-bold text-[#141413] dark:text-[#F2EFE9] uppercase tracking-wider">
              Telecom Carrier Gateways &amp; Dispatch Routing
            </h2>
          </div>
          <Link
            href="/admin/settings"
            className="text-xs font-semibold text-brand-500 dark:text-brand-400 hover:underline"
          >
            Configure Gateway Routes →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* MTN Ghana */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B8860B]" />
                <span className="font-bold text-[#141413] dark:text-[#F2EFE9] text-xs">MTN GHANA</span>
              </div>
              <span className="rounded-sm bg-[#B8860B] text-[#7A5900] dark:text-[#E5B842] px-2 py-0.5 text-[10px] font-mono font-bold">
                {providerMtnSetting?.value || "DIRECT_API"}
              </span>
            </div>
            <div className="text-xs text-[#5C5A54] dark:text-[#9A968C] space-y-1">
              <div className="flex justify-between">
                <span>Whitelist Active:</span>
                <span className="text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums font-bold">{acceptedMtnCount} Numbers</span>
              </div>
              <div className="flex justify-between">
                <span>Pending Verification:</span>
                <span className="text-accent-600 dark:text-accent-400 font-mono tabular-nums font-bold">{pendingMtnCount}</span>
              </div>
            </div>
            <Link
              href="/admin/mtn-verification"
              className="block text-center rounded-md bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] hover:border-brand-500/40 dark:hover:border-brand-400/40 py-1.5 text-[11px] font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors"
            >
              Verification Workbench →
            </Link>
          </div>

          {/* Telecel Ghana */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B3261E]" />
                <span className="font-bold text-[#141413] dark:text-[#F2EFE9] text-xs">TELECEL GHANA</span>
              </div>
              <span className="rounded-sm bg-[#B3261E] text-[#B3261E] dark:text-[#E05A4F] px-2 py-0.5 text-[10px] font-mono font-bold">
                {providerTelecelSetting?.value || "PROVIDER_API"}
              </span>
            </div>
            <div className="text-xs text-[#5C5A54] dark:text-[#9A968C] space-y-1">
              <div className="flex justify-between">
                <span>Dispatch Mode:</span>
                <span className="text-forest-500 dark:text-[#34966F] font-bold">Instant Automated</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-forest-500 dark:text-[#34966F] font-bold">Online</span>
              </div>
            </div>
            <Link
              href="/admin/order-api-logs"
              className="block text-center rounded-md bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] hover:border-brand-500/40 dark:hover:border-brand-400/40 py-1.5 text-[11px] font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors"
            >
              Provider API Logs →
            </Link>
          </div>

          {/* AirtelTigo */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-500 dark:bg-brand-400" />
                <span className="font-bold text-[#141413] dark:text-[#F2EFE9] text-xs">AIRTELTIGO (AT)</span>
              </div>
              <span className="rounded-sm bg-brand-500/15 text-brand-600 dark:text-brand-300 px-2 py-0.5 text-[10px] font-mono font-bold">
                {providerAtSetting?.value || "PROVIDER_API"}
              </span>
            </div>
            <div className="text-xs text-[#5C5A54] dark:text-[#9A968C] space-y-1">
              <div className="flex justify-between">
                <span>BigTime &amp; Regular:</span>
                <span className="text-forest-500 dark:text-[#34966F] font-bold">Active</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-forest-500 dark:text-[#34966F] font-bold">Online</span>
              </div>
            </div>
            <Link
              href="/admin/exports"
              className="block text-center rounded-md bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] hover:border-brand-500/40 dark:hover:border-brand-400/40 py-1.5 text-[11px] font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors"
            >
              Data Exports Desk →
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Live Order Feed */}
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-brand-500 dark:text-brand-400" />
            <h2 className="font-mono text-xs font-bold text-[#141413] dark:text-[#F2EFE9] uppercase tracking-wider">
              Live Order Stream (All Resellers)
            </h2>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-brand-500 dark:text-brand-400 hover:underline"
          >
            Manage All Orders →
          </Link>
        </div>

        <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] overflow-x-auto">
          {recent.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between gap-3 py-3 px-2 text-xs hover:bg-[#EDEAE2]/50 dark:hover:bg-[#22221E]/50 rounded-md transition-colors"
            >
              <div className="min-w-0 flex-1 flex items-center gap-3">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    o.network === "MTN"
                      ? "bg-[#B8860B]"
                      : o.network === "TELECEL"
                      ? "bg-[#B3261E]"
                      : "bg-brand-500"
                  }`}
                />
                <div className="min-w-0">
                  <div className="font-bold text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums">
                    {o.phoneNumber} · {o.gbAmount}GB {o.network}
                  </div>
                  <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] truncate">
                    <span className="font-mono">{orderCode(o.id)}</span> · {o.user.name} ({o.user.email}) · {formatDateTime(o.createdAt)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">{formatGHS(o.amount)}</span>
                <StatusBadge status={o.status} />
              </div>
            </div>
          ))}

          {recent.length === 0 && (
            <p className="py-8 text-center text-xs text-[#5C5A54] dark:text-[#9A968C]">No recent orders found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
