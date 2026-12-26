"use client";

import * as React from "react";
import {
  X,
  RefreshCw,
  ShoppingBag,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Store,
  Share2,
  Copy,
  Check,
  Search,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Phone,
  Mail,
  Calendar,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";
import Link from "next/link";

export interface UserTrackerModalProps {
  userId: string | null;
  onClose: () => void;
}

interface ActivityData {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    status: string;
    balance: number;
    affiliateBalance: number;
    affiliateCode: string | null;
    createdAt: string;
    lastLoginAt: string | null;
    pricingProfile: { id: string; name: string; type: string } | null;
    parentAgent: { id: string; name: string; email: string; phone: string | null; role: string } | null;
    subAgentsCount: number;
    ordersCount: number;
    storefront: { id: string; name: string; slug: string; status: string } | null;
    storefrontWallet: { balance: number; pendingBalance: number } | null;
    totalCommissionsEarned: number;
  };
  financialStats: {
    balance: number;
    totalIn: number;
    totalOut: number;
    netFlow: number;
    isReconciled: boolean;
    totalTopups: number;
    topupsCount: number;
    totalDebits: number;
    debitsCount: number;
    totalRefunds: number;
    refundsCount: number;
    totalAdjCredits: number;
    totalAdjDebits: number;
  };
  salesStats: {
    totalOrdersCount: number;
    successOrdersCount: number;
    failedOrdersCount: number;
    processingOrdersCount: number;
    successRate: number;
    totalSpend: number;
    totalGb: number;
    networks: Array<{ network: string; count: number; amount: number; gbAmount: number }>;
    channels: Array<{ source: string; count: number; amount: number }>;
  };
  transactions: Array<{
    id: string;
    type: string;
    amount: number;
    status: string;
    reference: string | null;
    note: string | null;
    createdAt: string;
    sendClaim?: {
      id: string;
      transactionReference: string;
      senderPhone: string;
      status: string;
    } | null;
  }>;
  orders: Array<{
    id: number;
    phoneNumber: string;
    network: string;
    gbAmount: number;
    amount: number;
    status: string;
    source: string;
    externalReference: string | null;
    createdAt: string;
    dataPackage?: { name: string } | null;
  }>;
}

export function UserTrackerModal({ userId, onClose }: UserTrackerModalProps) {
  const { toast } = useToast();
  const [data, setData] = React.useState<ActivityData | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"sales" | "wallet" | "storefront">("sales");
  const [copiedText, setCopiedText] = React.useState<string | null>(null);

  // Orders filters
  const [orderSearch, setOrderSearch] = React.useState("");
  const [orderNetwork, setOrderNetwork] = React.useState("ALL");
  const [orderStatus, setOrderStatus] = React.useState("ALL");

  // Wallet tx filters
  const [txType, setTxType] = React.useState("ALL");
  const [txStatus, setTxStatus] = React.useState("ALL");

  const loadData = React.useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/activity`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load user activity");
      }
      setData(json);
    } catch (err: any) {
      toast(err.message || "Failed to load user activity", "error");
    } finally {
      setLoading(false);
    }
  }, [userId, toast]);

  React.useEffect(() => {
    if (userId) {
      loadData();
    } else {
      setData(null);
    }
  }, [userId, loadData]);

  // Handle escape key
  React.useEffect(() => {
    if (!userId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [userId, onClose]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
    toast(`Copied ${label} to clipboard`, "success");
  };

  // Filtered orders
  const filteredOrders = React.useMemo(() => {
    if (!data?.orders) return [];
    return data.orders.filter((order) => {
      const matchSearch =
        !orderSearch ||
        order.phoneNumber.includes(orderSearch) ||
        String(order.id).includes(orderSearch) ||
        (order.externalReference && order.externalReference.toLowerCase().includes(orderSearch.toLowerCase()));
      const matchNetwork = orderNetwork === "ALL" || order.network.toUpperCase() === orderNetwork;
      const matchStatus = orderStatus === "ALL" || order.status.toUpperCase() === orderStatus;
      return matchSearch && matchNetwork && matchStatus;
    });
  }, [data?.orders, orderSearch, orderNetwork, orderStatus]);

  // Filtered transactions
  const filteredTransactions = React.useMemo(() => {
    if (!data?.transactions) return [];
    return data.transactions.filter((tx) => {
      const matchType = txType === "ALL" || tx.type.toUpperCase() === txType;
      const matchStatus = txStatus === "ALL" || tx.status.toUpperCase() === txStatus;
      return matchType && matchStatus;
    });
  }, [data?.transactions, txType, txStatus]);

  if (!userId) return null;

  const getNetworkStyle = (net: string) => {
    const u = net.toUpperCase();
    if (u === "MTN") return "bg-[#B8860B] text-[#8F6700] dark:text-[#E5B842] border-[#B8860B]/30";
    if (u === "AIRTELTIGO") return "bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/30";
    if (u === "TELECEL") return "bg-[#B3261E] text-[#B3261E] dark:text-[#E05A4F] border-[#B3261E]/30";
    return "bg-[#5C5A54] text-[#141413] dark:text-[#D4CFC5] border-[#DFDBD2]";
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#10100E] text-[#141413] dark:text-[#F2EFE9] shadow-xs overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* MODAL HEADER */}
        <div className="p-4 sm:p-5 border-b border-[#DFDBD2] dark:border-[#22221E] bg-[#F6F4EF] dark:bg-[#10100E] flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-500/10 text-[#C84B2A] dark:text-[#E2603C] border border-[#C84B2A]/30 dark:border-[#E2603C]/30">
              <ShoppingBag className="h-6 w-6" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-black text-[#141413] dark:text-white">
                  {data?.user.name || "User Activity Tracker"}
                </h2>
                {data?.user.role && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-brand-500/10 text-[#C84B2A] dark:text-[#E2603C] border border-[#C84B2A]/30 dark:border-[#E2603C]/30">
                    {data.user.role}
                  </span>
                )}
                {data?.user.status && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      data.user.status === "ACTIVE"
                        ? "bg-forest-500/15 text-forest-500 dark:text-[#34966F] border border-forest-500/30"
                        : "bg-[#B3261E] text-[#B3261E] dark:text-[#E05A4F] border border-[#B3261E]/30"
                    }`}
                  >
                    {data.user.status}
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#5C5A54] dark:text-[#9A968C] font-mono">
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" />
                  {data?.user.email}
                  <button
                    type="button"
                    onClick={() => handleCopy(data!.user.email, "Email")}
                    className="text-[#5C5A54] hover:text-[#141413] dark:hover:text-white transition ml-0.5"
                    title="Copy email"
                  >
                    {copiedText === "Email" ? (
                      <Check className="h-3 w-3 text-forest-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </span>

                {data?.user.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" />
                    {data.user.phone}
                  </span>
                )}

                {data?.user.createdAt && (
                  <span className="flex items-center gap-1 text-[11px] text-[#5C5A54]">
                    <Calendar className="h-3 w-3" />
                    Joined {new Date(data.user.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Upline or Downline Indicators */}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                {data?.user.parentAgent && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500/10 border border-brand-500/30 px-2 py-0.5 text-brand-700 dark:text-brand-300">
                    <span className="text-[#5C5A54] dark:text-[#9A968C] font-normal">Referred by Main Agent:</span>
                    <strong className="font-bold">{data.user.parentAgent.name}</strong>
                    <span className="text-brand-600 dark:text-brand-400 font-mono">({data.user.parentAgent.email})</span>
                  </div>
                )}

                {data?.user.affiliateCode && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-forest-500/10 border border-forest-500/30 px-2 py-0.5 text-forest-500 dark:text-[#34966F]">
                    <span className="text-[#5C5A54] dark:text-[#9A968C] font-normal">Affiliate Code:</span>
                    <strong className="font-mono font-bold text-[#141413] dark:text-white">{data.user.affiliateCode}</strong>
                    <span className="text-[#5C5A54] dark:text-[#9A968C]">({data.user.subAgentsCount} Sub-Agents)</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-lg text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-white hover:bg-[#EDEAE2] dark:hover:bg-[#22221E] border border-[#DFDBD2] dark:border-[#22221E] transition"
              title="Refresh activity"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-[#C84B2A] dark:text-[#E2603C]" : ""}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-white hover:bg-[#EDEAE2] dark:hover:bg-[#22221E] border border-[#DFDBD2] dark:border-[#22221E] transition"
              title="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* LOADING SPINNER */}
        {loading && !data && (
          <div className="flex-1 flex flex-col items-center justify-center p-16 space-y-3">
            <Spinner className="h-8 w-8 text-[#C84B2A] dark:text-[#E2603C]" />
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] font-mono">Loading user sales & wallet ledger…</p>
          </div>
        )}

        {data && (
          <>
            {/* KPI STAT CARDS BAR */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-[#F6F4EF] dark:bg-[#10100E] border-b border-[#DFDBD2] dark:border-[#22221E] shrink-0">
              <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] p-3 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-medium">
                  <span>Main Wallet</span>
                  <Wallet className="h-3.5 w-3.5 text-forest-500" />
                </div>
                <div className="text-lg font-black font-mono text-[#141413] dark:text-white">
                  GH₵ {data.financialStats.balance.toFixed(2)}
                </div>
                <div className="text-[10px] text-[#5C5A54] flex items-center gap-1 font-mono">
                  {data.financialStats.isReconciled ? (
                    <span className="text-forest-500 dark:text-[#34966F] inline-flex items-center gap-0.5">
                      <ShieldCheck className="h-3 w-3" /> Reconciled
                    </span>
                  ) : (
                    <span className="text-[#8F6700] dark:text-[#E5B842] inline-flex items-center gap-0.5">
                      <AlertTriangle className="h-3 w-3" /> Net: GH₵{data.financialStats.netFlow.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] p-3 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-medium">
                  <span>Sales Volume</span>
                  <ShoppingBag className="h-3.5 w-3.5 text-brand-500" />
                </div>
                <div className="text-lg font-black font-mono text-brand-600 dark:text-brand-400">
                  GH₵ {data.salesStats.totalSpend.toFixed(2)}
                </div>
                <div className="text-[10px] text-[#5C5A54] font-mono">
                  {data.salesStats.successOrdersCount} successful orders
                </div>
              </div>

              <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] p-3 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-medium">
                  <span>Data Delivered</span>
                  <Layers className="h-3.5 w-3.5 text-brand-500" />
                </div>
                <div className="text-lg font-black font-mono text-brand-600 dark:text-brand-300">
                  {data.salesStats.totalGb.toFixed(1)} GB
                </div>
                <div className="text-[10px] text-[#5C5A54] font-mono">
                  Total data volume
                </div>
              </div>

              <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] p-3 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-medium">
                  <span>Affiliate Wallet</span>
                  <Share2 className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                </div>
                <div className="text-lg font-bold font-mono text-[#C84B2A] dark:text-[#E2603C]">
                  GH₵ {data.user.affiliateBalance.toFixed(2)}
                </div>
                <div className="text-[10px] text-[#5C5A54] font-mono">
                  Earned: GH₵{data.user.totalCommissionsEarned.toFixed(2)}
                </div>
              </div>
            </div>

            {/* TAB SELECTION */}
            <div className="px-5 pt-3 border-b border-[#DFDBD2] dark:border-[#22221E] flex items-center gap-2 bg-[#EDEAE2] dark:bg-[#10100E] shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("sales")}
                className={`px-4 py-2 text-xs font-bold rounded-t-xl transition border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "sales"
                    ? "border-[#C84B2A] text-[#C84B2A] dark:border-[#E2603C] dark:text-[#E2603C] bg-white dark:bg-[#E2603C]/10"
                    : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-white"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Sales & Orders ({data.salesStats.totalOrdersCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("wallet")}
                className={`px-4 py-2 text-xs font-bold rounded-t-xl transition border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "wallet"
                    ? "border-[#C84B2A] text-[#C84B2A] dark:border-[#E2603C] dark:text-[#E2603C] bg-white dark:bg-[#E2603C]/10"
                    : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-white"
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Wallet Ledger ({data.transactions.length})</span>
              </button>

              {data.user.storefront && (
                <button
                  type="button"
                  onClick={() => setActiveTab("storefront")}
                  className={`px-4 py-2 text-xs font-bold rounded-t-xl transition border-b-2 flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "storefront"
                      ? "border-[#C84B2A] text-[#C84B2A] dark:border-[#E2603C] dark:text-[#E2603C] bg-white dark:bg-[#E2603C]/10"
                      : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-white"
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>Storefront Hub</span>
                </button>
              )}
            </div>

            {/* TAB BODY (SCROLLABLE) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* ───────────────────────────────────────────────────────────── */}
              {/* TAB 1: SALES & ORDERS */}
              {/* ───────────────────────────────────────────────────────────── */}
              {activeTab === "sales" && (
                <div className="space-y-4">
                  {/* Network Volume Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {["MTN", "AIRTELTIGO", "TELECEL"].map((net) => {
                      const found = data.salesStats.networks.find((n) => n.network.toUpperCase() === net);
                      const count = found?.count ?? 0;
                      const amount = found?.amount ?? 0;
                      const gb = found?.gbAmount ?? 0;

                      return (
                        <div
                          key={net}
                          className={`rounded-lg border p-3 flex items-center justify-between ${getNetworkStyle(
                            net
                          )}`}
                        >
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider block opacity-75">
                              {net}
                            </span>
                            <span className="text-base font-black font-mono">
                              GH₵ {amount.toFixed(2)}
                            </span>
                          </div>
                          <div className="text-right text-xs font-mono">
                            <span className="font-bold block">{count} orders</span>
                            <span className="text-[10px] opacity-75">{gb.toFixed(1)} GB</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Channel Breakdown Pill Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[#5C5A54] dark:text-[#9A968C] font-bold text-[11px]">Sales Channels:</span>
                    {data.salesStats.channels.map((c) => (
                      <span
                        key={c.source}
                        className="rounded-lg bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#22221E] px-2.5 py-1 font-mono text-[11px] text-[#141413] dark:text-[#D4CFC5]"
                      >
                        <strong className="text-[#141413] dark:text-white">{c.source}</strong>: {c.count} orders (GH₵{c.amount.toFixed(2)})
                      </span>
                    ))}
                  </div>

                  {/* Orders Filter Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" />
                      <input
                        type="text"
                        placeholder="Search phone or reference…"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        className="w-full bg-white dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#22221E] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#141413] dark:text-white placeholder:text-[#5C5A54]/70 dark:placeholder:text-[#9A968C]/60 outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C]"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={orderNetwork}
                        onChange={(e) => setOrderNetwork(e.target.value)}
                        className="bg-white dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#22221E] rounded-lg px-2.5 py-1.5 text-xs text-[#141413] dark:text-[#D4CFC5] outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C]"
                      >
                        <option value="ALL">All Networks</option>
                        <option value="MTN">MTN</option>
                        <option value="AIRTELTIGO">AirtelTigo</option>
                        <option value="TELECEL">Telecel</option>
                      </select>

                      <select
                        value={orderStatus}
                        onChange={(e) => setOrderStatus(e.target.value)}
                        className="bg-white dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#22221E] rounded-lg px-2.5 py-1.5 text-xs text-[#141413] dark:text-[#D4CFC5] outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C]"
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="SUCCESS">Success</option>
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="FAILED">Failed</option>
                      </select>
                    </div>
                  </div>

                  {/* Orders Table */}
                  <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] overflow-hidden shadow-xs">
                    {filteredOrders.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#5C5A54] space-y-1">
                        <ShoppingBag className="h-8 w-8 mx-auto opacity-30 text-[#5C5A54]" />
                        <p>No orders matching filter criteria.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-[#DFDBD2] dark:border-[#22221E] bg-[#F6F4EF] dark:bg-[#10100E] text-[#5C5A54] dark:text-[#9A968C] uppercase text-[10px] font-black">
                              <th className="p-3">Order ID</th>
                              <th className="p-3">Network</th>
                              <th className="p-3">Package / Recipient</th>
                              <th className="p-3">Channel</th>
                              <th className="p-3">Amount</th>
                              <th className="p-3">Status</th>
                              <th className="p-3 text-right">Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#22221E]/60 font-mono">
                            {filteredOrders.map((ord) => (
                              <tr key={ord.id} className="hover:bg-[#F6F4EF] dark:hover:bg-[#10100E]/60 transition">
                                <td className="p-3 text-[#5C5A54] dark:text-[#9A968C]">#{ord.id}</td>
                                <td className="p-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getNetworkStyle(
                                      ord.network
                                    )}`}
                                  >
                                    {ord.network}
                                  </span>
                                </td>
                                <td className="p-3">
                                  <div className="font-bold text-[#141413] dark:text-white">
                                    {ord.gbAmount} GB
                                  </div>
                                  <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">{ord.phoneNumber}</div>
                                </td>
                                <td className="p-3 text-[#5C5A54] dark:text-[#9A968C] text-[11px]">
                                  {ord.source}
                                </td>
                                <td className="p-3 font-bold text-[#141413] dark:text-white">
                                  GH₵ {ord.amount.toFixed(2)}
                                </td>
                                <td className="p-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      ord.status === "SUCCESS"
                                        ? "bg-forest-500/15 text-forest-500 dark:text-[#34966F] border border-forest-500/30"
                                        : ord.status === "FAILED"
                                        ? "bg-[#B3261E] text-[#B3261E] dark:text-[#E05A4F] border border-[#B3261E]/30"
                                        : "bg-[#B8860B] text-[#8F6700] dark:text-[#E5B842] border border-[#B8860B]/30"
                                    }`}
                                  >
                                    {ord.status}
                                  </span>
                                </td>
                                <td className="p-3 text-right text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                                  {new Date(ord.createdAt).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ───────────────────────────────────────────────────────────── */}
              {/* TAB 2: WALLET TRANSACTIONS */}
              {/* ───────────────────────────────────────────────────────────── */}
              {activeTab === "wallet" && (
                <div className="space-y-4">
                  {/* Flow Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-lg border border-forest-500/20 bg-forest-500/5 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-forest-500 dark:text-[#34966F] font-bold">
                        <ArrowDownLeft className="h-4 w-4" />
                        <span>Total Inflow (Topups)</span>
                      </div>
                      <div className="mt-1 text-base font-black font-mono text-forest-500 dark:text-[#34966F]">
                        GH₵ {data.financialStats.totalIn.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-[#5C5A54]">
                        {data.financialStats.topupsCount} credit transactions
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#B3261E]/30 bg-[#B3261E] p-3">
                      <div className="flex items-center gap-1.5 text-xs text-[#B3261E] dark:text-[#E05A4F] font-bold">
                        <ArrowUpRight className="h-4 w-4" />
                        <span>Total Outflow (Debits)</span>
                      </div>
                      <div className="mt-1 text-base font-black font-mono text-[#B3261E] dark:text-[#E05A4F]">
                        GH₵ {data.financialStats.totalOut.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-[#5C5A54]">
                        {data.financialStats.debitsCount} order deductions
                      </div>
                    </div>

                    <div className="rounded-lg border border-brand-500/20 bg-brand-500/5 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-brand-600 dark:text-brand-400 font-bold">
                        <RotateCcw className="h-4 w-4" />
                        <span>Total Refunds</span>
                      </div>
                      <div className="mt-1 text-base font-black font-mono text-brand-600 dark:text-brand-300">
                        GH₵ {data.financialStats.totalRefunds.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-[#5C5A54]">
                        {data.financialStats.refundsCount} order refunds
                      </div>
                    </div>
                  </div>

                  {/* Tx Filter Bar */}
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <div className="text-xs font-bold text-[#141413] dark:text-[#9A968C]">
                      Wallet Ledger Transactions ({filteredTransactions.length})
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={txType}
                        onChange={(e) => setTxType(e.target.value)}
                        className="bg-white dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#22221E] rounded-lg px-2.5 py-1.5 text-xs text-[#141413] dark:text-[#D4CFC5] outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C]"
                      >
                        <option value="ALL">All Types</option>
                        <option value="TOPUP">TOPUP</option>
                        <option value="DEBIT">DEBIT</option>
                        <option value="REFUND">REFUND</option>
                        <option value="ADJUSTMENT">ADJUSTMENT</option>
                      </select>

                      <select
                        value={txStatus}
                        onChange={(e) => setTxStatus(e.target.value)}
                        className="bg-white dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#22221E] rounded-lg px-2.5 py-1.5 text-xs text-[#141413] dark:text-[#D4CFC5] outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C]"
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="APPROVED">Approved</option>
                        <option value="PENDING">Pending</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </div>
                  </div>

                  {/* Transactions Table */}
                  <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] overflow-hidden shadow-xs">
                    {filteredTransactions.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#5C5A54] space-y-1">
                        <Wallet className="h-8 w-8 mx-auto opacity-30 text-[#5C5A54]" />
                        <p>No wallet transactions found.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-[#DFDBD2] dark:border-[#22221E] bg-[#F6F4EF] dark:bg-[#10100E] text-[#5C5A54] dark:text-[#9A968C] uppercase text-[10px] font-black">
                              <th className="p-3">Type</th>
                              <th className="p-3">Amount</th>
                              <th className="p-3">Reference / Note</th>
                              <th className="p-3">Status</th>
                              <th className="p-3 text-right">Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#22221E]/60 font-mono">
                            {filteredTransactions.map((tx) => {
                              const isPositive =
                                tx.type === "TOPUP" ||
                                tx.type === "REFUND" ||
                                (tx.type === "ADJUSTMENT" && tx.amount > 0);

                              return (
                                <tr key={tx.id} className="hover:bg-[#F6F4EF] dark:hover:bg-[#10100E]/60 transition">
                                  <td className="p-3">
                                    <div className="flex items-center gap-1.5">
                                      {isPositive ? (
                                        <ArrowDownLeft className="h-3.5 w-3.5 text-forest-500" />
                                      ) : (
                                        <ArrowUpRight className="h-3.5 w-3.5 text-[#B3261E]" />
                                      )}
                                      <span className="font-bold text-[#141413] dark:text-white text-[11px]">{tx.type}</span>
                                    </div>
                                  </td>

                                  <td className="p-3">
                                    <span
                                      className={`font-black text-sm ${
                                        isPositive ? "text-forest-500 dark:text-[#34966F]" : "text-[#B3261E]"
                                      }`}
                                    >
                                      {isPositive ? "+" : "-"}GH₵ {Math.abs(tx.amount).toFixed(2)}
                                    </span>
                                  </td>

                                  <td className="p-3 text-[11px]">
                                    {tx.sendClaim ? (
                                      <div>
                                        <span className="text-brand-600 dark:text-brand-300 font-bold">
                                          MoMo Claim: {tx.sendClaim.transactionReference}
                                        </span>
                                        <span className="text-[#5C5A54] block">
                                          Sender: {tx.sendClaim.senderPhone}
                                        </span>
                                      </div>
                                    ) : (
                                      <div>
                                        <span className="text-[#141413] dark:text-[#D4CFC5] font-medium">{tx.reference || "N/A"}</span>
                                        {tx.note && (
                                          <span className="text-[#5C5A54] block text-[10px]">{tx.note}</span>
                                        )}
                                      </div>
                                    )}
                                  </td>

                                  <td className="p-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        tx.status === "APPROVED"
                                          ? "bg-forest-500/15 text-forest-500 dark:text-[#34966F] border border-forest-500/30"
                                          : tx.status === "PENDING"
                                          ? "bg-[#B8860B] text-[#8F6700] dark:text-[#E5B842] border border-[#B8860B]/30"
                                          : "bg-[#B3261E] text-[#B3261E] dark:text-[#E05A4F] border border-[#B3261E]/30"
                                      }`}
                                    >
                                      {tx.status}
                                    </span>
                                  </td>

                                  <td className="p-3 text-right text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                                    {new Date(tx.createdAt).toLocaleString()}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ───────────────────────────────────────────────────────────── */}
              {/* TAB 3: STOREFRONT HUB */}
              {/* ───────────────────────────────────────────────────────────── */}
              {activeTab === "storefront" && data.user.storefront && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-[#F6F4EF] dark:bg-[#10100E] p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-[#141413] dark:text-white">{data.user.storefront.name}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-forest-500/15 text-forest-500 dark:text-[#34966F] border border-forest-500/30">
                          {data.user.storefront.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-1 font-mono">
                        Slug: <strong className="text-brand-600 dark:text-brand-400">/store/{data.user.storefront.slug}</strong>
                      </p>
                    </div>

                    <a
                      href={`/store/${data.user.storefront.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#EDEAE2] dark:bg-[#22221E] hover:bg-[#C84B2A] hover:text-white dark:hover:bg-[#E2603C] text-[#141413] dark:text-[#F2EFE9] font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Visit Storefront</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] p-3.5">
                      <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] block">Storefront Available Balance</span>
                      <span className="text-lg font-black font-mono text-forest-500 dark:text-[#34966F] mt-1 block">
                        GH₵ {data.user.storefrontWallet?.balance.toFixed(2) || "0.00"}
                      </span>
                    </div>

                    <div className="rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-[#10100E] p-3.5">
                      <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] block">Pending Clearance</span>
                      <span className="text-lg font-black font-mono text-[#8F6700] dark:text-[#E5B842] mt-1 block">
                        GH₵ {data.user.storefrontWallet?.pendingBalance.toFixed(2) || "0.00"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="p-3 sm:p-4 border-t border-[#DFDBD2] dark:border-[#22221E] bg-[#F6F4EF] dark:bg-[#10100E] flex items-center justify-between shrink-0">
              <div className="text-[11px] text-[#5C5A54] font-mono">
                Tracking User ID: <span className="text-[#141413] dark:text-[#9A968C] font-bold">{data.user.id}</span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/wallets?userId=${data.user.id}`}
                  className="px-3 py-1.5 rounded-lg border border-[#DFDBD2] dark:border-[#22221E] bg-white dark:bg-transparent hover:bg-[#EDEAE2] dark:hover:bg-[#22221E] text-[#141413] dark:text-[#D4CFC5] font-bold text-xs transition inline-flex items-center gap-1"
                >
                  <Wallet className="h-3.5 w-3.5 text-forest-500" />
                  <span>Wallet Hub</span>
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#A93A1E] text-white font-bold text-xs transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
