"use client";

import { useEffect, useState } from "react";
import {
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  Clock,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";

interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  approvedAt: string | null;
}

interface Counts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export default function StorefrontReviewsPage() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [counts, setCounts] = useState<Counts>({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [activeFilter, setActiveFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const url = activeFilter === "ALL" ? "/api/storefront/reviews" : `/api/storefront/reviews?status=${activeFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setReviews(data.reviews || []);
        if (data.counts) setCounts(data.counts);
      } else {
        toast(data.error || "Failed to load reviews.", "error");
      }
    } catch {
      toast("Network error loading reviews.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [activeFilter]);

  const handleAction = async (id: string, action: "APPROVE" | "REJECT") => {
    try {
      setProcessingId(id);
      const res = await fetch(`/api/storefront/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to update review.", "error");
        return;
      }
      toast(
        action === "APPROVE"
          ? "Review approved! It is now visible on your storefront."
          : "Review rejected and hidden from storefront.",
        "success"
      );
      await loadReviews();
    } catch {
      toast("Error performing review action.", "error");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this customer review?")) {
      return;
    }

    try {
      setProcessingId(id);
      const res = await fetch(`/api/storefront/reviews/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to delete review.", "error");
        return;
      }
      toast("Review permanently deleted.", "success");
      await loadReviews();
    } catch {
      toast("Error deleting review.", "error");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-5">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            Storefront Feedback
          </span>
          <h1 className="mt-1 text-2xl font-display font-semibold tracking-tight text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
            Customer Reviews Moderation
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5A54] dark:text-[#9A968C] mt-1 max-w-2xl">
            Review, approve, reject, or delete customer testimonials. Only approved reviews appear on your public storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadReviews()}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3.5 text-[11px] font-mono uppercase tracking-wider font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 disabled:opacity-50 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} strokeWidth={1.75} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DFDBD2] dark:bg-[#2E2D28] border border-[#DFDBD2] dark:border-[#2E2D28] rounded-lg overflow-hidden">
        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-4">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            Total Reviews
          </div>
          <div className="text-2xl font-mono font-semibold tabular-nums mt-1 text-[#141413] dark:text-[#F2EFE9]">
            {counts.total}
          </div>
          <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">All customer submissions</p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-4">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8F6706] dark:text-[#D4A22A] flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
            Pending
          </div>
          <div className="text-2xl font-mono font-semibold tabular-nums mt-1 text-[#8F6706] dark:text-[#D4A22A]">
            {counts.pending}
          </div>
          <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">Awaiting moderation</p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-4">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA685] flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Approved
          </div>
          <div className="text-2xl font-mono font-semibold tabular-nums mt-1 text-[#1F5C45] dark:text-[#4FA685]">
            {counts.approved}
          </div>
          <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">Live on storefront</p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-4">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-red-700 dark:text-red-400 flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            Rejected
          </div>
          <div className="text-2xl font-mono font-semibold tabular-nums mt-1 text-red-700 dark:text-red-400">
            {counts.rejected}
          </div>
          <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] mt-0.5">Hidden from storefront</p>
        </div>
      </div>

      {/* Filter Underline Tabs */}
      <div className="flex items-center gap-1 border-b border-[#DFDBD2] dark:border-[#2E2D28] overflow-x-auto no-scrollbar">
        {[
          { id: "ALL", label: `All (${counts.total})` },
          { id: "PENDING", label: `Pending (${counts.pending})` },
          { id: "APPROVED", label: `Approved (${counts.approved})` },
          { id: "REJECTED", label: `Rejected (${counts.rejected})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveFilter(tab.id as any)}
            className={`-mb-px border-b-2 px-3.5 py-2.5 text-[11px] font-mono uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              activeFilter === tab.id
                ? "border-[#C84B2A] dark:border-[#E2603C] text-[#141413] dark:text-[#F2EFE9] font-semibold"
                : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Spinner className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
        </div>
      ) : reviews.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => {
            const isPending = rev.status === "PENDING";
            const isApproved = rev.status === "APPROVED";
            const isRejected = rev.status === "REJECTED";
            const isBusy = processingId === rev.id;

            return (
              <div
                key={rev.id}
                className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5 space-y-3"
              >
                {/* Header: Name, Stars, Status */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display font-semibold text-sm text-[#141413] dark:text-[#F2EFE9] flex items-center gap-2 flex-wrap">
                      <span>{rev.customerName}</span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium tracking-wider uppercase border ${
                          isApproved
                            ? "bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685] border-[#1F5C45]/30 dark:border-[#4FA685]/35"
                            : isPending
                            ? "bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A] border-[#B8860B]/35 dark:border-[#D4A22A]/40"
                            : "bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-700/30 dark:border-red-400/35"
                        }`}
                      >
                        {rev.status}
                      </span>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-0.5 mt-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= rev.rating
                              ? "fill-[#B8860B] text-[#B8860B] dark:fill-[#D4A22A] dark:text-[#D4A22A]"
                              : "text-[#DFDBD2] dark:text-[#2E2D28]"
                          }`}
                          strokeWidth={1.75}
                        />
                      ))}
                      <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-mono tabular-nums ml-1.5 font-medium">
                        {rev.rating}.0
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-mono tabular-nums">
                    {new Date(rev.createdAt).toLocaleDateString("en-GB")}
                  </div>
                </div>

                {/* Comment Text */}
                <p className="text-xs text-[#141413] dark:text-[#F2EFE9] leading-relaxed bg-[#F6F4EF] dark:bg-[#10100E] rounded-md p-3 border border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
                  &ldquo;{rev.comment}&rdquo;
                </p>

                {/* Actions Bar */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    {!isApproved && (
                      <button
                        type="button"
                        onClick={() => handleAction(rev.id, "APPROVE")}
                        disabled={isBusy}
                        className="h-8 px-3 rounded-md bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 hover:bg-[#1F5C45]/20 dark:hover:bg-[#4FA685]/25 border border-[#1F5C45]/30 dark:border-[#4FA685]/35 text-[#1F5C45] dark:text-[#4FA685] text-[11px] font-mono uppercase tracking-wider font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <ThumbsUp className="h-3 w-3" strokeWidth={1.75} />
                        <span>Approve</span>
                      </button>
                    )}

                    {!isRejected && (
                      <button
                        type="button"
                        onClick={() => handleAction(rev.id, "REJECT")}
                        disabled={isBusy}
                        className="h-8 px-3 rounded-md bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 hover:bg-[#B8860B]/20 dark:hover:bg-[#D4A22A]/20 border border-[#B8860B]/35 dark:border-[#D4A22A]/40 text-[#8F6706] dark:text-[#D4A22A] text-[11px] font-mono uppercase tracking-wider font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <ThumbsDown className="h-3 w-3" strokeWidth={1.75} />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id)}
                    disabled={isBusy}
                    className="h-8 w-8 flex items-center justify-center rounded-md bg-red-700/10 dark:bg-red-500/15 hover:bg-red-700/20 dark:hover:bg-red-500/25 text-red-700 dark:text-red-400 border border-red-700/30 dark:border-red-400/35 transition-colors disabled:opacity-50 cursor-pointer"
                    title="Delete permanently"
                    aria-label="Delete review"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-12 text-center space-y-2">
          <MessageSquare className="h-8 w-8 text-[#5C5A54] dark:text-[#9A968C] mx-auto" strokeWidth={1.75} />
          <h3 className="text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">No reviews found</h3>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-sm mx-auto">
            {activeFilter === "ALL"
              ? "Customer reviews submitted on your public storefront will appear here for moderation."
              : `There are currently no reviews in "${activeFilter.toLowerCase()}" status.`}
          </p>
        </div>
      )}
    </div>
  );
}
