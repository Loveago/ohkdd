"use client";

import * as React from "react";
import { Search, RefreshCw } from "lucide-react";
import { Spinner } from "@/components/shared";
import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatGHS, sanitizeCustomerRefundNote } from "@/lib/types";

export function DeveloperOrdersPanel() {
  const [orders, setOrders] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [networkFilter, setNetworkFilter] = React.useState("ALL");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [selectedOrder, setSelectedOrder] = React.useState<any | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (networkFilter !== "ALL") params.set("network", networkFilter);
      if (search.trim()) params.set("reference", search.trim());

      const res = await fetch(`/v1/orders?${params.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setOrders(json.data.orders || []);
        setTotalPages(json.data.totalPages || 1);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, networkFilter, search]);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]"
              strokeWidth={1.75}
            />
            <input
              type="text"
              placeholder="Search reference..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-9 w-48 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] pl-8 pr-3 font-mono text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/70 dark:focus:border-[#E2603C]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-xs font-semibold text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C] [&>option]:bg-[#FFFFFF] dark:[&>option]:bg-[#181815]"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="PENDING">PENDING</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="FAILED">FAILED</option>
          </select>

          <select
            value={networkFilter}
            onChange={(e) => {
              setNetworkFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-xs font-semibold text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C] [&>option]:bg-[#FFFFFF] dark:[&>option]:bg-[#181815]"
          >
            <option value="ALL">All Networks</option>
            <option value="MTN">MTN</option>
            <option value="TELECEL">Telecel</option>
            <option value="AIRTELTIGO">AirtelTigo</option>
          </select>
        </div>

        <button
          onClick={load}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} /> Refresh
        </button>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : orders.length === 0 ? (
          <div className="space-y-3 p-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
              <Search className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
              No API orders found
            </p>
            <p className="mx-auto max-w-sm font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Orders created via POST /v1/orders will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DFDBD2] bg-[#EDEAE2] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <tr>
                  <th className="px-5 py-3">Order ID &amp; Ref</th>
                  <th className="px-4 py-3">Network &amp; Package</th>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created At</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                {orders.map((o) => (
                  <tr key={o.orderId} className="transition-colors hover:bg-[#EDEAE2]/50 dark:hover:bg-[#22221E]/50">
                    <td className="px-5 py-3">
                      <p className="font-mono font-bold text-[#C84B2A] dark:text-[#E2603C]">{o.orderId}</p>
                      <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">{o.reference || "No ref"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-sans font-semibold text-[#141413] dark:text-[#F2EFE9]">{o.network}</span>
                      <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">{o.package}</p>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {o.recipient}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {formatGHS(o.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {formatDateTime(o.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] p-4 font-mono text-xs dark:border-[#2E2D28]">
            <p className="tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="cursor-pointer rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1.5 font-semibold text-[#141413] disabled:opacity-40 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="cursor-pointer rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1.5 font-semibold text-[#141413] disabled:opacity-40 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9]"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100E]/75 p-4">
          <div className="w-full max-w-lg rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="flex items-center justify-between border-b border-dashed border-[#DFDBD2] pb-3 dark:border-[#2E2D28]">
              <h3 className="font-display text-base font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                Order Details: <span className="font-mono text-[#C84B2A] dark:text-[#E2603C]">{selectedOrder.orderId}</span>
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="cursor-pointer font-mono text-sm text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-4 font-mono dark:border-[#2E2D28] dark:bg-[#10100E]">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Order ID</p>
                  <p className="mt-0.5 font-bold text-[#C84B2A] dark:text-[#E2603C]">{selectedOrder.orderId}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">External Ref</p>
                  <p className="mt-0.5 font-semibold text-[#141413] dark:text-[#F2EFE9]">{selectedOrder.reference || "None"}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Recipient</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{selectedOrder.recipient}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Network &amp; Package</p>
                  <p className="mt-0.5 font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    {selectedOrder.network} · {selectedOrder.package}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Amount Charged</p>
                  <p className="mt-0.5 font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{formatGHS(selectedOrder.amount)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={selectedOrder.status} />
                  </div>
                </div>
              </div>

              {selectedOrder.failureReason && (
                <div className="rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 p-3 text-[#C84B2A] dark:border-[#E2603C]/40 dark:bg-[#E2603C]/15 dark:text-[#E2603C]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider">Failure Reason</p>
                  <p className="mt-1 font-sans">{sanitizeCustomerRefundNote(selectedOrder.failureReason, selectedOrder.amount)}</p>
                </div>
              )}

              <div className="space-y-1 pt-1 font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                <p>Created: {formatDateTime(selectedOrder.createdAt)}</p>
                {selectedOrder.completedAt && <p>Completed: {formatDateTime(selectedOrder.completedAt)}</p>}
                {selectedOrder.isSandbox && (
                  <p className="font-semibold text-[#B8860B] dark:text-[#D4A017]">
                    Environment: SANDBOX (Test order)
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
              <button
                onClick={() => setSelectedOrder(null)}
                className="cursor-pointer rounded-md bg-[#C84B2A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
