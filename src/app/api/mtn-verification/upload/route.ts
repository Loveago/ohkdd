import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import {
  parseMtnNumbersFile,
  submitVerificationRequest,
} from "@/lib/mtn-verification";
import { handleRouteError, apiError } from "@/lib/api-helpers";

const MAX_NUMBERS = 50_000;
const ALLOWED_EXTS = [".txt", ".csv", ".xlsx", ".xls"];

function hasAllowedExtension(name: string): boolean {
  const lower = name.toLowerCase();
  return ALLOWED_EXTS.some((ext) => lower.endsWith(ext));
}

/**
 * Smart extractor: strips all letters and noise, pulling out candidate Ghana
 * phone digit sequences (9–12 digits, e.g. 0241234567, 233241234567, 241234567).
 */
function extractNumbersFromText(raw: string): string {
  const out: string[] = [];
  const tokens = raw.split(/[\r\n,;\t]+/);

  for (const token of tokens) {
    // Strip all letters & non-digit characters except spaces/plus to separate glued cells
    const cleaned = token.replace(/[^\d+\s]/g, " ").trim();
    if (!cleaned) continue;

    // Match individual digit sequences (handles multiple numbers per line/cell)
    const parts = cleaned.split(/\s+/);
    for (const part of parts) {
      const digits = part.replace(/\D/g, "");
      if (digits.length >= 9 && digits.length <= 13) {
        out.push(digits);
      } else if (digits.length > 13) {
        // Fallback: split concatenated 10-digit Ghana numbers if any
        const matches = digits.match(/(?:233\d{9}|0\d{9})/g);
        if (matches) out.push(...matches);
      }
    }
    if (out.length >= MAX_NUMBERS * 2) break;
  }

  return out.join("\n");
}

async function extractNumbersFromExcel(buffer: ArrayBuffer): Promise<string> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const out: string[] = [];

  for (const sheet of wb.worksheets) {
    sheet.eachRow({ includeEmpty: false }, (row) => {
      if (out.length >= MAX_NUMBERS * 2) return;
      row.eachCell({ includeEmpty: false }, (cell) => {
        if (out.length >= MAX_NUMBERS * 2) return;
        const val = cell.value;
        if (val === null || val === undefined) return;
        let str = "";
        if (typeof val === "number") {
          str = String(Math.round(val));
        } else if (typeof val === "string") {
          str = val;
        } else if (typeof val === "object" && "text" in val && val.text) {
          str = String(val.text);
        } else if (typeof val === "object" && "result" in val && val.result !== undefined) {
          str = String(val.result);
        } else {
          return;
        }
        // Smartly strip all letters and take digits only
        const digits = str.replace(/\D/g, "");
        if (digits.length >= 9 && digits.length <= 13) {
          out.push(digits);
        }
      });
    });
  }

  return out.join("\n");
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    // Rate limiting: max 5 bulk uploads per minute per user
    const rl = rateLimit(`mtn_upload:${user.id}`, 5, 60_000);
    if (!rl.allowed) {
      return apiError(429, "Too many uploads. Please wait a minute before trying again.");
    }

    const MAX_BYTES = 200 * 1024 * 1024;
    const contentType = request.headers.get("content-type") ?? "";
    let rawContent = "";
    let filename = "upload.txt";
    let isExcel = false;
    let excelBuffer: ArrayBuffer | null = null;

    if (contentType.includes("application/json")) {
      const body = await request.json();
      rawContent = String(body.content ?? "");
      filename = String(body.filename ?? "paste.txt");
    } else if (contentType.includes("multipart/form-data")) {
      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return apiError(400, "Failed to parse form data. Please upload a valid .txt, .csv, or Excel file.");
      }

      const file = formData.get("file");
      if (!file || !(file instanceof File)) {
        return apiError(400, "No file provided. Please attach a .txt, .csv, or Excel file.");
      }

      if (!hasAllowedExtension(file.name)) {
        return apiError(400, "Only .txt, .csv, .xlsx, and .xls files are supported.");
      }

      if (file.size > MAX_BYTES) {
        return apiError(413, "File is too large. Maximum allowed size is 200 MB.");
      }

      filename = file.name;
      const lowerName = filename.toLowerCase();
      if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
        isExcel = true;
        excelBuffer = await file.arrayBuffer();
      } else {
        try {
          rawContent = await file.text();
        } catch {
          return apiError(400, "Could not read the file. Ensure it is a valid UTF-8 text or CSV file.");
        }
      }
    } else {
      rawContent = await request.text();
      filename = request.headers.get("x-filename") || "paste.txt";
    }

    if (!hasAllowedExtension(filename)) {
      return apiError(400, "Only .txt, .csv, .xlsx, and .xls files are supported.");
    }

    // Smartly strip letters & extract digits only
    let cleanedContent = "";
    if (isExcel && excelBuffer) {
      try {
        cleanedContent = await extractNumbersFromExcel(excelBuffer);
      } catch {
        return apiError(400, "Could not parse Excel workbook. Try saving as .xlsx or .csv and retry.");
      }
    } else {
      cleanedContent = extractNumbersFromText(rawContent);
    }

    if (!cleanedContent.trim()) {
      return apiError(400, "No numeric phone numbers were found (letters and empty rows were excluded).");
    }

    // Parse numbers from the cleaned numeric lines (validates MTN format & deduplicates)
    const parsed = await parseMtnNumbersFile(cleanedContent, filename);

    if (parsed.validNumbers.length > MAX_NUMBERS) {
      return apiError(
        400,
        `Too many unique numbers (${parsed.validNumbers.length.toLocaleString()}). Maximum allowed is ${MAX_NUMBERS.toLocaleString()} per batch.`
      );
    }

    if (parsed.validNumbers.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No valid MTN numbers found after excluding letters and invalid entries.",
        totalRows: parsed.totalRows,
        submitted: 0,
        alreadyPending: 0,
        alreadyVerified: 0,
        failed: 0,
        invalidCount: parsed.invalidCount,
        duplicateCount: parsed.duplicateCount,
        alreadyAcceptedCount: parsed.alreadyAcceptedCount,
        errors: parsed.invalid.slice(0, 50),
      });
    }

    // Submit each valid number as a verification request in parallel batches
    let submitted = 0;
    let alreadyPending = 0;
    let alreadyVerified = 0;
    let failed = 0;
    const failedNumbers: { number: string; reason: string }[] = [];

    const BATCH_SIZE = 100;
    for (let i = 0; i < parsed.validNumbers.length; i += BATCH_SIZE) {
      const chunk = parsed.validNumbers.slice(i, i + BATCH_SIZE);
      await Promise.all(
        chunk.map(async (number) => {
          try {
            const result = await submitVerificationRequest(user.id, number, user.email);
            if (result.status === "VERIFIED") {
              alreadyVerified++;
            } else if (result.status === "ALREADY_PENDING") {
              alreadyPending++;
            } else {
              submitted++;
            }
          } catch (err: any) {
            failed++;
            failedNumbers.push({ number, reason: err.message ?? "Unknown error" });
          }
        })
      );
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${parsed.validNumbers.length.toLocaleString()} valid MTN number(s). ${submitted.toLocaleString()} submitted for verification.`,
      totalRows: parsed.totalRows,
      submitted,
      alreadyPending,
      alreadyVerified,
      failed,
      invalidCount: parsed.invalidCount,
      duplicateCount: parsed.duplicateCount,
      alreadyAcceptedCount: parsed.alreadyAcceptedCount,
      errors: [
        ...parsed.invalid.slice(0, 20),
        ...failedNumbers.slice(0, 20).map((f) => ({ raw: f.number, reason: f.reason, line: -1 })),
      ],
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
