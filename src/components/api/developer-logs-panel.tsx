"use client";

import * as React from "react";
import { Search, RefreshCw, Clock } from "lucide-react";
import { Spinner } from "@/components/shared";
import { formatDateTime } from "@/lib/types";

export function DeveloperLogsPanel() {
  const [logs, setLogs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [search, setSearch] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "25");
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/developer/logs?${params.toString()}`);
      const json = await res.json();
      setLogs(json.logs ?? []);
      setTotalPages(json.totalPages || 1);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-4 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="relative max-w-sm flex-1">
          <Search
            className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            placeholder="Search request ID, endpoint, or error..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-9 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] pl-8 pr-3 font-mono text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:placeholder:text-[#9A968C]/70 dark:focus:border-[#E2603C]"
          />
        </div>

        <button
          onClick={load}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] transition hover:border-[#C84B2A]/40 hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C]/40 dark:hover:text-[#E2603C]"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} /> Refresh
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
          </div>
        ) : logs.length === 0 ? (
          <div className="space-y-3 p-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
              <Clock className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">
              No API traffic recorded yet
            </p>
            <p className="mx-auto max-w-sm font-sans text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Live API calls will be logged here with HTTP codes, latency, and debug Request IDs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[#DFDBD2] bg-[#EDEAE2] text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                <tr>
                  <th className="px-5 py-3">Method &amp; Status</th>
                  <th className="px-4 py-3">Endpoint</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Request ID</th>
                  <th className="hidden px-4 py-3 md:table-cell">Client IP</th>
                  <th className="px-5 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
                {logs.map((l) => (
                  <tr key={l.id} className="transition-colors hover:bg-[#EDEAE2]/50 dark:hover:bg-[#22221E]/50">
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider tabular-nums ${
                          l.success
                            ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4EA885]/30 dark:bg-[#1F5C45]/20 dark:text-[#5BB893]"
                            : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
                        }`}
                      >
                        {l.method} {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      {l.endpoint}
                      {l.errorCode && (
                        <span className="ml-2 font-mono text-[10px] text-[#C84B2A] dark:text-[#E2603C]">
                          ({l.errorCode})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {l.responseTimeMs ? `${l.responseTimeMs}ms` : "—"}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      {l.requestId || "—"}
                    </td>
                    <td className="hidden px-4 py-3 tabular-nums text-[#5C5A54] md:table-cell dark:text-[#9A968C]">
                      {l.ip || "—"}
                    </td>
                    <td className="px-5 py-3 text-right text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                      {formatDateTime(l.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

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
    </div>
  );
}
