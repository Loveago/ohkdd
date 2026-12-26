"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Search,
  RefreshCw,
  Send,
  ShieldCheck,
  Upload,
  FileText,
  Zap,
  ArrowRight,
} from "lucide-react";
import { formatDateTime } from "@/lib/types";

interface VerificationItem {
  id: string;
  number: string;
  normalizedNumber: string;
  status: "SUBMITTED" | "PROCESSING" | "VERIFIED" | "REJECTED";
  submittedAt: string;
  verifiedAt?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  batch?: { batchReference: string; status: string } | null;
}

export default function UserMtnVerificationPage() {
  const { toast } = useToast();
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [items, setItems] = React.useState<VerificationItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [pageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [instructions, setInstructions] = React.useState("");
  const [verificationEnabled, setVerificationEnabled] = React.useState(false);
  const [submissionFeedback, setSubmissionFeedback] = React.useState<{
    type: "success" | "verified" | "pending" | "error";
    message: string;
  } | null>(null);

  // Bulk file upload state
  const [uploadFile, setUploadFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadResult, setUploadResult] = React.useState<{
    success: boolean;
    message: string;
    submitted: number;
    alreadyPending: number;
    alreadyVerified: number;
    failed: number;
    invalidCount: number;
    duplicateCount: number;
    alreadyAcceptedCount: number;
    totalRows: number;
    errors?: { raw: string; reason: string; line: number }[];
  } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const fetchItems = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());

      const res = await fetch(`/api/mtn-verification?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load verification requests");
      const data = await res.json();
      setItems(data.data ?? []);
      setTotal(data.total ?? 0);
      if (data.instructions) setInstructions(data.instructions);
      if (typeof data.verificationEnabled === "boolean") {
        setVerificationEnabled(data.verificationEnabled);
      }
    } catch (err: any) {
      toast(err.message ?? "Error loading verification data", "error");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, statusFilter, search, toast]);

  React.useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanNumber = phoneNumber.trim().replace(/\D/g, "").slice(0, 10);
    if (!cleanNumber || cleanNumber.length !== 10 || !cleanNumber.startsWith("0")) {
      return toast("Please enter a valid 10-digit MTN phone number (e.g. 0241234567)", "error");
    }

    setSubmitting(true);
    setSubmissionFeedback(null);
    try {
      const res = await fetch("/api/mtn-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: cleanNumber }),
      });
      const data = await res.json();

      if (!res.ok) {
        setSubmissionFeedback({
          type: "error",
          message: data.error ?? "Failed to submit number",
        });
        toast(data.error ?? "Submission failed", "error");
        return;
      }

      if (data.status === "VERIFIED") {
        setSubmissionFeedback({
          type: "verified",
          message: "✓ This number is already verified. You can dispatch MTN bundles to it immediately.",
        });
        toast("Number is already verified!", "success");
      } else if (data.status === "ALREADY_PENDING") {
        setSubmissionFeedback({
          type: "pending",
          message: "◷ This number already has an active verification request in progress.",
        });
        toast("Verification request already pending", "info");
      } else {
        setSubmissionFeedback({
          type: "success",
          message: "Number queued successfully! Status will update automatically once verified on MTN switch.",
        });
        toast("Submitted for MTN verification", "success");
        setPhoneNumber("");
      }

      fetchItems();
    } catch (err: any) {
      toast(err.message ?? "An error occurred", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile) return toast("Please select a .txt file first", "error");
    setUploading(true);
    setUploadResult(null);
    try {
      let data: any;
      try {
        const content = await uploadFile.text();
        const res = await fetch("/api/mtn-verification/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: uploadFile.name,
            content,
          }),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
      } catch (jsonErr: any) {
        const safeFilename = uploadFile.name.replace(/[^\w.-]/g, "_");
        const form = new FormData();
        form.append("file", uploadFile, safeFilename);
        const res = await fetch("/api/mtn-verification/upload", {
          method: "POST",
          body: form,
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error ?? jsonErr.message ?? "Upload failed");
      }

      setUploadResult(data);
      if (data.submitted > 0) {
        toast(`${data.submitted} number(s) submitted for verification`, "success");
        fetchItems();
      } else {
        toast(data.message ?? "No new numbers submitted", "info");
      }
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      toast(err.message ?? "An error occurred", "error");
    } finally {
      setUploading(false);
    }
  };

  const getStatusBadge = (item: VerificationItem) => {
    switch (item.status) {
      case "VERIFIED":
        return (
          <span className="inline-flex items-center gap-1 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F5C45] dark:text-[#4FA886]">
            <CheckCircle2 strokeWidth={1.75} className="h-3 w-3" />
            VERIFIED
          </span>
        );
      case "PROCESSING":
        return (
          <span className="inline-flex items-center gap-1 rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#966D07] dark:text-[#E0A921]">
            <RefreshCw strokeWidth={1.75} className="h-3 w-3 animate-spin" />
            PROCESSING
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A93A1E] dark:text-[#E2603C]">
            <XCircle strokeWidth={1.75} className="h-3 w-3" />
            REJECTED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
            <Clock strokeWidth={1.75} className="h-3 w-3" />
            QUEUED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#B8860B]/40 bg-[#B8860B]/10 px-2 py-0.5 font-semibold text-[#966D07] dark:text-[#E0A921]">
                <ShieldCheck strokeWidth={1.75} className="h-3 w-3" />
                MTN Validation Gateway
              </span>
              <span>/</span>
              <span>Pre-Flight Check</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              MTN Verification Terminal
            </h1>
            <p className="text-sm text-[#5C5A54] dark:text-[#9A968C] max-w-xl leading-relaxed">
              Validate recipient MTN subscriber eligibility in advance to prevent dispatch drops and ensure reliable delivery.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                verificationEnabled
                  ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                  : "border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  verificationEnabled ? "bg-[#1F5C45] dark:bg-[#4FA886]" : "bg-[#5C5A54] dark:bg-[#9A968C]"
                }`}
              />
              {verificationEnabled ? "Strict Validation On" : "Optional Pre-Validation"}
            </div>

            <Link
              href="/dashboard/buy-now"
              className="inline-flex items-center gap-2 rounded-md bg-[#C84B2A] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] transition"
            >
              <Zap strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Dispatch Bundle</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Verification Forms Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Submit Single Card */}
        <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815] flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
              <div className="flex items-center gap-2.5">
                <div className="h-7 px-2 rounded-sm border border-[#B8860B]/40 bg-[#B8860B]/10 flex items-center justify-center font-mono text-[10px] font-bold text-[#966D07] dark:text-[#E0A921]">
                  MTN
                </div>
                <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
                  01 / Single SIM Validation
                </h2>
              </div>
              <span className="rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#1F5C45] dark:text-[#4FA886]">
                Live Check
              </span>
            </div>

            <p className="mt-3 text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
              {instructions || "Validate recipient MTN number eligibility. Supported prefixes: 024, 025, 053, 054, 055, 059."}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Recipient MTN Number
                </Label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Input
                    id="phoneNumber"
                    type="tel"
                    inputMode="tel"
                    maxLength={10}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="0241234567"
                    className="font-mono text-sm tabular-nums h-10 rounded-md border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C] w-full"
                    disabled={submitting}
                  />
                  <Button
                    type="submit"
                    disabled={submitting || !phoneNumber.trim()}
                    className="w-full sm:w-auto shrink-0 h-10 px-5 rounded-md bg-[#C84B2A] font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] transition cursor-pointer"
                  >
                    {submitting ? <Spinner className="h-4 w-4" /> : <Send strokeWidth={1.75} className="h-3.5 w-3.5 mr-1.5" />}
                    Authorize
                  </Button>
                </div>
                <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                  Format: 024XXXXXXX or 233XXXXXXXXX
                </p>
              </div>

              {submissionFeedback && (
                <div
                  className={`rounded-md p-3.5 text-xs font-medium flex items-start gap-2.5 border ${
                    submissionFeedback.type === "verified"
                      ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                      : submissionFeedback.type === "pending"
                      ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921]"
                      : submissionFeedback.type === "success"
                      ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]"
                      : "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#A93A1E] dark:text-[#E2603C]"
                  }`}
                >
                  {submissionFeedback.type === "verified" && <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0 mt-0.5" />}
                  {submissionFeedback.type === "pending" && <Clock strokeWidth={1.75} className="h-4 w-4 shrink-0 mt-0.5" />}
                  {submissionFeedback.type === "success" && <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0 mt-0.5" />}
                  {submissionFeedback.type === "error" && <AlertCircle strokeWidth={1.75} className="h-4 w-4 shrink-0 mt-0.5" />}
                  <span>{submissionFeedback.message}</span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bulk TXT Upload Card */}
        <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815] flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
              <div className="flex items-center gap-2">
                <Upload strokeWidth={1.75} className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" />
                <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
                  02 / Bulk Roster (.TXT)
                </h2>
              </div>
              <span className="rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
                Parallel Batch
              </span>
            </div>

            <p className="mt-3 text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
              Upload a plain-text file (.txt) with one MTN number per row to authorize hundreds of subscriber numbers in bulk.
            </p>

            <div className="mt-4 space-y-3">
              <label
                htmlFor="bulkFile"
                className={`flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-5 cursor-pointer transition ${
                  uploadFile
                    ? "border-[#C84B2A] bg-[#C84B2A]/5 dark:border-[#E2603C]"
                    : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#141413]/40 dark:border-[#2E2D28] dark:bg-[#22221E] dark:hover:border-[#F2EFE9]/30"
                }`}
              >
                {uploadFile ? (
                  <>
                    <FileText strokeWidth={1.75} className="h-6 w-6 text-[#C84B2A] dark:text-[#E2603C]" />
                    <span className="font-mono text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">{uploadFile.name}</span>
                    <span className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
                      {(uploadFile.size / 1024 / 1024).toFixed(2)} MB · click to replace
                    </span>
                  </>
                ) : (
                  <>
                    <Upload strokeWidth={1.75} className="h-6 w-6 text-[#5C5A54] dark:text-[#9A968C]" />
                    <span className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      Choose a <span className="font-mono text-[#C84B2A] dark:text-[#E2603C]">.txt</span> file
                    </span>
                    <span className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      One MTN number per line · up to 200 MB
                    </span>
                  </>
                )}
                <input
                  id="bulkFile"
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setUploadFile(f);
                    setUploadResult(null);
                  }}
                  disabled={uploading}
                />
              </label>

              <button
                type="button"
                onClick={handleFileUpload}
                disabled={uploading || !uploadFile}
                className="w-full h-10 rounded-md bg-[#141413] text-[#F2EFE9] hover:bg-[#2E2D28] dark:bg-[#F2EFE9] dark:text-[#10100E] dark:hover:bg-[#DFDBD2] font-mono text-xs font-semibold uppercase tracking-wider transition cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    <span>Processing Bulk Validation...</span>
                  </>
                ) : (
                  <>
                    <Upload strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span>Upload &amp; Authorize Numbers</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Upload result summary */}
          {uploadResult && (
            <div className="rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 space-y-3 dark:border-[#2E2D28] dark:bg-[#22221E]">
              <p className={`text-xs font-semibold ${uploadResult.submitted > 0 ? "text-[#1F5C45] dark:text-[#4FA886]" : "text-[#141413] dark:text-[#F2EFE9]"}`}>
                {uploadResult.message}
              </p>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Submitted</p>
                  <p className="text-lg font-bold tabular-nums text-[#1F5C45] dark:text-[#4FA886]">{uploadResult.submitted}</p>
                </div>
                <div className="rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Already Pending</p>
                  <p className="text-lg font-bold tabular-nums text-[#966D07] dark:text-[#E0A921]">{uploadResult.alreadyPending}</p>
                </div>
                <div className="rounded-sm border border-[#DFDBD2] bg-white p-2.5 dark:border-[#2E2D28] dark:bg-[#181815]">
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Already Verified</p>
                  <p className="text-lg font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">{uploadResult.alreadyVerified}</p>
                </div>
                <div className="rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">Skipped / Invalid</p>
                  <p className="text-lg font-bold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">{uploadResult.invalidCount + uploadResult.failed}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Registry List */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-3.5">
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              Verified MTN Registry ({total})
            </h2>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
              Live authorization status of subscriber SIMs eligible for direct MTN dispatch
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C]" />
              <input
                type="text"
                placeholder="Search number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-44 sm:w-48 rounded-md border border-[#DFDBD2] bg-white pl-9 pr-3 text-xs text-[#141413] placeholder:text-[#5C5A54]/70 focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-[#DFDBD2] bg-white px-2.5 font-mono text-[11px] font-semibold text-[#141413] focus:border-[#C84B2A] focus:outline-none dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUBMITTED">Queued</option>
              <option value="PROCESSING">Processing</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <button
              type="button"
              onClick={() => fetchItems()}
              title="Refresh Registry"
              className="h-9 w-9 shrink-0 rounded-md border border-[#DFDBD2] bg-white flex items-center justify-center text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] transition cursor-pointer"
            >
              <RefreshCw strokeWidth={1.75} className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {loading && items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Spinner className="h-7 w-7 text-[#C84B2A] dark:text-[#E2603C]" />
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              Syncing registry...
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-[#DFDBD2] bg-white p-12 text-center space-y-3 dark:border-[#2E2D28] dark:bg-[#181815]">
            <div className="h-11 w-11 rounded-md border border-[#B8860B]/40 bg-[#B8860B]/10 text-[#966D07] dark:text-[#E0A921] flex items-center justify-center mx-auto">
              <ShieldCheck strokeWidth={1.75} className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">No numbers found in registry</p>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-sm mx-auto">
              Enter an MTN phone number above to validate and authorize it for bundle dispatch.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-lg border border-[#DFDBD2] bg-white p-4 transition hover:border-[#141413]/30 dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#F2EFE9]/25 space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                      {item.number}
                    </span>
                    {getStatusBadge(item)}
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider">Submitted</span>
                      <span className="font-mono text-[11px] tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                        {formatDateTime(item.submittedAt)}
                      </span>
                    </div>

                    {item.status === "VERIFIED" && item.verifiedAt && (
                      <div className="flex items-center justify-between text-[#1F5C45] dark:text-[#4FA886]">
                        <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">Verified</span>
                        <span className="font-mono text-[11px] tabular-nums font-semibold">
                          {formatDateTime(item.verifiedAt)}
                        </span>
                      </div>
                    )}

                    {item.status === "PROCESSING" && (
                      <div className="font-mono text-[11px] text-[#966D07] dark:text-[#E0A921] mt-1">
                        Checking with MTN switch...
                      </div>
                    )}

                    {item.status === "REJECTED" && (
                      <div className="mt-2 rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 p-2.5 text-[11px] text-[#A93A1E] dark:text-[#E2603C]">
                        <span className="font-semibold">Reason: </span>
                        {item.rejectionReason || "Validation unsuccessful"}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between">
                  {item.status === "VERIFIED" ? (
                    <Link
                      href={`/dashboard/buy-now?phone=${item.number}`}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] hover:underline"
                    >
                      <span>Dispatch Bundle</span>
                      <ArrowRight strokeWidth={1.75} className="h-3 w-3" />
                    </Link>
                  ) : item.status === "REJECTED" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneNumber(item.number);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#966D07] dark:text-[#E0A921] hover:underline cursor-pointer"
                    >
                      Resubmit Number →
                    </button>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Queued for clearing
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {total > pageSize && (
          <div className="flex items-center justify-between rounded-lg border border-[#DFDBD2] bg-white p-3 font-mono text-xs dark:border-[#2E2D28] dark:bg-[#181815]">
            <span className="text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page * pageSize >= total}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] font-semibold text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] disabled:opacity-40 cursor-pointer"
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
