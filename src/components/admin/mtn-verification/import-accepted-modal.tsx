"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, XCircle, Download, Zap } from "lucide-react";

interface ImportAcceptedModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface PreviewData {
  sessionId?: string;
  filename: string;
  totalRows: number;
  validCount: number;
  validNumbers?: string[];
  portedCount?: number;
  samplePorted?: { number: string; network: string }[];
  duplicateCount: number;
  duplicates?: string[];
  alreadyAcceptedCount: number;
  alreadyAccepted?: string[];
  invalidCount: number;
  invalid?: { line: number; raw: string; reason: string }[];
  sampleValid?: string[];
}

export function ImportAcceptedModal({
  open,
  onClose,
  onSuccess,
}: ImportAcceptedModalProps) {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [preview, setPreview] = React.useState<PreviewData | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [directImport, setDirectImport] = React.useState(false);

  const reset = () => {
    setFile(null);
    setPreview(null);
    setLoading(false);
    setImporting(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = async (selectedFile: File) => {
    if (!selectedFile) return;
    if (selectedFile.size > 250 * 1024 * 1024) {
      toast("File size exceeds maximum limit of 250MB", "error");
      return;
    }
    setFile(selectedFile);
    setLoading(true);

    try {
      // Read file text directly in the browser. This allows sending clean JSON,
      // avoiding Node/undici multipart/form-data boundary parsing errors.
      let data: any;
      try {
        const content = await selectedFile.text();
        const res = await fetch("/api/admin/mtn-verification/accepted/import/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: selectedFile.name,
            content,
          }),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to parse file");
      } catch (jsonErr: any) {
        // Fallback: If JSON fails or file is too large for memory, try FormData with safe ASCII filename
        const safeFilename = selectedFile.name.replace(/[^\w.-]/g, "_");
        const formData = new FormData();
        formData.append("file", selectedFile, safeFilename);

        const res = await fetch("/api/admin/mtn-verification/accepted/import/preview", {
          method: "POST",
          body: formData,
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error ?? jsonErr.message ?? "Failed to parse file");
      }

      // If direct import is requested, immediately trigger confirm
      if (directImport) {
        if (data.validCount === 0) {
          throw new Error("No valid numbers found in the file to import");
        }
        setImporting(true);
        setLoading(false);

        const isCsv = selectedFile.name.toLowerCase().endsWith(".csv");
        const confirmRes = await fetch("/api/admin/mtn-verification/accepted/import/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: data.sessionId,
            source: isCsv ? "IMPORT_CSV" : "IMPORT_TXT",
          }),
        });
        const confirmData = await confirmRes.json();
        if (!confirmRes.ok) throw new Error(confirmData.error ?? "Direct import failed");

        const portedMsg = confirmData.portedCount ? ` (including ${confirmData.portedCount.toLocaleString()} ported numbers)` : "";
        const speed = confirmData.elapsedMs ? ` in ${(confirmData.elapsedMs / 1000).toFixed(1)}s` : "";
        toast(`Successfully imported ${confirmData.imported.toLocaleString()} MTN numbers${portedMsg}${speed}!`, "success");
        onSuccess();
        handleClose();
        return;
      }

      setPreview(data);
    } catch (err: any) {
      toast(err.message ?? "Error processing file", "error");
      setFile(null);
      setPreview(null);
    } finally {
      setLoading(false);
      setImporting(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleConfirmImport = async () => {
    if (!preview || preview.validCount === 0) return;
    setImporting(true);

    try {
      const isCsv = preview.filename.toLowerCase().endsWith(".csv");
      const payload: any = {
        source: isCsv ? "IMPORT_CSV" : "IMPORT_TXT",
      };

      if (preview.sessionId) {
        payload.sessionId = preview.sessionId;
      } else if (preview.validNumbers && preview.validNumbers.length > 0) {
        payload.numbers = preview.validNumbers;
      }

      const res = await fetch("/api/admin/mtn-verification/accepted/import/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed");

      const portedMsg = data.portedCount ? ` (including ${data.portedCount.toLocaleString()} ported numbers)` : "";
      const speedMsg = data.elapsedMs ? ` in ${(data.elapsedMs / 1000).toFixed(1)}s` : "";
      toast(`Successfully imported ${data.imported.toLocaleString()} MTN numbers${portedMsg}${speedMsg}!`, "success");
      onSuccess();
      handleClose();
    } catch (err: any) {
      toast(err.message ?? "Import error", "error");
    } finally {
      setImporting(false);
    }
  };

  const downloadErrorReport = () => {
    if (!preview) return;
    if (preview.sessionId) {
      window.open(`/api/admin/mtn-verification/accepted/import/errors?sessionId=${encodeURIComponent(preview.sessionId)}`, "_blank");
      return;
    }

    const lines: string[] = ["Type,Line,Raw Value,Reason"];
    (preview.invalid ?? []).forEach((item) => {
      lines.push(`"INVALID",${item.line},"${item.raw}","${item.reason}"`);
    });
    (preview.duplicates ?? []).forEach((num) => {
      lines.push(`"DUPLICATE_IN_FILE",,"${num}","Duplicate entry in upload file"`);
    });
    (preview.alreadyAccepted ?? []).forEach((num) => {
      lines.push(`"ALREADY_ACCEPTED",,"${num}","Number is already accepted in database"`);
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `import-errors-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Import Accepted MTN Numbers"
      description="Upload large TXT or CSV files containing verified MTN phone numbers (up to 250MB)."
      className="max-w-xl"
    >
      <div className="space-y-4">
        {!preview && !loading && !importing && (
          <div className="space-y-3">
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center cursor-pointer transition ${
                dragActive
                  ? "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10"
                  : "border-[#DFDBD2] hover:border-[#DFDBD2] dark:border-[#2E2D28] dark:hover:border-[#2E2D28]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
                }}
              />
              <div className="rounded-full bg-brand-50 p-3 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                Drag &amp; drop your file here, or click to browse
              </p>
              <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Supported: TXT (1 number per line) or CSV (max 250MB, handles 100k+ to millions of numbers)
              </p>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#5C5A54] dark:text-[#D4CFC5] select-none">
              <input
                type="checkbox"
                checked={directImport}
                onChange={(e) => setDirectImport(e.target.checked)}
                className="rounded border-[#DFDBD2] text-brand-600 focus:ring-brand-500 h-3.5 w-3.5"
              />
              <span className="flex items-center gap-1 font-medium">
                <Zap className="h-3.5 w-3.5 text-[#8F6700]" />
                Fast 1-Step Ingestion (Skip preview, import directly into database)
              </span>
            </label>
          </div>
        )}

        {(loading || importing) && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
            <Spinner className="h-8 w-8 text-brand-600" />
            <p className="text-sm font-medium text-[#141413] dark:text-[#F2EFE9]">
              {importing
                ? "Writing numbers into database at high speed..."
                : `Parsing & validating phone numbers in ${file?.name}...`}
            </p>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              {file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB file` : ""}
            </p>
          </div>
        )}

        {preview && !loading && !importing && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-[#F6F4EF] p-3 dark:bg-[#22221E]">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#5C5A54]" />
                <span className="text-xs font-semibold text-[#141413] dark:text-[#D4CFC5]">
                  {preview.filename}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-7"
                onClick={() => {
                  setPreview(null);
                  setFile(null);
                }}
              >
                Change File
              </Button>
            </div>

            {/* Ported Numbers Notification Banner */}
            {typeof preview.portedCount === "number" && preview.portedCount > 0 && (
              <div className="rounded-lg border border-brand-200 bg-brand-50/80 p-3.5 text-xs text-brand-950 dark:border-brand-900/50 dark:bg-brand-950/30 dark:text-brand-200">
                <div className="flex items-start gap-2.5">
                  <Zap className="h-4 w-4 mt-0.5 text-brand-600 dark:text-brand-400 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold text-brand-950 dark:text-brand-100">
                      Ported Numbers Detected ({preview.portedCount.toLocaleString()})
                    </p>
                    <p className="text-[11px] leading-relaxed text-brand-700 dark:text-brand-300">
                      {preview.portedCount.toLocaleString()} valid Ghanaian number(s) with non-MTN prefixes (Telecel / AirtelTigo) were detected. Because these numbers are ported to MTN, they are accepted and will be imported into the whitelist.
                    </p>
                    {preview.samplePorted && preview.samplePorted.length > 0 && (
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-medium text-brand-600 dark:text-brand-400">Samples:</span>
                        {preview.samplePorted.map((item) => (
                          <span
                            key={item.number}
                            className="inline-flex items-center rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brand-800 shadow-sm ring-1 ring-inset ring-brand-200 dark:bg-brand-900/60 dark:text-brand-200 dark:ring-brand-700"
                          >
                            {item.number} ({item.network})
                          </span>
                        ))}
                        {preview.portedCount > preview.samplePorted.length && (
                          <span className="text-[10px] text-brand-500 dark:text-brand-400">
                            +{preview.portedCount - preview.samplePorted.length} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Validation Breakdown */}
            <div className="rounded-lg border border-[#DFDBD2] bg-white p-4 shadow-sm dark:border-[#2E2D28] dark:bg-[#181815]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5A54]">
                Import Preview Results
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
                <div className="rounded-lg bg-[#F6F4EF] p-2.5 dark:bg-[#22221E]">
                  <p className="text-[#5C5A54]">Total Rows</p>
                  <p className="mt-0.5 text-base font-bold text-[#141413] dark:text-white">
                    {preview.totalRows.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-lg bg-forest-500/10 p-2.5 dark:bg-forest-500/10">
                  <p className="text-forest-500 dark:text-[#34966F] font-medium">Valid Numbers</p>
                  <p className="mt-0.5 text-base font-bold text-forest-500 dark:text-[#34966F]">
                    {preview.validCount.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-lg bg-brand-50 p-2.5 dark:bg-brand-500/10">
                  <p className="text-brand-700 dark:text-brand-400 font-medium">Ported Numbers</p>
                  <p className="mt-0.5 text-base font-bold text-brand-700 dark:text-brand-300">
                    {(preview.portedCount ?? 0).toLocaleString()}
                  </p>
                </div>

                <div className="rounded-lg bg-[#B8860B]/10 p-2.5 dark:bg-[#B8860B]/15">
                  <p className="text-[#7A5900] dark:text-[#E5B842] font-medium">Already Accepted</p>
                  <p className="mt-0.5 text-base font-bold text-[#7A5900] dark:text-[#E5B842]">
                    {preview.alreadyAcceptedCount.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-lg bg-[#B3261E]/10 p-2.5 dark:bg-[#B3261E]/20">
                  <p className="text-[#B3261E] dark:text-[#E05A4F] font-medium">Duplicates / Invalid</p>
                  <p className="mt-0.5 text-base font-bold text-[#B3261E] dark:text-[#E05A4F]">
                    {(preview.duplicateCount + preview.invalidCount).toLocaleString()}
                  </p>
                </div>
              </div>

              {(preview.duplicateCount > 0 || preview.alreadyAcceptedCount > 0 || preview.invalidCount > 0) && (
                <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
                  <div className="flex items-center gap-1.5 text-xs text-[#8F6700] dark:text-[#E5B842]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>
                      {preview.invalidCount.toLocaleString()} invalid, {preview.duplicateCount.toLocaleString()} duplicates, {preview.alreadyAcceptedCount.toLocaleString()} already verified
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-7"
                    onClick={downloadErrorReport}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Error Report
                  </Button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" onClick={handleClose} disabled={importing}>
                Cancel
              </Button>
              <Button
                onClick={handleConfirmImport}
                disabled={importing || preview.validCount === 0}
              >
                {importing && <Spinner className="h-4 w-4 mr-1.5" />}
                {importing
                  ? "Importing..."
                  : `Import ${preview.validCount.toLocaleString()} Valid Numbers`}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
