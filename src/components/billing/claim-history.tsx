"use client";

import * as React from "react";
import { formatGHS, formatDateTime } from "@/lib/types";
import { Spinner, EmptyState } from "@/components/shared";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Receipt, CheckCircle2, Clock, XCircle, Smartphone } from "lucide-react";

interface ClaimRow {
  id: string;
  transactionReference: string;
  claimedAmount: number;
  network: string;
  senderPhone: string | null;
  status: string;
  createdAt: string;
  processedAt: string | null;
  rejectionReason: string | null;
}

function claimBadge(status: string) {
  const styles: Record<string, string> = {
    APPROVED:
      "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]",
    PENDING:
      "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]",
    REJECTED:
      "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${styles[status] ?? ""}`}
    >
      {status === "APPROVED" ? (
        <CheckCircle2 strokeWidth={1.75} className="h-3 w-3" />
      ) : status === "PENDING" ? (
        <Clock strokeWidth={1.75} className="h-3 w-3" />
      ) : (
        <XCircle strokeWidth={1.75} className="h-3 w-3" />
      )}
      {status === "APPROVED" ? "CLAIMED" : status}
    </span>
  );
}

export function ClaimHistory() {
  const [claims, setClaims] = React.useState<ClaimRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [pages, setPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [selectedClaim, setSelectedClaim] = React.useState<ClaimRow | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/wallet/send-claim/history?page=${page}&pageSize=15`);
      const json = await res.json();
      setClaims(json.claims ?? []);
      setTotal(json.total ?? 0);
      setPages(json.pages ?? 1);
    } catch {
      setClaims([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  React.useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
      </div>
    );
  }

  if (claims.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No claims yet"
        description="When you send Mobile Money and claim your payment, it will show up here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center justify-between border-b border-[#DFDBD2] px-5 py-4 dark:border-[#2E2D28]">
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              MoMo Claim Records
            </h3>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
              Past claims submitted via SMS Transaction ID
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
            {total} record(s)
          </span>
        </div>

        <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
          {claims.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedClaim(c)}
              className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-[#F6F4EF]/70 dark:hover:bg-[#22221E]/60"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]">
                  <Smartphone strokeWidth={1.75} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {c.transactionReference}
                    </p>
                    <span className="rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                      {c.network}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                    {formatDateTime(c.createdAt)}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {formatGHS(c.claimedAmount)}
                </p>
                <div className="mt-1">{claimBadge(c.status)}</div>
              </div>
            </div>
          ))}
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-[#DFDBD2] px-5 py-3 font-mono text-xs dark:border-[#2E2D28]">
            <span className="text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
              Page {page} of {pages} ({total} claims)
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedClaim && (
        <Dialog
          open={!!selectedClaim}
          onClose={() => setSelectedClaim(null)}
          title="Claim Receipt"
        >
          <div className="space-y-4 text-sm">
            <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#22221E]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Status
                </span>
                {claimBadge(selectedClaim.status)}
              </div>
              <div className="mt-3 pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Amount
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {formatGHS(selectedClaim.claimedAmount)}
                </span>
              </div>
            </div>

            <dl className="divide-y divide-dashed divide-[#DFDBD2] text-xs dark:divide-[#2E2D28]">
              <div className="flex justify-between py-2.5">
                <dt className="font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Transaction ID
                </dt>
                <dd className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {selectedClaim.transactionReference}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  MoMo Network
                </dt>
                <dd className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  {selectedClaim.network}
                </dd>
              </div>
              {selectedClaim.senderPhone && (
                <div className="flex justify-between py-2.5">
                  <dt className="font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Sender Phone
                  </dt>
                  <dd className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {selectedClaim.senderPhone}
                  </dd>
                </div>
              )}
              <div className="flex justify-between py-2.5">
                <dt className="font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Claim Date
                </dt>
                <dd className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {formatDateTime(selectedClaim.createdAt)}
                </dd>
              </div>
              {selectedClaim.processedAt && (
                <div className="flex justify-between py-2.5">
                  <dt className="font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Processed At
                  </dt>
                  <dd className="font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {formatDateTime(selectedClaim.processedAt)}
                  </dd>
                </div>
              )}
              {selectedClaim.rejectionReason && (
                <div className="flex justify-between py-2.5 text-[#C84B2A] dark:text-[#E2603C]">
                  <dt className="font-mono uppercase tracking-wider">Rejection Reason</dt>
                  <dd className="font-medium text-right max-w-[200px]">
                    {selectedClaim.rejectionReason}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </Dialog>
      )}
    </div>
  );
}
