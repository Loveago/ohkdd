"use client";

import * as React from "react";
import Link from "next/link";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";
import { formatDateTime } from "@/lib/types";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  Calendar,
  Layers,
  ShoppingBag,
  User,
  Plus,
  Trash2,
} from "lucide-react";

interface NumberDetailsModalProps {
  open: boolean;
  onClose: () => void;
  phoneNumber: string | null;
  onActionComplete?: () => void;
}

export function NumberDetailsModal({
  open,
  onClose,
  phoneNumber,
  onActionComplete,
}: NumberDetailsModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);
  const [actionInProgress, setActionInProgress] = React.useState(false);

  const fetchDetails = React.useCallback(async (num: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/mtn-verification/number/${encodeURIComponent(num)}`);
      if (!res.ok) throw new Error("Failed to fetch details");
      const d = await res.json();
      setData(d.details);
    } catch (err: any) {
      toast(err.message ?? "Error loading details", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    if (open && phoneNumber) {
      fetchDetails(phoneNumber);
    } else {
      setData(null);
    }
  }, [open, phoneNumber, fetchDetails]);

  const handleAddWhitelist = async () => {
    if (!phoneNumber) return;
    setActionInProgress(true);
    try {
      const res = await fetch("/api/admin/mtn-verification/accepted", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: phoneNumber, source: "MANUAL" }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "Failed to whitelist");
      toast("Number added to accepted whitelist", "success");
      fetchDetails(phoneNumber);
      onActionComplete?.();
    } catch (err: any) {
      toast(err.message ?? "Error", "error");
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRemoveWhitelist = async () => {
    if (!data?.accepted?.id) return;
    setActionInProgress(true);
    try {
      const res = await fetch(`/api/admin/mtn-verification/accepted?id=${data.accepted.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove from whitelist");
      toast("Number removed from accepted whitelist", "success");
      fetchDetails(phoneNumber!);
      onActionComplete?.();
    } catch (err: any) {
      toast(err.message ?? "Error", "error");
    } finally {
      setActionInProgress(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Number Details: ${phoneNumber ?? ""}`}
      description="Comprehensive view of whitelist status, requests history, and order activity"
      className="max-w-2xl"
    >
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner className="h-6 w-6 text-brand-600" />
        </div>
      ) : !data ? (
        <p className="py-8 text-center text-xs text-[#5C5A54]">No data found for this number.</p>
      ) : (
        <div className="space-y-5">
          {/* Header Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F6F4EF] p-4 dark:bg-[#22221E]">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-[#141413] dark:text-white">
                  {data.number}
                </span>
                <span className="rounded bg-[#B8860B]/10 px-2 py-0.5 text-xs font-semibold text-[#7A5900] dark:bg-[#B8860B]/15 dark:text-[#E5B842]">
                  {data.network}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#5C5A54]">
                {data.accepted ? "Whitelisted — Can purchase MTN packages" : "Not whitelisted"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {data.accepted ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs text-[#B3261E] border-[#B3261E]/30 hover:bg-[#B3261E]/10"
                  onClick={handleRemoveWhitelist}
                  disabled={actionInProgress}
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Remove from Whitelist
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="h-8 text-xs bg-forest-500 hover:bg-forest-500 text-white"
                  onClick={handleAddWhitelist}
                  disabled={actionInProgress}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add to Whitelist
                </Button>
              )}

              <Link href={`/admin/orders?q=${data.number}`} target="_blank">
                <Button variant="outline" size="sm" className="h-8 text-xs">
                  <ShoppingBag className="h-3.5 w-3.5 mr-1" />
                  Order History
                </Button>
              </Link>
            </div>
          </div>

          {/* Whitelist Status Section */}
          <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C5A54]">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Accepted Whitelist Status
            </h4>
            {data.accepted ? (
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[#5C5A54]">Status</p>
                  <p className="font-semibold text-forest-500">✓ Accepted</p>
                </div>
                <div>
                  <p className="text-[#5C5A54]">Source</p>
                  <p className="font-medium text-[#141413] dark:text-[#F2EFE9]">{data.accepted.source}</p>
                </div>
                <div>
                  <p className="text-[#5C5A54]">Batch Reference</p>
                  <p className="font-mono text-[#141413] dark:text-[#F2EFE9]">
                    {data.accepted.batch?.batchReference || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C5A54]">Verified Date</p>
                  <p className="text-[#141413] dark:text-[#F2EFE9]">
                    {formatDateTime(data.accepted.verifiedAt)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#5C5A54]">
                This number is currently NOT in the Accepted MTN whitelist.
              </p>
            )}
          </div>

          {/* Blocked / Unverified Activity Section */}
          <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C5A54]">
              <ShoppingBag className="h-4 w-4 text-brand-600" />
              Order Usage & Review Record
            </h4>
            {data.blocked ? (
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[#5C5A54]">Review Status</p>
                  <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    {data.blocked.status}
                  </span>
                </div>
                <div>
                  <p className="text-[#5C5A54]">Total Orders Placed</p>
                  <p className="font-bold text-[#141413] dark:text-[#F2EFE9]">
                    {data.blocked.orderCount}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C5A54]">First Ordered</p>
                  <p className="text-[#141413] dark:text-[#F2EFE9]">
                    {formatDateTime(data.blocked.firstSeenAt)}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C5A54]">Last Ordered</p>
                  <p className="text-[#141413] dark:text-[#F2EFE9]">
                    {formatDateTime(data.blocked.lastSeenAt)}
                  </p>
                </div>
                {data.blocked.user && (
                  <div className="col-span-2 sm:col-span-4 pt-1 text-[#5C5A54]">
                    User: <strong className="text-[#141413] dark:text-[#F2EFE9]">{data.blocked.user.name}</strong> ({data.blocked.user.email})
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#5C5A54]">
                No orders recorded while verification enforcement was disabled.
              </p>
            )}
          </div>

          {/* User Verification Requests History */}
          <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C5A54]">
              <Layers className="h-4 w-4 text-brand-600" />
              Verification Requests History ({data.requests?.length ?? 0})
            </h4>
            {data.requests && data.requests.length > 0 ? (
              <div className="mt-3 overflow-hidden rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F6F4EF] text-[#5C5A54] dark:bg-[#22221E]">
                    <tr>
                      <th className="px-3 py-2">Submitted By</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Batch</th>
                      <th className="px-3 py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                    {data.requests.map((r: any) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 text-[#141413] dark:text-[#F2EFE9]">
                          {r.user?.name || r.user?.email || "Unknown"}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              r.status === "VERIFIED"
                                ? "bg-forest-500/10 text-forest-500"
                                : r.status === "REJECTED"
                                ? "bg-[#B3261E]/10 text-[#B3261E]"
                                : r.status === "PROCESSING"
                                ? "bg-brand-50 text-brand-700"
                                : "bg-[#B8860B]/10 text-[#7A5900]"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-[#5C5A54]">
                          {formatDateTime(r.submittedAt || r.createdAt)}
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px] text-[#5C5A54]">
                          {r.batch?.batchReference || "—"}
                        </td>
                        <td className="px-3 py-2 text-[#5C5A54]">
                          {r.rejectionReason || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#5C5A54]">
                No user verification requests recorded for this number.
              </p>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
