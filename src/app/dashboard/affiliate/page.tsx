"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Share2,
  Copy,
  Check,
  Users,
  DollarSign,
  TrendingUp,
  Package,
  ArrowRight,
  Info,
  Edit2,
  Save,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Wallet,
  ArrowDownToLine,
  ArrowRightLeft,
  Smartphone,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";

interface SubAgent {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  joinedAt: string;
  orderCount: number;
}

interface Commission {
  id: string;
  amount: number;
  subAgentCost: number;
  agentCost: number;
  tierLevel: number;
  status: string;
  createdAt: string;
  sourceUserName: string;
  orderId: number;
  network?: string;
  gbAmount?: number;
}

interface Withdrawal {
  id: string;
  amount: number;
  fee: number;
  netAmount: number;
  payoutMethod: "MOMO" | "MAIN_WALLET";
  network: string | null;
  momoNumber: string | null;
  accountName: string | null;
  status: string;
  reference: string | null;
  note: string | null;
  adminNote: string | null;
  createdAt: string;
}

interface OverviewData {
  affiliateCode: string;
  affiliateBalance: number;
  mainBalance: number;
  directSubAgentsCount: number;
  totalCommissionsEarned: number;
  totalCommissionsCount: number;
  totalWithdrawn: number;
  hasPendingWithdrawal: boolean;
  pendingWithdrawalAmount: number;
  subAgents: SubAgent[];
  recentCommissions: Commission[];
  withdrawals: Withdrawal[];
}

interface PricingPackage {
  packageId: string;
  network: string;
  name: string;
  gbAmount: number;
  retailPriceGHS?: number | null;
  agentCost: number;
  subAgentWholesalePrice: number;
  profitMargin: number;
  isCustomized: boolean;
}

type TabType = "pricing" | "earnings" | "subagents" | "commissions" | "guide";

export default function AffiliateDashboardPage() {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>("earnings");
  const [loading, setLoading] = useState(true);
  const [savingPrices, setSavingPrices] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Overview data
  const [overview, setOverview] = useState<OverviewData | null>(null);

  // Pricing sheet
  const [pricingSheet, setPricingSheet] = useState<PricingPackage[]>([]);
  const [editedPrices, setEditedPrices] = useState<Record<string, number>>({});
  const [selectedNetwork, setSelectedNetwork] = useState<string>("ALL");

  // Code editor state
  const [isEditingCode, setIsEditingCode] = useState(false);
  const [customCodeInput, setCustomCodeInput] = useState("");
  const [savingCode, setSavingCode] = useState(false);

  // Withdrawal form state
  const [withdrawalMethod, setWithdrawalMethod] = useState<"MAIN_WALLET" | "MOMO">("MAIN_WALLET");
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [momoNetwork, setMomoNetwork] = useState<string>("MTN");
  const [momoNumber, setMomoNumber] = useState<string>("");
  const [accountName, setAccountName] = useState<string>("");
  const [submittingWithdrawal, setSubmittingWithdrawal] = useState(false);

  // Load overview & pricing
  const loadData = async () => {
    try {
      const [overviewRes, pricingRes] = await Promise.all([
        fetch("/api/affiliate"),
        fetch("/api/affiliate/pricing"),
      ]);

      if (overviewRes.ok) {
        const overviewJson = await overviewRes.json();
        setOverview(overviewJson);
        setCustomCodeInput(overviewJson.affiliateCode || "");
      }

      if (pricingRes.ok) {
        const pricingJson = await pricingRes.json();
        setPricingSheet(pricingJson.sheet || []);
        const initialMap: Record<string, number> = {};
        (pricingJson.sheet || []).forEach((p: PricingPackage) => {
          initialMap[p.packageId] = p.subAgentWholesalePrice;
        });
        setEditedPrices(initialMap);
      }
    } catch (err) {
      console.error("Failed to load affiliate details:", err);
      toast("Failed to load affiliate data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const affiliateUrl = overview?.affiliateCode
    ? `${origin}/register?ref=${overview.affiliateCode}`
    : "";

  const handleCopyLink = () => {
    if (!affiliateUrl) return;
    navigator.clipboard.writeText(affiliateUrl);
    setCopiedLink(true);
    toast("Affiliate registration link copied to clipboard!", "success");
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCode = () => {
    if (!overview?.affiliateCode) return;
    navigator.clipboard.writeText(overview.affiliateCode);
    setCopiedCode(true);
    toast("Affiliate code copied!", "success");
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleSaveCode = async () => {
    const trimmed = customCodeInput.trim().toUpperCase();
    if (!trimmed || trimmed.length < 3) {
      toast("Code must be at least 3 characters.", "error");
      return;
    }

    try {
      setSavingCode(true);
      const res = await fetch("/api/affiliate", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ affiliateCode: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to update affiliate code.", "error");
        return;
      }

      setOverview((prev) => (prev ? { ...prev, affiliateCode: data.affiliateCode } : null));
      setIsEditingCode(false);
      toast("Affiliate code updated successfully!", "success");
    } catch {
      toast("Network error while updating code.", "error");
    } finally {
      setSavingCode(false);
    }
  };

  const handlePriceChange = (packageId: string, val: string) => {
    const num = parseFloat(val);
    setEditedPrices((prev) => ({
      ...prev,
      [packageId]: isNaN(num) ? 0 : num,
    }));
  };

  const handleBulkMarkup = (markupGHS: number) => {
    setEditedPrices((prev) => {
      const next = { ...prev };
      pricingSheet.forEach((pkg) => {
        if (selectedNetwork === "ALL" || pkg.network.toUpperCase() === selectedNetwork.toUpperCase()) {
          const newPrice = Math.round((pkg.agentCost + markupGHS) * 100) / 100;
          next[pkg.packageId] = newPrice;
        }
      });
      return next;
    });
    toast(`Applied +GHS ${markupGHS.toFixed(2)} markup to ${selectedNetwork} packages`, "info");
  };

  const handleResetToCost = () => {
    setEditedPrices((prev) => {
      const next = { ...prev };
      pricingSheet.forEach((pkg) => {
        if (selectedNetwork === "ALL" || pkg.network.toUpperCase() === selectedNetwork.toUpperCase()) {
          next[pkg.packageId] = pkg.agentCost;
        }
      });
      return next;
    });
    toast(`Reset prices to your wholesale cost for ${selectedNetwork} packages`, "info");
  };

  const handleSavePricing = async () => {
    try {
      setSavingPrices(true);
      const payload = Object.entries(editedPrices).map(([packageId, priceGHS]) => ({
        packageId,
        priceGHS,
      }));

      const res = await fetch("/api/affiliate/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prices: payload }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save prices.", "error");
        return;
      }

      const refreshRes = await fetch("/api/affiliate/pricing");
      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        setPricingSheet(refreshData.sheet || []);
      }

      toast("Sub-agent wholesale pricing updated successfully!", "success");
    } catch {
      toast("Network error while saving pricing sheet.", "error");
    } finally {
      setSavingPrices(false);
    }
  };

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast("Please enter a valid withdrawal amount.", "error");
      return;
    }

    if (amountNum < 5) {
      toast("Minimum withdrawal amount is GHS 5.00.", "error");
      return;
    }

    if (amountNum > (overview?.affiliateBalance ?? 0)) {
      toast("Amount exceeds your available affiliate earnings balance.", "error");
      return;
    }

    if (withdrawalMethod === "MOMO") {
      const cleanMomo = momoNumber.replace(/\D/g, "");
      if (cleanMomo.length !== 10 || !cleanMomo.startsWith("0") || !accountName.trim()) {
        toast("Please provide a valid 10-digit Mobile Money phone number (e.g. 0241234567) and account name.", "error");
        return;
      }
    }

    try {
      setSubmittingWithdrawal(true);
      const res = await fetch("/api/affiliate/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountNum,
          payoutMethod: withdrawalMethod,
          network: momoNetwork,
          momoNumber: momoNumber.trim(),
          accountName: accountName.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to process withdrawal.", "error");
        return;
      }

      toast(
        withdrawalMethod === "MAIN_WALLET"
          ? "GHS " + amountNum.toFixed(2) + " successfully transferred to your main wallet balance!"
          : "Withdrawal request submitted for payout review.",
        "success"
      );

      setWithdrawAmount("");
      setMomoNumber("");
      setAccountName("");
      await loadData();
    } catch {
      toast("Network error while submitting withdrawal.", "error");
    } finally {
      setSubmittingWithdrawal(false);
    }
  };

  const filteredPackages = useMemo(() => {
    if (selectedNetwork === "ALL") return pricingSheet;
    return pricingSheet.filter(
      (p) => p.network.toUpperCase() === selectedNetwork.toUpperCase()
    );
  }, [pricingSheet, selectedNetwork]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
      </div>
    );
  }

  const affiliateBal = overview?.affiliateBalance ?? 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-semibold text-[#1F5C45] dark:text-[#4FA886]">
            Partner Network
          </span>
          <span>/</span>
          <span>Cascading Wholesale</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2.5">
          <Share2 strokeWidth={1.75} className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
          Affiliate &amp; Sub-Agent Network
        </h1>
        <p className="text-sm text-[#5C5A54] dark:text-[#9A968C] max-w-2xl">
          Recruit partner agents with your referral link, set wholesale prices for your downline, and manage commissions in your dedicated affiliate wallet.
        </p>
      </div>

      {/* Referral Hub Card */}
      <div className="rounded-lg border border-[#2E2D28] border-t-2 border-t-[#C84B2A] bg-[#141413] p-6 sm:p-7 text-[#F2EFE9]">
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-dashed border-[#2E2D28]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E2603C]/40 bg-[#E2603C]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E2603C]">
                Referral Program Link
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F2EFE9] mt-2">
                Invite Sub-Agents to Sign Up Under You
              </h2>
              <p className="text-xs sm:text-sm text-[#9A968C] mt-1">
                Any agent who registers using this link is locked as your sub-agent.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-md border border-[#2E2D28] bg-[#22221E] px-3.5 py-2 shrink-0">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A968C]">Code:</span>
              {isEditingCode ? (
                <div className="flex items-center gap-1.5">
                  <Input
                    value={customCodeInput}
                    onChange={(e) => setCustomCodeInput(e.target.value.toUpperCase())}
                    className="h-8 w-28 uppercase text-xs font-mono font-bold bg-[#10100E] text-[#E2603C] border-[#E2603C]/40 rounded-sm"
                    placeholder="CODE"
                  />
                  <Button
                    size="sm"
                    className="h-8 px-2.5 rounded-sm bg-[#E2603C] hover:bg-[#C84B2A] text-[#10100E] text-xs font-semibold"
                    onClick={handleSaveCode}
                    disabled={savingCode}
                  >
                    {savingCode ? <Spinner className="h-3.5 w-3.5" /> : <Save strokeWidth={1.75} className="h-3.5 w-3.5" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 px-2 text-[#9A968C] hover:text-[#F2EFE9] text-xs"
                    onClick={() => {
                      setIsEditingCode(false);
                      setCustomCodeInput(overview?.affiliateCode || "");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#E2603C] text-sm tracking-wider">
                    {overview?.affiliateCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingCode(true)}
                    className="p-1 hover:bg-[#2E2D28] rounded-sm text-[#9A968C] hover:text-[#F2EFE9] transition cursor-pointer"
                    title="Edit custom code"
                  >
                    <Edit2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="p-1 hover:bg-[#2E2D28] rounded-sm text-[#9A968C] hover:text-[#F2EFE9] transition cursor-pointer"
                    title="Copy code"
                  >
                    {copiedCode ? (
                      <Check strokeWidth={1.75} className="h-3.5 w-3.5 text-[#6CC7A2]" />
                    ) : (
                      <Copy strokeWidth={1.75} className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              readOnly
              value={affiliateUrl}
              className="flex-1 h-11 bg-[#10100E] border-[#2E2D28] text-[#F2EFE9] font-mono text-xs sm:text-sm px-4 rounded-md"
            />
            <Button
              type="button"
              onClick={handleCopyLink}
              className="h-11 px-6 rounded-md bg-[#E2603C] hover:bg-[#C84B2A] text-[#10100E] font-mono text-xs font-semibold uppercase tracking-wider gap-2 shrink-0 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check strokeWidth={1.75} className="h-4 w-4" /> Copied Link
                </>
              ) : (
                <>
                  <Copy strokeWidth={1.75} className="h-4 w-4" /> Copy Referral Link
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#1F5C45] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
              Affiliate Wallet
            </CardTitle>
            <Wallet strokeWidth={1.75} className="h-4 w-4 text-[#1F5C45] dark:text-[#4FA886]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
              GHS {affiliateBal.toFixed(2)}
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Isolated earnings</span>
              <button
                type="button"
                onClick={() => setActiveTab("earnings")}
                className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] hover:underline flex items-center gap-1 cursor-pointer"
              >
                Withdraw <ArrowRight strokeWidth={1.75} className="h-3 w-3" />
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Direct Sub-Agents
            </CardTitle>
            <Users strokeWidth={1.75} className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              {overview?.directSubAgentsCount ?? 0}
            </div>
            <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-1">Recruited via your link</p>
          </CardContent>
        </Card>

        <Card className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Lifetime Earnings
            </CardTitle>
            <DollarSign strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
              GHS {(overview?.totalCommissionsEarned ?? 0).toFixed(2)}
            </div>
            <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-1">Across all order sales</p>
          </CardContent>
        </Card>

        <Card className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Total Withdrawn
            </CardTitle>
            <ArrowDownToLine strokeWidth={1.75} className="h-4 w-4 text-[#966D07] dark:text-[#E0A921]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              GHS {(overview?.totalWithdrawn ?? 0).toFixed(2)}
            </div>
            <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-1">Paid out to MoMo / Wallet</p>
          </CardContent>
        </Card>
      </div>

      {/* Hairline Underline Tabs Bar */}
      <div className="flex border-b border-[#DFDBD2] dark:border-[#2E2D28] gap-6 overflow-x-auto">
        {[
          { id: "earnings", label: "Earnings & Withdrawals", icon: Wallet },
          { id: "pricing", label: "Sub-Agent Price Sheet", icon: Package },
          { id: "subagents", label: `Downline Agents (${overview?.directSubAgentsCount ?? 0})`, icon: Users },
          { id: "commissions", label: "Commissions Log", icon: TrendingUp },
          { id: "guide", label: "How It Works", icon: Info },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as TabType)}
              className={`pb-3 pt-1 font-mono text-xs font-semibold uppercase tracking-[0.06em] border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                active
                  ? "border-[#C84B2A] text-[#141413] dark:border-[#E2603C] dark:text-[#F2EFE9]"
                  : "border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              }`}
            >
              <Icon strokeWidth={1.75} className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab: Earnings & Withdrawals */}
      {activeTab === "earnings" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Left: Wallet Info & Balances */}
            <div className="lg:col-span-1">
              <Card className="rounded-lg border border-[#DFDBD2] bg-white p-6 dark:border-[#2E2D28] dark:bg-[#181815] space-y-5">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Separate Affiliate Wallet
                  </span>
                  <div className="font-mono text-3xl font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886] mt-1">
                    GHS {affiliateBal.toFixed(2)}
                  </div>
                  <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-1.5 leading-relaxed">
                    Commissions earned from sub-agents are held in this separate wallet and are never spent on orders unless transferred.
                  </p>
                </div>

                <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 space-y-2.5 text-xs dark:border-[#2E2D28] dark:bg-[#22221E]">
                  <div className="flex justify-between items-center text-[#5C5A54] dark:text-[#9A968C]">
                    <span>Main Operating Balance</span>
                    <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      GHS {(overview?.mainBalance ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[#5C5A54] dark:text-[#9A968C]">
                    <span>Total Withdrawn</span>
                    <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      GHS {(overview?.totalWithdrawn ?? 0).toFixed(2)}
                    </span>
                  </div>
                  {overview?.hasPendingWithdrawal && (
                    <div className="flex justify-between items-center text-[#966D07] dark:text-[#E0A921] font-medium pt-1 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
                      <span>Pending MoMo Review</span>
                      <span className="font-mono font-bold tabular-nums">
                        GHS {(overview?.pendingWithdrawalAmount ?? 0).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="rounded-md border border-[#DFDBD2] border-l-2 border-l-[#C84B2A] bg-[#F6F4EF] p-4 text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:border-l-[#E2603C] dark:bg-[#22221E] dark:text-[#9A968C] space-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#141413] dark:text-[#F2EFE9]">
                    <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" />
                    Two Payout Channels
                  </span>
                  <p className="text-[11px] leading-relaxed">
                    1. <strong>Main Wallet</strong>: Instant credit with zero delay.
                    <br />
                    2. <strong>Mobile Money</strong>: Direct payout to MTN, Telecel, or AirtelTigo.
                  </p>
                </div>
              </Card>
            </div>

            {/* Right: Withdrawal Form */}
            <div className="lg:col-span-2">
              <Card className="rounded-lg border border-[#DFDBD2] bg-white p-6 dark:border-[#2E2D28] dark:bg-[#181815] space-y-5">
                <div className="border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-3.5">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                    <ArrowDownToLine strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
                    Withdraw Affiliate Earnings
                  </h3>
                  <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                    Select where you would like your earnings sent.
                  </p>
                </div>

                {/* Method Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWithdrawalMethod("MAIN_WALLET")}
                    className={`rounded-md border p-4 text-left transition cursor-pointer ${
                      withdrawalMethod === "MAIN_WALLET"
                        ? "border-[#C84B2A] bg-[#C84B2A]/5 dark:border-[#E2603C] dark:bg-[#E2603C]/10"
                        : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#141413]/30 dark:border-[#2E2D28] dark:bg-[#22221E]"
                    }`}
                  >
                    <ArrowRightLeft strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C] mb-2" />
                    <div className="font-semibold text-sm text-[#141413] dark:text-[#F2EFE9]">
                      Transfer to Main Wallet
                    </div>
                    <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                      Instant top-up to buy data bundles
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWithdrawalMethod("MOMO")}
                    className={`rounded-md border p-4 text-left transition cursor-pointer ${
                      withdrawalMethod === "MOMO"
                        ? "border-[#C84B2A] bg-[#C84B2A]/5 dark:border-[#E2603C] dark:bg-[#E2603C]/10"
                        : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#141413]/30 dark:border-[#2E2D28] dark:bg-[#22221E]"
                    }`}
                  >
                    <Smartphone strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C] mb-2" />
                    <div className="font-semibold text-sm text-[#141413] dark:text-[#F2EFE9]">
                      Mobile Money (MoMo)
                    </div>
                    <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                      Payout to MTN / Telecel / AirtelTigo
                    </div>
                  </button>
                </div>

                <form onSubmit={handleWithdrawalSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                        Amount to Withdraw (GHS)
                      </label>
                      <span className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                        Available:{" "}
                        <strong className="tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                          GHS {affiliateBal.toFixed(2)}
                        </strong>
                      </span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#5C5A54] dark:text-[#9A968C]">
                        GHS
                      </span>
                      <Input
                        type="number"
                        step="0.01"
                        min="5"
                        max={affiliateBal}
                        placeholder="0.00"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="pl-12 h-11 text-base font-mono font-bold tabular-nums rounded-md border-[#DFDBD2] bg-[#F6F4EF] focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[10, 20, 50, 100].map((quick) => (
                        <button
                          key={quick}
                          type="button"
                          disabled={quick > affiliateBal}
                          onClick={() => setWithdrawAmount(quick.toString())}
                          className="px-2.5 py-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] font-mono text-[11px] font-semibold tabular-nums text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-40 transition cursor-pointer"
                        >
                          GHS {quick}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={affiliateBal <= 0}
                        onClick={() => setWithdrawAmount(affiliateBal.toFixed(2))}
                        className="px-2.5 py-1 rounded-md border border-[#1F5C45]/40 bg-[#1F5C45]/10 font-mono text-[11px] font-semibold text-[#1F5C45] dark:text-[#4FA886] hover:bg-[#1F5C45]/20 disabled:opacity-40 transition cursor-pointer"
                      >
                        All (Max)
                      </button>
                    </div>
                  </div>

                  {withdrawalMethod === "MOMO" && (
                    <div className="space-y-4 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#22221E]">
                      <div className="space-y-1.5">
                        <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                          Mobile Money Carrier
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "MTN", label: "MTN MoMo" },
                            { id: "TELECEL", label: "Telecel Cash" },
                            { id: "AIRTELTIGO", label: "ATMoney" },
                          ].map((net) => (
                            <button
                              key={net.id}
                              type="button"
                              onClick={() => setMomoNetwork(net.id)}
                              className={`py-2 px-3 font-mono text-[11px] font-semibold rounded-md border text-center transition cursor-pointer ${
                                momoNetwork === net.id
                                  ? "border-[#C84B2A] bg-[#C84B2A] text-white dark:border-[#E2603C] dark:bg-[#E2603C] dark:text-[#10100E]"
                                  : "border-[#DFDBD2] bg-white text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C]"
                              }`}
                            >
                              {net.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                            MoMo Phone Number
                          </label>
                          <Input
                            type="tel"
                            inputMode="tel"
                            placeholder="0241234567"
                            maxLength={10}
                            value={momoNumber}
                            onChange={(e) => setMomoNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            className="h-10 rounded-md font-mono tabular-nums text-sm bg-white dark:bg-[#10100E]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                            Account Registered Name
                          </label>
                          <Input
                            placeholder="e.g. Kwame Mensah"
                            value={accountName}
                            onChange={(e) => setAccountName(e.target.value)}
                            className="h-10 rounded-md text-sm bg-white dark:bg-[#10100E]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={submittingWithdrawal || affiliateBal < 5}
                    className="w-full h-11 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] text-white font-mono text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                  >
                    {submittingWithdrawal ? (
                      <Spinner className="h-4 w-4 mr-2" />
                    ) : withdrawalMethod === "MAIN_WALLET" ? (
                      "Transfer to Main Wallet Instantly"
                    ) : (
                      "Submit MoMo Payout Request"
                    )}
                  </Button>
                </form>
              </Card>
            </div>
          </div>

          {/* Withdrawals History Table */}
          <Card className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815] overflow-hidden">
            <CardHeader>
              <CardTitle className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
                <Clock strokeWidth={1.75} className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C]" />
                Withdrawal &amp; Transfer History
              </CardTitle>
              <CardDescription className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Log of all past payouts and transfers from your affiliate earnings wallet.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {overview?.withdrawals && overview.withdrawals.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F6F4EF] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C] border-y border-[#DFDBD2] dark:border-[#2E2D28] font-mono uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Reference</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4">Destination</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                      {overview.withdrawals.map((w) => (
                        <tr key={w.id} className="hover:bg-[#F6F4EF]/60 dark:hover:bg-[#22221E]/50">
                          <td className="py-3 px-4 font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                            {w.reference || w.id.slice(0, 10)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                w.payoutMethod === "MAIN_WALLET"
                                  ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                                  : "border-[#DFDBD2] bg-[#EDEAE2] text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                              }`}
                            >
                              {w.payoutMethod === "MAIN_WALLET" ? "Main Wallet" : "Mobile Money"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#5C5A54] dark:text-[#9A968C]">
                            {w.payoutMethod === "MAIN_WALLET" ? (
                              <span>Operating Balance</span>
                            ) : (
                              <span className="font-mono text-[11px] tabular-nums">
                                {w.network} • {w.momoNumber} ({w.accountName})
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                            GHS {w.amount.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                                w.status === "APPROVED"
                                  ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                                  : w.status === "PENDING"
                                  ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]"
                                  : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]"
                              }`}
                            >
                              {w.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                            {new Date(w.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-10 text-center font-mono text-xs text-[#5C5A54] dark:text-[#9A968C]">
                  No withdrawals made yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab: Sub-Agent Wholesale Pricing */}
      {activeTab === "pricing" && (
        <div className="space-y-5">
          {/* Controls Bar */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] p-4 rounded-lg">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: "ALL", label: "All Networks" },
                { id: "MTN", label: "MTN" },
                { id: "TELECEL", label: "Telecel" },
                { id: "AIRTELTIGO", label: "AirtelTigo" },
              ].map((net) => (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => setSelectedNetwork(net.id)}
                  className={`px-3 py-1.5 rounded-md font-mono text-[11px] font-semibold uppercase tracking-wider transition border cursor-pointer ${
                    selectedNetwork === net.id
                      ? "bg-[#C84B2A] text-white border-[#C84B2A] dark:bg-[#E2603C] dark:border-[#E2603C] dark:text-[#10100E]"
                      : "bg-[#F6F4EF] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C] border-[#DFDBD2] dark:border-[#2E2D28] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
                  }`}
                >
                  {net.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Quick Markup:
              </span>
              {[0.5, 1.0, 2.0].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleBulkMarkup(m)}
                  className="px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886] hover:bg-[#1F5C45]/20 transition cursor-pointer"
                >
                  +{m.toFixed(2)} GHS
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetToCost}
                className="p-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] text-[#5C5A54] hover:bg-[#EDEAE2] dark:hover:bg-[#22221E] transition cursor-pointer"
                title="Reset to your wholesale cost (no markup)"
              >
                <RotateCcw strokeWidth={1.75} className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPackages.map((pkg) => {
              const currentPrice = editedPrices[pkg.packageId] ?? pkg.subAgentWholesalePrice;
              const profitMargin = Math.round((currentPrice - pkg.agentCost) * 100) / 100;
              const netUpper = pkg.network.toUpperCase();

              let headerBadge =
                "border-[#DFDBD2] bg-[#EDEAE2] text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]";
              if (netUpper === "MTN") {
                headerBadge = "border-[#B8860B]/40 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]";
              } else if (netUpper === "TELECEL") {
                headerBadge = "border-[#C84B2A]/40 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]";
              } else if (netUpper.includes("AIRTEL")) {
                headerBadge = "border-[#1F5C45]/40 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]";
              }

              return (
                <div
                  key={pkg.packageId}
                  className="rounded-lg border border-[#DFDBD2] bg-white p-5 dark:border-[#2E2D28] dark:bg-[#181815] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${headerBadge}`}>
                      {pkg.network}
                    </span>
                    <span className="font-mono text-lg font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {pkg.gbAmount} GB
                    </span>
                  </div>

                  <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-3.5 space-y-2 text-xs dark:border-[#2E2D28] dark:bg-[#22221E]">
                    <div className="flex justify-between items-center text-[#5C5A54] dark:text-[#9A968C]">
                      <span>Your Wholesale Cost</span>
                      <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                        GHS {pkg.agentCost.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[#5C5A54] dark:text-[#9A968C]">
                      <span>Your Profit Per Sale</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          profitMargin > 0
                            ? "text-[#1F5C45] dark:text-[#4FA886]"
                            : profitMargin === 0
                            ? "text-[#5C5A54] dark:text-[#9A968C]"
                            : "text-[#C84B2A] dark:text-[#E2603C]"
                        }`}
                      >
                        {profitMargin >= 0
                          ? `+GHS ${profitMargin.toFixed(2)}`
                          : `-GHS ${Math.abs(profitMargin).toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Sub-Agent Wholesale Price (GHS)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#5C5A54] dark:text-[#9A968C]">
                        GHS
                      </span>
                      <Input
                        type="number"
                        step="0.05"
                        min={pkg.agentCost}
                        value={currentPrice}
                        onChange={(e) => handlePriceChange(pkg.packageId, e.target.value)}
                        className="pl-12 h-10 font-mono font-bold tabular-nums rounded-md bg-[#F6F4EF] dark:bg-[#10100E]"
                      />
                    </div>
                    {currentPrice < pkg.agentCost && (
                      <p className="font-mono text-[11px] text-[#C84B2A] dark:text-[#E2603C]">
                        Cannot be lower than cost (GHS {pkg.agentCost.toFixed(2)}).
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Save Bar */}
          <div className="sticky bottom-4 z-20 flex items-center justify-between rounded-lg bg-[#141413] p-4 text-[#F2EFE9] border border-[#2E2D28] border-l-2 border-l-[#C84B2A]">
            <div className="text-xs sm:text-sm">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#E2603C]">
                Custom Pricing Active
              </span>
              <span className="text-[#9A968C] hidden sm:inline ml-2">
                Save to apply changes for your sub-agents.
              </span>
            </div>
            <Button
              type="button"
              onClick={handleSavePricing}
              disabled={savingPrices}
              className="bg-[#E2603C] hover:bg-[#C84B2A] text-[#10100E] font-mono text-xs font-semibold uppercase tracking-wider px-5 rounded-md cursor-pointer"
            >
              {savingPrices ? <Spinner className="h-4 w-4 mr-2" /> : <Save strokeWidth={1.75} className="h-4 w-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Tab: Downline Agents */}
      {activeTab === "subagents" && (
        <Card className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815] overflow-hidden">
          <CardHeader>
            <CardTitle className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              Your Sub-Agents Directory
            </CardTitle>
            <CardDescription className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              All agents registered through your referral link who purchase bundles at your wholesale sheet.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {overview?.subAgents && overview.subAgents.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F6F4EF] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C] border-y border-[#DFDBD2] dark:border-[#2E2D28] font-mono uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Agent Name</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Registered Date</th>
                      <th className="py-3 px-4 text-right">Total Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                    {overview.subAgents.map((sa) => (
                      <tr key={sa.id} className="hover:bg-[#F6F4EF]/60 dark:hover:bg-[#22221E]/50">
                        <td className="py-3.5 px-4 font-semibold text-[#141413] dark:text-[#F2EFE9]">
                          {sa.name}
                        </td>
                        <td className="py-3.5 px-4 text-[#5C5A54] dark:text-[#9A968C] font-mono text-[11px]">
                          {sa.email}
                          {sa.phone && <div className="text-[10px] opacity-80">{sa.phone}</div>}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                          {new Date(sa.joinedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                          {sa.orderCount} orders
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-[#5C5A54] dark:text-[#9A968C] space-y-3">
                <Users strokeWidth={1.75} className="mx-auto h-9 w-9 opacity-60" />
                <p className="font-semibold text-sm text-[#141413] dark:text-[#F2EFE9]">
                  No sub-agents registered yet.
                </p>
                <p className="text-xs max-w-sm mx-auto">
                  Share your referral link with agents and resellers to begin building your team and earning passive profit.
                </p>
                <Button type="button" onClick={handleCopyLink} size="sm" className="rounded-md gap-2 font-mono text-xs uppercase tracking-wider">
                  <Copy strokeWidth={1.75} className="h-3.5 w-3.5" /> Copy Link Now
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab: Commissions Ledger */}
      {activeTab === "commissions" && (
        <Card className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815] overflow-hidden">
          <CardHeader>
            <CardTitle className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              Commissions Activity Log
            </CardTitle>
            <CardDescription className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Live record of all profit margins earned from orders placed by your sub-agent network.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {overview?.recentCommissions && overview.recentCommissions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F6F4EF] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C] border-y border-[#DFDBD2] dark:border-[#2E2D28] font-mono uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Order Ref</th>
                      <th className="py-3 px-4">Sub-Agent</th>
                      <th className="py-3 px-4">Package</th>
                      <th className="py-3 px-4">Sub-Agent Paid</th>
                      <th className="py-3 px-4">Your Cost</th>
                      <th className="py-3 px-4">Tier</th>
                      <th className="py-3 px-4 text-right">Your Profit</th>
                      <th className="py-3 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                    {overview.recentCommissions.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F6F4EF]/60 dark:hover:bg-[#22221E]/50">
                        <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          #{c.orderId}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#141413] dark:text-[#F2EFE9]">
                          {c.sourceUserName}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[#141413] dark:text-[#F2EFE9]">
                          {c.network} {c.gbAmount}GB
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                          GHS {c.subAgentCost.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                          GHS {c.agentCost.toFixed(2)}
                        </td>
                        <td className="py-3 px-4">
                          <span className="rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]">
                            Tier {c.tierLevel}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">
                          +GHS {c.amount.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                          {new Date(c.createdAt).toLocaleDateString()}{" "}
                          <span className="opacity-70">
                            {new Date(c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-[#5C5A54] dark:text-[#9A968C] space-y-2">
                <DollarSign strokeWidth={1.75} className="mx-auto h-9 w-9 opacity-60" />
                <p className="font-semibold text-sm text-[#141413] dark:text-[#F2EFE9]">
                  No commissions earned yet.
                </p>
                <p className="text-xs max-w-sm mx-auto">
                  When your sub-agents place orders or sell on their storefronts, your profit is credited instantly.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab: How It Works */}
      {activeTab === "guide" && (
        <Card className="rounded-lg border border-[#DFDBD2] bg-white p-6 sm:p-8 dark:border-[#2E2D28] dark:bg-[#181815]">
          <h3 className="font-display text-xl font-bold text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2">
            <Zap strokeWidth={1.75} className="h-5 w-5 text-[#C84B2A] dark:text-[#E2603C]" />
            How the Multi-Tier Cascading Affiliate Model Works
          </h3>
          <p className="text-sm text-[#5C5A54] dark:text-[#9A968C] mt-2 leading-relaxed">
            okdata provides a true wholesale cascading system. As an agent, you can recruit other agents and set the exact wholesale prices they pay.
          </p>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: "01",
                title: "Share Your Link",
                body: "Share your affiliate referral link with your agents. When they register, they are bound under your account as your sub-agent.",
              },
              {
                step: "02",
                title: "Set Your Wholesale Sheet",
                body: "You determine the price they see for MTN, Telecel, and AirtelTigo. If your cost is 10 GHS and you set 12 GHS, your sub-agent sees 12 GHS everywhere.",
              },
              {
                step: "03",
                title: "Automated Cascading Profit",
                body: "Every time your sub-agent places an order, sells via storefront, or submits via API, the 2 GHS profit is instantly credited to your affiliate wallet.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-5 dark:border-[#2E2D28] dark:bg-[#22221E] space-y-2.5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#C84B2A]/40 bg-[#C84B2A]/10 font-mono text-xs font-bold text-[#C84B2A] dark:text-[#E2603C]">
                  {item.step}
                </span>
                <h4 className="font-semibold text-sm text-[#141413] dark:text-[#F2EFE9]">
                  {item.title}
                </h4>
                <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 rounded-md border border-[#1F5C45]/30 border-l-2 border-l-[#1F5C45] bg-[#1F5C45]/10 p-5 text-xs text-[#141413] dark:text-[#F2EFE9] space-y-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#1F5C45] dark:text-[#4FA886]">
              <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" />
              Multi-Tier Downline Cascading
            </span>
            <p className="leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
              If your sub-agent also recruits their own sub-agent (Sub-Agent B) and sets a price of 13 GHS: when Sub-Agent B buys, your direct sub-agent earns 1 GHS profit, and <strong className="text-[#141413] dark:text-[#F2EFE9]">you still earn your 2 GHS profit</strong>. The profit cascades up the whole network.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
