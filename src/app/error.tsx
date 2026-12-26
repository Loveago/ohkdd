"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#10100E] text-[#141413] dark:text-[#F2EFE9] flex flex-col justify-center items-center p-6 font-sans selection:bg-[#C84B2A] selection:text-white">
      <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] dark:border-[#2E2D28] dark:border-t-[#E2603C] bg-white dark:bg-[#181815] p-8 text-center space-y-5">
        <div className="h-12 w-12 mx-auto rounded-md bg-[#C84B2A]/10 border border-[#C84B2A]/30 dark:bg-[#E2603C]/15 dark:border-[#E2603C]/30 flex items-center justify-center text-[#C84B2A] dark:text-[#E2603C]">
          <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5A54] dark:text-[#9A968C]">
            okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Dispatch Fault
          </p>
          <h2 className="font-display text-xl font-bold text-[#141413] dark:text-[#F2EFE9]">
            Something went wrong
          </h2>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
            {error?.message || "An unexpected error occurred while rendering this page."}
          </p>
          {error?.digest && (
            <p className="inline-block rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
              REF: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-4 text-xs font-semibold text-white dark:text-[#10100E] hover:bg-[#A93A1E] dark:hover:bg-[#C84B2A] dark:hover:text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Retry</span>
          </button>
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex h-9 items-center justify-center gap-2 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] px-4 text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] hover:bg-[#EDEAE2] dark:hover:bg-[#2E2D28] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Back to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
