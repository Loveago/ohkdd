"use client";

import * as React from "react";
import Link from "next/link";
import { useToast } from "@/components/toast";
import { QueueList, SendSummary, type Line } from "@/components/send/queue-list";
import { NETWORKS, formatGHS, type NetworkProvider } from "@/lib/types";
import {
  NETWORK_LABELS,
  parseOrderLine,
  normalizeTextNumbers,
  splitOrderLines,
  isHeaderLine,
  removePhoneNumbersFromRawText,
} from "@/lib/order-parse";
import { isMtnPrefix, detectNetworkNameByPrefix } from "@/lib/phone-utils";
import { cn } from "@/lib/utils";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LiveDeliverySpeedCard } from "@/components/send/live-delivery-speed-card";
import {
  HighlightedBulkEditor,
  analyzeBulkLines,
  type LineStatus,
} from "@/components/send/highlighted-bulk-editor";
import {
  AlertTriangle,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileSpreadsheet,
  FileUp,
  Loader2,
  Send,
  ShieldAlert,
  Trash2,
  UploadCloud,
  Wallet,
  CheckCircle2,
  Zap,
  Sparkles,
  Radio,
  ArrowUpRight,
  Info,
  Layers,
  HelpCircle,
} from "lucide-react";

interface Pkg {
  id: string;
  network: string;
  name: string;
  gbAmount: number;
  price: number | null;
}

interface PortedNumberItem {
  phoneNumber: string;
  detectedNetwork: string;
  gbAmount: number;
}

const DRAFT_STORAGE_KEY = "bundle_portal_send_orders_draft_v1";

export default function SendOrderPage() {
  const { toast } = useToast();
  const [packages, setPackages] = React.useState<Pkg[]>([]);
  const [submissionEnabled, setSubmissionEnabled] = React.useState(true);
  const [loading, setLoading] = React.useState(true);
  const [network, setNetwork] = React.useState<NetworkProvider>("MTN");
  const [tab, setTab] = React.useState<"paste" | "upload" | "quick">("paste");
  const [quickPhone, setQuickPhone] = React.useState("");
  const [quickGb, setQuickGb] = React.useState("");
  const [bulkText, setBulkText] = React.useState("");
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [lines, setLines] = React.useState<Line[]>([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const [userBalance, setUserBalance] = React.useState<number | null>(null);
  const [draftLoaded, setDraftLoaded] = React.useState(false);
  const [copiedBulkText, setCopiedBulkText] = React.useState(false);
  const [copiedFromModal, setCopiedFromModal] = React.useState(false);

  // Insufficient balance dialog state
  const [insufficientBalanceModal, setInsufficientBalanceModal] = React.useState<{
    needed: number;
    balance: number;
    deficit: number;
    orders: Line[];
    message?: string;
  } | null>(null);

  const fileRef = React.useRef<HTMLInputElement>(null);

  // State for confirming unverified MTN numbers
  const [pendingUnverified, setPendingUnverified] = React.useState<{
    toAdd: Line[];
    unverifiedNumbers: string[];
    verifiedItems: Line[];
    verificationEnabled: boolean;
    rawText: string | null;
    mode: "add" | "submit";
  } | null>(null);

  // State for confirming ported numbers
  const [pendingPorted, setPendingPorted] = React.useState<{
    toAdd: Line[];
    portedItems: PortedNumberItem[];
    nonPortedItems: Line[];
    rawText: string | null;
  } | null>(null);

  // State for blocked network mismatch (e.g. MTN pasted onto AT while MTN is OFF)
  const [pendingMismatchBlocked, setPendingMismatchBlocked] = React.useState<{
    blockedNumbers: Array<{ phoneNumber: string; detectedNetwork: string; gbAmount: number }>;
    cleanOrders: Line[];
    skipped: number;
    rawText: string | null;
    mode?: "add" | "submit";
  } | null>(null);

  // Live in-box verification state
  const [verificationMap, setVerificationMap] = React.useState<
    Record<string, "verified" | "unverified">
  >({});
  const [mtnVerifyEnabled, setMtnVerifyEnabled] = React.useState<boolean>(true);
  const [checkingLiveVerification, setCheckingLiveVerification] = React.useState(false);

  const fetchBalance = React.useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const d = await res.json();
        if (d.user && typeof d.user.balance === "number") {
          setUserBalance(d.user.balance);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    const onBalanceUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ balance?: number }>;
      if (customEvent.detail && typeof customEvent.detail.balance === "number") {
        setUserBalance(customEvent.detail.balance);
      } else {
        void fetchBalance();
      }
    };
    window.addEventListener("balance-update", onBalanceUpdate);
    return () => {
      window.removeEventListener("balance-update", onBalanceUpdate);
    };
  }, [fetchBalance]);

  React.useEffect(() => {
    fetch("/api/packages")
      .then((r) => r.json())
      .then((d) => {
        setPackages(d.packages ?? []);
        if (d.submissionEnabled !== undefined) {
          setSubmissionEnabled(d.submissionEnabled);
        }
        if (typeof d.userBalance === "number") {
          setUserBalance(d.userBalance);
        }
      })
      .catch(() => toast("Failed to load packages", "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compute available networks strictly from active packages (0 packages = excluded!)
  const availableNetworks = React.useMemo(() => {
    if (loading) return [];
    const present = new Set(
      packages
        .filter((p) => p.price == null || p.price > 0)
        .map((p) => p.network)
    );
    const ordered = NETWORKS.filter((n) => present.has(n)) as string[];
    const extras = Array.from(present).filter((n) => !(NETWORKS as readonly string[]).includes(n));
    return [...ordered, ...extras];
  }, [packages, loading]);

  // Safe active network resolution: always falls back to the first available network
  // if current selection is disabled or not in availableNetworks
  const activeNetwork: NetworkProvider = React.useMemo(() => {
    if (availableNetworks.length === 0) return network;
    if (availableNetworks.includes(network)) return network as NetworkProvider;
    return availableNetworks[0] as NetworkProvider;
  }, [network, availableNetworks]);

  // Restore draft from localStorage on mount
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.bulkText) {
          setBulkText(parsed.bulkText);
          setTab("paste");
        }
        if (Array.isArray(parsed.lines) && parsed.lines.length > 0) {
          setLines(parsed.lines);
        }
        if (parsed.network && NETWORKS.includes(parsed.network as NetworkProvider)) {
          setNetwork(parsed.network as NetworkProvider);
        }
      }
    } catch {
      // ignore
    }
    setDraftLoaded(true);
  }, []);

  // Save draft to localStorage when bulkText or lines changes
  React.useEffect(() => {
    if (!draftLoaded || typeof window === "undefined") return;
    try {
      if (bulkText.trim() || lines.length > 0) {
        localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ bulkText, lines, network: activeNetwork })
        );
      } else {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [bulkText, lines, activeNetwork, draftLoaded]);

  // If the selected network has no packages (disabled), synchronize state immediately!
  React.useEffect(() => {
    if (loading || !packages.length || !availableNetworks.length) return;
    if (network !== activeNetwork) {
      setNetwork(activeNetwork);
    }
  }, [packages, loading, network, activeNetwork, availableNetworks]);

  // Identify any queued orders whose network or package has been disabled by admin
  const unavailableIndices = React.useMemo(() => {
    if (loading || packages.length === 0) return new Set<number>();
    const indices = new Set<number>();
    lines.forEach((line, idx) => {
      const isNetActive = availableNetworks.includes(line.network as NetworkProvider);
      const isPkgActive = packages.some(
        (p) => p.network === line.network && p.gbAmount === line.gbAmount && (p.price == null || p.price > 0)
      );
      if (!isNetActive || !isPkgActive) {
        indices.add(idx);
      }
    });
    return indices;
  }, [lines, availableNetworks, packages, loading]);

  const removeUnavailableLines = React.useCallback(() => {
    if (unavailableIndices.size === 0) return;
    setLines((ls) => ls.filter((_, idx) => !unavailableIndices.has(idx)));
    toast(`Removed ${unavailableIndices.size} disabled/unavailable order(s)`, "info");
  }, [unavailableIndices, toast]);

  // Available base networks ("MTN" | "TELECEL" | "AIRTELTIGO") for prefix blocking
  const activeBaseNetworks = React.useMemo(() => {
    const s = new Set<string>();
    for (const n of availableNetworks) {
      const up = n.toUpperCase();
      if (up.startsWith("TELECEL")) s.add("TELECEL");
      else if (up.startsWith("AIRTELTIGO")) s.add("AIRTELTIGO");
      else s.add("MTN");
    }
    return s;
  }, [availableNetworks]);

  // Live line-by-line analysis for the highlighted box
  const analyzedLines = React.useMemo(
    () =>
      analyzeBulkLines(
        bulkText,
        packages,
        activeNetwork,
        activeBaseNetworks,
        verificationMap,
        mtnVerifyEnabled
      ),
    [bulkText, packages, activeNetwork, activeBaseNetworks, verificationMap, mtnVerifyEnabled]
  );

  // Debounced live MTN verification inside the box (chunked by 500)
  React.useEffect(() => {
    if (loading || tab !== "paste" || !activeNetwork.toUpperCase().startsWith("MTN")) {
      setCheckingLiveVerification(false);
      return;
    }

    const unchecked = Array.from(
      new Set(
        analyzedLines
          .filter((l) => l.status === "checking" && l.parsed?.phoneNumber)
          .map((l) => l.parsed!.phoneNumber)
      )
    );
    if (unchecked.length === 0) {
      setCheckingLiveVerification(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setCheckingLiveVerification(true);
      try {
        let enabled = true;
        const unverifiedSet = new Set<string>();
        for (let i = 0; i < unchecked.length; i += 500) {
          const chunk = unchecked.slice(i, i + 500);
          const res = await fetch("/api/mtn-verification/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phoneNumbers: chunk }),
          });
          if (!res.ok || cancelled) return;
          const data = await res.json();
          if (cancelled) return;
          if (data.verificationEnabled === false) enabled = false;
          for (const u of data.unverifiedNumbers ?? []) unverifiedSet.add(u);
        }
        setMtnVerifyEnabled(enabled);
        setVerificationMap((prev) => {
          const next = { ...prev };
          for (const num of unchecked) {
            next[num] = enabled && unverifiedSet.has(num) ? "unverified" : "verified";
          }
          return next;
        });
      } catch {
        // Ignore transient network errors during live check
      } finally {
        if (!cancelled) setCheckingLiveVerification(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [analyzedLines, loading, tab, activeNetwork]);

  const removeLinesByStatuses = (statuses: LineStatus[]) => {
    const statusSet = new Set(statuses);
    const removedCount = analyzedLines.filter((l) => statusSet.has(l.status)).length;
    const remaining = analyzedLines
      .filter((l) => !statusSet.has(l.status))
      .map((l) => l.raw)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    setBulkText(remaining);
    if (removedCount > 0) {
      toast(`Removed ${removedCount} line(s)`, "info");
    }
  };

  const confirmRemoveBlockedMismatch = async () => {
    if (!pendingMismatchBlocked) return;
    const modal = pendingMismatchBlocked;
    setPendingMismatchBlocked(null);

    if (modal.rawText) {
      const blockedSet = new Set(modal.blockedNumbers.map((b) => b.phoneNumber));
      setBulkText(removePhoneNumbersFromRawText(modal.rawText, blockedSet));
    }

    toast(`Removed ${modal.blockedNumbers.length} number(s) from disabled network.`, "info");
    if (modal.cleanOrders.length === 0) return;
    await runReviewAndContinue(
      modal.cleanOrders,
      modal.skipped,
      "pasted text",
      modal.rawText ?? undefined,
      modal.mode ?? "add"
    );
  };

  const checkPortedAndAdd = (items: Line[], skipped = 0) => {
    // Check for non-standard MTN prefixes (potentially ported numbers)
    const portedItems: PortedNumberItem[] = [];
    for (const item of items) {
      if (item.network === "MTN" && !isMtnPrefix(item.phoneNumber)) {
        portedItems.push({
          phoneNumber: item.phoneNumber,
          detectedNetwork: detectNetworkNameByPrefix(item.phoneNumber),
          gbAmount: item.gbAmount,
        });
      }
    }

    if (portedItems.length > 0) {
      setPendingPorted({
        toAdd: items,
        portedItems,
        nonPortedItems: items.filter(
          (item) => !(item.network === "MTN" && !isMtnPrefix(item.phoneNumber))
        ),
        rawText: null,
      });
      return;
    }

    setLines((l) => [...l, ...items]);
    toast(
      `${items.length} order(s) added${skipped > 0 ? ` — ${skipped} invalid line(s) skipped` : ""}`,
      "success"
    );
  };

  const proceedWithMtnVerification = async (
    itemsToAdd: Line[],
    skipped = 0,
    source?: string,
    rawText?: string,
    mode: "add" | "submit" = "add"
  ) => {
    const mtnItems = itemsToAdd.filter((item) => item.network === "MTN");
    if (mtnItems.length > 0) {
      try {
        const uniquePhones = Array.from(new Set(mtnItems.map((item) => item.phoneNumber)));
        const unverifiedSet = new Set<string>();
        let enabled = true;
        for (let i = 0; i < uniquePhones.length; i += 500) {
          const chunk = uniquePhones.slice(i, i + 500);
          const checkRes = await fetch("/api/mtn-verification/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phoneNumbers: chunk }),
          });
          if (!checkRes.ok) {
            const errorData = await checkRes.json().catch(() => null);
            toast(errorData?.message || "Failed to verify MTN numbers. Please try again.", "error");
            return;
          }
          const checkData = await checkRes.json();
          if (checkData.verificationEnabled === false) enabled = false;
          for (const u of checkData.unverifiedNumbers ?? []) unverifiedSet.add(u);
        }

        if (unverifiedSet.size > 0) {
          setPendingUnverified({
            toAdd: itemsToAdd,
            unverifiedNumbers: Array.from(unverifiedSet),
            verifiedItems: itemsToAdd.filter((item) => !unverifiedSet.has(item.phoneNumber)),
            verificationEnabled: enabled,
            rawText: source === "pasted text" ? (rawText ?? null) : null,
            mode,
          });
          return;
        }
      } catch {
        toast("Network error verifying MTN numbers. Please try again.", "error");
        return;
      }
    }

    if (mode === "submit") {
      await executeWithBalanceCheck(itemsToAdd);
      return;
    }

    checkPortedAndAdd(itemsToAdd, skipped);
  };

  const executeWithBalanceCheck = async (ordersToSend: Line[]) => {
    if (!ordersToSend.length) {
      toast("Add at least one order", "error");
      return;
    }
    const currentTotal = ordersToSend.reduce((s, l) => s + (l.price ?? 0), 0);
    if (userBalance !== null && userBalance < currentTotal) {
      const deficit = Math.max(0, currentTotal - userBalance);
      setInsufficientBalanceModal({
        needed: currentTotal,
        balance: userBalance,
        deficit,
        orders: ordersToSend,
        message: `Insufficient balance. You need GHS ${currentTotal.toFixed(2)} but have GHS ${userBalance.toFixed(2)}.`,
      });
      return;
    }
    await executeOrderSubmission(ordersToSend);
  };

  const runReviewAndContinue = async (
    parsed: Line[],
    skipped: number,
    source: string,
    rawText?: string,
    mode: "add" | "submit" = "add"
  ) => {
    if (!parsed.length) {
      toast(
        skipped > 0
          ? `${skipped} invalid line(s) skipped`
          : `No valid orders found in ${source}`,
        "error"
      );
      return;
    }

    // 0. Block numbers whose prefix belongs to a currently disabled network
    const blockedMismatch: Array<{ phoneNumber: string; detectedNetwork: string; gbAmount: number }> = [];
    const allowedByNetwork: Line[] = [];
    const selectedBase = activeNetwork.startsWith("TELECEL")
      ? "TELECEL"
      : activeNetwork.startsWith("AIRTELTIGO")
      ? "AIRTELTIGO"
      : "MTN";

    for (const p of parsed) {
      const detected = detectNetworkNameByPrefix(p.phoneNumber);
      const detectedKey =
        detected === "Telecel"
          ? "TELECEL"
          : detected === "AirtelTigo"
          ? "AIRTELTIGO"
          : detected === "MTN"
          ? "MTN"
          : null;
      if (
        detectedKey &&
        detectedKey !== selectedBase &&
        activeBaseNetworks.size > 0 &&
        !activeBaseNetworks.has(detectedKey)
      ) {
        blockedMismatch.push({
          phoneNumber: p.phoneNumber,
          detectedNetwork: detected,
          gbAmount: p.gbAmount,
        });
      } else {
        allowedByNetwork.push(p);
      }
    }

    if (blockedMismatch.length > 0) {
      setPendingMismatchBlocked({
        blockedNumbers: blockedMismatch,
        cleanOrders: allowedByNetwork,
        skipped,
        rawText: source === "pasted text" ? (rawText ?? null) : null,
        mode,
      });
      return;
    }

    // 1. Deduplicate within the input
    const seenNew = new Set<string>();
    const uniqueFromInput: Line[] = [];
    const duplicateItems: Line[] = [];
    let duplicatesInInput = 0;
    for (const p of allowedByNetwork) {
      if (seenNew.has(p.phoneNumber)) {
        duplicatesInInput++;
        duplicateItems.push(p);
      } else {
        seenNew.add(p.phoneNumber);
        uniqueFromInput.push(p);
      }
    }

    // 2. Deduplicate against existing queue (only in "add" mode)
    const existingPhones = mode === "add" ? new Set(lines.map((l) => l.phoneNumber)) : new Set<string>();
    const toAdd: Line[] = [];
    let duplicatesAgainstQueue = 0;
    for (const p of uniqueFromInput) {
      if (existingPhones.has(p.phoneNumber)) {
        duplicatesAgainstQueue++;
        duplicateItems.push(p);
      } else {
        toAdd.push(p);
      }
    }

    const totalDuplicates = duplicatesInInput + duplicatesAgainstQueue;
    if (totalDuplicates > 0) {
      setDuplicateModal({
        duplicates: duplicateItems,
        uniqueItems: toAdd,
        mode,
      });
      return;
    }

    if (!toAdd.length) return;

    // 3. Check for unverified MTN numbers, then submit or add
    await proceedWithMtnVerification(toAdd, skipped, source, rawText, mode);
  };

  const addParsed = async (parsed: Line[], skipped: number, source: string, rawText?: string) => {
    await runReviewAndContinue(parsed, skipped, source, rawText, "add");
  };

  const confirmUnverifiedAddition = (includeUnverified: boolean) => {
    if (!pendingUnverified) return;
    const mode = pendingUnverified.mode;
    const items = includeUnverified ? pendingUnverified.toAdd : pendingUnverified.verifiedItems;
    const unverifiedCount = pendingUnverified.unverifiedNumbers.length;
    setPendingUnverified(null);

    if (mode === "submit") {
      if (items.length > 0) {
        setLines(items);
        void executeOrderSubmission(items);
      } else {
        toast("No orders to send — unverified number(s) were removed", "info");
      }
    } else {
      if (items.length > 0) {
        if (!includeUnverified && unverifiedCount > 0) {
          toast(`${unverifiedCount} unverified number(s) removed`, "info");
        }
        checkPortedAndAdd(items, 0);
      } else {
        toast("No orders added — unverified number(s) were excluded", "info");
      }
    }
  };

  const [copiedUnverified, setCopiedUnverified] = React.useState(false);
  const [duplicateModal, setDuplicateModal] = React.useState<{
    duplicates: Line[];
    uniqueItems: Line[];
    mode?: "add" | "submit";
  } | null>(null);
  const [copiedDuplicates, setCopiedDuplicates] = React.useState(false);

  const writeToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      return true;
    } catch {
      return false;
    }
  };

  const copyUnverifiedNumbers = async () => {
    if (!pendingUnverified) return;

    const unverifiedSet = new Set(pendingUnverified.unverifiedNumbers);
    const unverifiedItems = pendingUnverified.toAdd.filter((item) =>
      unverifiedSet.has(item.phoneNumber)
    );

    const linesToFormat =
      unverifiedItems.length > 0
        ? unverifiedItems
        : pendingUnverified.unverifiedNumbers.map((num) => {
            const l = pendingUnverified.toAdd.find((item) => item.phoneNumber === num);
            return { phoneNumber: num, gbAmount: l?.gbAmount ?? "" };
          });

    const textToCopy = linesToFormat
      .map((item) => `${item.phoneNumber} ${item.gbAmount}`.trim())
      .join("\n");

    const ok = await writeToClipboard(textToCopy);
    if (ok) {
      setCopiedUnverified(true);
      toast("Copied unverified numbers to clipboard", "success");
      setTimeout(() => setCopiedUnverified(false), 2000);
    } else {
      toast("Failed to copy to clipboard", "error");
    }
  };

  const copyAndRemoveUnverified = async () => {
    if (!pendingUnverified) return;
    const unverifiedSet = new Set(pendingUnverified.unverifiedNumbers);
    const count = pendingUnverified.unverifiedNumbers.length;
    const textToCopy = pendingUnverified.unverifiedNumbers
      .map((num) => {
        const l = pendingUnverified.toAdd.find((item) => item.phoneNumber === num);
        return `${num} ${l?.gbAmount ?? ""}`.trim();
      })
      .join("\n");

    await writeToClipboard(textToCopy);

    // Also strip unverified numbers out of bulkText & queue
    if (bulkText.trim()) {
      const keptLines = bulkText.split(/\r?\n/).filter((rawLine) => {
        const digits = rawLine.replace(/\D/g, "");
        return !Array.from(unverifiedSet).some((u) => digits.includes(u) || digits.includes(u.slice(1)));
      });
      setBulkText(keptLines.join("\n"));
    }
    setLines((prev) => prev.filter((item) => !unverifiedSet.has(item.phoneNumber)));
    const verified = pendingUnverified.verifiedItems;
    const mode = pendingUnverified.mode;
    setPendingUnverified(null);

    toast(`Copied & removed ${count} unverified number(s)`, "success");
    if (mode !== "submit" && verified.length > 0) {
      checkPortedAndAdd(verified, 0);
    }
  };

  const copyDuplicates = async () => {
    if (!duplicateModal) return;
    const text = duplicateModal.duplicates
      .map((d) => `${d.phoneNumber} ${d.gbAmount}`.trim())
      .join("\n");
    const ok = await writeToClipboard(text);
    if (ok) {
      setCopiedDuplicates(true);
      toast("Copied duplicate numbers to clipboard", "success");
      setTimeout(() => setCopiedDuplicates(false), 2000);
    } else {
      toast("Failed to copy to clipboard", "error");
    }
  };

  const copyAndRemoveDuplicates = async () => {
    if (!duplicateModal) return;
    const { duplicates, uniqueItems, mode } = duplicateModal;
    const count = duplicates.length;
    const text = duplicates
      .map((d) => `${d.phoneNumber} ${d.gbAmount}`.trim())
      .join("\n");
    await writeToClipboard(text);

    // Remove duplicate lines from bulkText, keeping first occurrence of each phone number
    if (bulkText.trim()) {
      const seen = new Set<string>();
      const kept = bulkText.split(/\r?\n/).filter((rawLine) => {
        const digits = rawLine.replace(/\D/g, "");
        const match = digits.match(/(?:0\d{9}|233\d{9})/);
        if (!match) return true;
        const normalized = match[0].startsWith("233") ? "0" + match[0].slice(3) : match[0];
        if (seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      });
      setBulkText(kept.join("\n"));
    }
    setDuplicateModal(null);
    toast(`Copied & removed ${count} duplicate number(s)`, "success");
    if (uniqueItems.length > 0) {
      await proceedWithMtnVerification(uniqueItems, 0, "pasted text", bulkText, mode ?? "add");
    }
  };

  const removeDuplicatesAndContinue = async () => {
    if (!duplicateModal) return;
    const { duplicates, uniqueItems, mode } = duplicateModal;
    const count = duplicates.length;
    if (bulkText.trim()) {
      const seen = new Set<string>();
      const kept = bulkText.split(/\r?\n/).filter((rawLine) => {
        const digits = rawLine.replace(/\D/g, "");
        const match = digits.match(/(?:0\d{9}|233\d{9})/);
        if (!match) return true;
        const normalized = match[0].startsWith("233") ? "0" + match[0].slice(3) : match[0];
        if (seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      });
      setBulkText(kept.join("\n"));
    }
    setDuplicateModal(null);
    toast(`Removed ${count} duplicate(s). Checking remaining ${uniqueItems.length} order(s)...`, "info");
    if (uniqueItems.length > 0) {
      await proceedWithMtnVerification(uniqueItems, 0, "pasted text", bulkText, mode ?? "add");
    }
  };

  const cancelUnverifiedAddition = () => {
    if (pendingUnverified?.rawText) {
      setBulkText(pendingUnverified.rawText);
      toast("Order addition cancelled — input restored for review", "info");
    }
    setPendingUnverified(null);
  };

  const confirmPortedAddition = (includePorted: boolean) => {
    if (!pendingPorted) return;
    const itemsToAdd = includePorted ? pendingPorted.toAdd : pendingPorted.nonPortedItems;
    if (itemsToAdd.length > 0) {
      setLines((l) => [...l, ...itemsToAdd]);
      toast(
        includePorted
          ? `${itemsToAdd.length} order(s) added (including ported numbers)`
          : `${itemsToAdd.length} order(s) added (${pendingPorted.portedItems.length} ported number(s) excluded)`,
        "success"
      );
    } else {
      toast("No orders added — ported number(s) were excluded", "info");
    }
    setPendingPorted(null);
  };

  const cancelPortedAddition = () => {
    if (pendingPorted?.rawText) {
      setBulkText(pendingPorted.rawText);
      toast("Ported order addition cancelled — input restored for review", "info");
    }
    setPendingPorted(null);
  };

  const handleText = (text: string, source: string) => {
    const rawLines = splitOrderLines(text);
    const parsed: Line[] = [];
    let skipped = 0;
    rawLines.forEach((line) => {
      if (isHeaderLine(line)) return;
      const parsedLine = parseOrderLine(line, packages, activeNetwork);
      if (parsedLine) parsed.push(parsedLine);
      else skipped++;
    });
    addParsed(parsed, skipped, source, text);
  };

  const handleFile = async (file: File) => {
    setFileName(file.name);
    if (!/\.xlsx$/i.test(file.name)) {
      toast("Please upload an Excel (.xlsx) file — one row per order: number, then GB", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast("File is too large — maximum 5MB", "error");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/orders/parse-excel", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "Failed to read the Excel file", "error");
        return;
      }
      const rows: string[][] = json.rows ?? [];
      const parsed: Line[] = [];
      let skipped = 0;
      for (const row of rows) {
        const rawLine = row.join(",").trim();
        if (!rawLine) continue;
        const line = normalizeTextNumbers(rawLine);
        if (isHeaderLine(line)) continue;
        const parsedLine = parseOrderLine(line, packages, activeNetwork);
        if (parsedLine) parsed.push(parsedLine);
        else skipped++;
      }
      addParsed(parsed, skipped, file.name);
    } catch {
      toast("Failed to read the Excel file", "error");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const total = lines.reduce((s, l) => s + (l.price ?? 0), 0);
  const totalGb = lines.reduce((s, l) => s + l.gbAmount, 0);

  const copyBulkText = async () => {
    if (!bulkText.trim()) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(bulkText);
      } else {
        const ta = document.createElement("textarea");
        ta.value = bulkText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedBulkText(true);
      toast("Pasted text copied to clipboard", "success");
      setTimeout(() => setCopiedBulkText(false), 2000);
    } catch {
      toast("Failed to copy text", "error");
    }
  };

  const loadSampleText = () => {
    const samples = [
      "0241234567 5gb",
      "0559876543, 10",
      "0500000002 - 2.5",
      "0550000004 1GB",
    ].join("\n");
    setBulkText(samples);
    toast("Sample orders inserted into text box", "info");
  };

  const copyInsufficientBalanceOrders = async () => {
    if (!insufficientBalanceModal?.orders.length) return;
    const text = insufficientBalanceModal.orders
      .map((o) => `${o.phoneNumber} ${o.gbAmount}gb`)
      .join("\n");
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedFromModal(true);
      toast(
        `Copied ${insufficientBalanceModal.orders.length} order numbers to clipboard`,
        "success"
      );
      setTimeout(() => setCopiedFromModal(false), 2000);
    } catch {
      toast("Failed to copy numbers", "error");
    }
  };

  const executeOrderSubmission = async (ordersToSend: Line[]) => {
    if (submitting) return;
    if (!ordersToSend.length) {
      toast("Add at least one order", "error");
      return;
    }
    setSubmitting(true);
    setResult(null);
    const orderCost = ordersToSend.reduce((s, l) => s + (l.price ?? 0), 0);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orders: ordersToSend.map(({ phoneNumber, network: n, gbAmount: gb }) => ({
            phoneNumber,
            network: n,
            gbAmount: gb,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 402 || json.error?.toLowerCase().includes("insufficient balance")) {
          const currentBal = userBalance ?? 0;
          const deficit = Math.max(0, orderCost - currentBal);
          setInsufficientBalanceModal({
            needed: orderCost,
            balance: currentBal,
            deficit: deficit > 0 ? deficit : orderCost,
            orders: ordersToSend,
            message: json.error,
          });
        } else {
          toast(json.error ?? "Failed to send orders", "error");
        }
        return;
      }
      setResult(`${json.count} order(s) sent — total ${formatGHS(json.total)}. Now processing.`);
      setLines([]);
      setBulkText("");
      setFileName(null);
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {}
        if (typeof json.newBalance === "number") {
          setUserBalance(json.newBalance);
          window.dispatchEvent(
            new CustomEvent("balance-update", { detail: { balance: json.newBalance } })
          );
        } else {
          window.dispatchEvent(new Event("balance-update"));
        }
      }
      toast("Orders sent!", "success");
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async () => {
    let ordersToSubmit: Line[] = lines;
    let source = "queue";
    let skipped = 0;

    if (!ordersToSubmit.length && tab === "paste" && bulkText.trim()) {
      const rawLines = splitOrderLines(bulkText);
      const parsed: Line[] = [];
      rawLines.forEach((line) => {
        if (isHeaderLine(line)) return;
        const parsedLine = parseOrderLine(line, packages, activeNetwork);
        if (parsedLine) parsed.push(parsedLine);
        else skipped++;
      });
      ordersToSubmit = parsed;
      source = "pasted text";
    }

    if (unavailableIndices.size > 0) {
      toast(
        `Cannot dispatch: your queue contains ${unavailableIndices.size} order(s) for disabled networks or packages. Please remove them first.`,
        "error"
      );
      return;
    }

    if (!ordersToSubmit.length) {
      toast(
        skipped > 0
          ? `${skipped} invalid line(s) skipped — no valid orders to send`
          : "Add at least one order",
        "error"
      );
      return;
    }

    await runReviewAndContinue(
      ordersToSubmit,
      skipped,
      source,
      source === "pasted text" ? bulkText : undefined,
      "submit"
    );
  };

  return (
    <div className="space-y-6">
      {/* Platform Maintenance Notice */}
      {!submissionEnabled && (
        <div className="flex items-center gap-3 rounded-md border border-[#B3261E]/30 bg-[#B3261E]/10 p-4 text-sm text-[#B3261E] dark:border-[#E05A4F]/40 dark:bg-[#E05A4F]/10 dark:text-[#E05A4F]">
          <ShieldAlert className="h-5 w-5 shrink-0" strokeWidth={1.75} />
          <p>
            <strong>Number Submission Paused:</strong> Order submission has been temporarily turned
            off by the administrator. Please try again later.
          </p>
        </div>
      )}

      {/* Success Banner */}
      {result && (
        <div className="flex items-center gap-3 rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-4 py-3 text-sm font-medium text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/25 dark:text-[#52B788]">
          <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={1.75} />
          <span>{result}</span>
        </div>
      )}

      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            <span>okdata. / Unified Dispatch Workbench</span>
            <span className="inline-flex items-center gap-1 text-[#1F5C45] dark:text-[#52B788]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#52B788]" />
              Online
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
            Bulk Order Dispatch
          </h1>
        </div>

        {userBalance !== null && (
          <div className="flex items-center gap-2 self-start sm:self-auto rounded-md border border-[#DFDBD2] bg-[#FFFFFF] px-3 py-1.5 dark:border-[#2E2D28] dark:bg-[#181815]">
            <Wallet className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Balance
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
              {formatGHS(userBalance)}
            </span>
          </div>
        )}
      </div>

      {/* Compact Single-Row Carrier Selector Strip */}
      {loading ? (
        <div className="h-11 animate-pulse rounded-md border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]" />
      ) : availableNetworks.length === 0 ? (
        <div className="rounded-md border border-dashed border-[#B8860B]/40 bg-[#B8860B]/10 p-4 text-center">
          <AlertTriangle className="mx-auto h-5 w-5 text-[#B8860B] dark:text-[#E5B842]" strokeWidth={1.75} />
          <p className="mt-1 text-xs font-semibold text-[#8F6700] dark:text-[#E5B842]">
            No telecom carriers currently available.
          </p>
        </div>
      ) : (
        <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          {availableNetworks.map((n) => {
            const isSelected = activeNetwork === n;
            const isMtn = n === "MTN" || n.toUpperCase().includes("MTN");
            const isTelecel = n === "TELECEL";
            const dotCls = isSelected
              ? isMtn
                ? "bg-[#141413]"
                : "bg-white"
              : isMtn
              ? "bg-[#EAB308]"
              : isTelecel
              ? "bg-[#DC2626]"
              : "bg-[#2563EB]";
            const activeBoxCls = isMtn
              ? "bg-[#FACC15] border-[#EAB308] text-[#141413] shadow-xs"
              : isTelecel
              ? "bg-[#DC2626] border-[#B91C1C] text-white shadow-xs"
              : "bg-[#2563EB] border-[#1D4ED8] text-white shadow-xs";

            return (
              <button
                key={n}
                type="button"
                onClick={() => setNetwork(n as NetworkProvider)}
                disabled={!submissionEnabled}
                className={cn(
                  "flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-2 rounded-md border px-2 sm:px-4 py-1.5 sm:py-2 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-normal sm:tracking-wider transition-all whitespace-nowrap cursor-pointer min-w-0",
                  isSelected
                    ? activeBoxCls
                    : "border-[#DFDBD2] bg-[#FFFFFF] text-[#5C5A54] hover:border-[#141413]/40 hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] dark:hover:border-[#F2EFE9]/40 dark:hover:text-[#F2EFE9]"
                )}
              >
                <span className={cn("h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0", dotCls)} />
                <span>{NETWORK_LABELS[n] ?? n}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Side-by-Side 2-Column Unified Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 items-start">
        {/* Left Column: Tabbed Input Console + Active Queue Manifest */}
        <div className="space-y-5 min-w-0">
          {/* Input Console */}
          <div className="overflow-hidden rounded-md border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
            {/* Hairline Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFDBD2] bg-[#EDEAE2]/60 px-4 dark:border-[#2E2D28] dark:bg-[#22221E]">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    { id: "paste", label: "Paste List", icon: ClipboardPaste },
                    { id: "upload", label: "Excel / CSV", icon: FileSpreadsheet },
                    { id: "quick", label: "Quick Entry", icon: Zap },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      disabled={!submissionEnabled}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer -mb-px",
                        active
                          ? "border-[#C84B2A] dark:border-[#E2603C] text-[#141413] dark:text-[#F2EFE9]"
                          : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                Route: <strong className="text-[#141413] dark:text-[#F2EFE9]">{NETWORK_LABELS[activeNetwork] ?? activeNetwork}</strong>
              </span>
            </div>

            {/* Input Station Body */}
            <div className="p-4 sm:p-5">
              {loading ? (
                <div className="py-12 text-center space-y-2">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                  <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] font-mono">Loading packages…</p>
                </div>
              ) : !submissionEnabled ? (
                <div className="py-12 text-center text-sm text-[#5C5A54] dark:text-[#9A968C]">
                  Order submission is temporarily disabled by admin.
                </div>
              ) : tab === "quick" ? (
                /* Quick Single-Line Entry */
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-3 items-end">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                        Recipient Phone
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        placeholder="0241234567"
                        value={quickPhone}
                        onChange={(e) => setQuickPhone(e.target.value)}
                        className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-sm tabular-nums text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                        Package (GB)
                      </label>
                      <select
                        value={quickGb}
                        onChange={(e) => setQuickGb(e.target.value)}
                        className="h-10 w-full rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 font-mono text-xs text-[#141413] outline-none focus:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus:border-[#E2603C]"
                      >
                        <option value="">Select GB</option>
                        {packages
                          .filter((p) => p.network === activeNetwork)
                          .sort((a, b) => a.gbAmount - b.gbAmount)
                          .map((p) => (
                            <option key={p.id} value={String(p.gbAmount)}>
                              {p.gbAmount} GB — {p.price != null ? formatGHS(p.price) : "N/A"}
                            </option>
                          ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      disabled={!quickPhone.trim() || !quickGb || !submissionEnabled}
                      onClick={() => {
                        handleText(`${quickPhone.trim()} ${quickGb}gb`, "quick entry");
                        setQuickPhone("");
                      }}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] px-4 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <span>Add to Queue</span>
                    </button>
                  </div>
                  <p className="font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                    Quickly append individual recipients into the active {NETWORK_LABELS[activeNetwork] ?? activeNetwork} dispatch manifest.
                  </p>
                </div>
              ) : tab === "upload" ? (
                /* Excel Upload Area */
                <div className="space-y-4">
                  <div
                    onClick={() => !uploading && fileRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-3 rounded-md border border-dashed px-6 py-10 text-center transition-colors",
                      dragging
                        ? "border-[#C84B2A] bg-[#C84B2A]/10 dark:border-[#E2603C] dark:bg-[#E2603C]/10"
                        : "border-[#DFDBD2] bg-[#F6F4EF] hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#10100E] dark:hover:border-[#E2603C]",
                      uploading && "pointer-events-none opacity-60"
                    )}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#FFFFFF] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#E2603C]">
                      {uploading ? (
                        <Loader2 className="h-6 w-6 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <UploadCloud className="h-6 w-6" strokeWidth={1.75} />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                        {uploading ? (
                          "Parsing spreadsheet orders…"
                        ) : (
                          <>
                            Drag &amp; drop your Excel workbook or{" "}
                            <span className="text-[#C84B2A] dark:text-[#E2603C] underline underline-offset-2">
                              browse files
                            </span>
                          </>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-sm mx-auto">
                        Standard .xlsx spreadsheet up to 5MB. Column 1: Recipient Phone, Column 2: Data Volume (GB).
                      </p>
                    </div>

                    {fileName && (
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1F5C45] dark:border-[#52B788]/30 dark:bg-[#1F5C45]/25 dark:text-[#52B788]">
                        <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Selected: {fileName}
                      </span>
                    )}

                    <input
                      ref={fileRef}
                      type="file"
                      accept=".xlsx"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFile(f);
                        e.target.value = "";
                      }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href="/api/orders/template"
                      download="bundle-portal-order-template.xlsx"
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Download Excel Template (.xlsx)</span>
                    </a>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Target: {NETWORK_LABELS[activeNetwork]}
                    </span>
                  </div>
                </div>
              ) : (
                /* Multi-line Paste Terminal */
                <div className="space-y-3.5">
                  <HighlightedBulkEditor
                    value={bulkText}
                    onChange={setBulkText}
                    analyzed={analyzedLines}
                    disabled={!submissionEnabled}
                    checkingVerification={checkingLiveVerification}
                    onRemoveByStatuses={removeLinesByStatuses}
                    onClear={() => setBulkText("")}
                    placeholder={
                      "0240000001 1gb\n0241234567, 5\n0500000002 10gb\n0550000004 2"
                    }
                  />

                  {/* Text Toolbar Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!bulkText.trim() ? (
                        <button
                          type="button"
                          onClick={loadSampleText}
                          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 text-xs font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] transition-colors cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#E5B842]" strokeWidth={1.75} />
                          <span>Insert Sample</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={copyBulkText}
                            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 text-xs font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] transition-colors cursor-pointer"
                            title="Copy text to clipboard"
                          >
                            {copiedBulkText ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
                                <span className="text-[#1F5C45] dark:text-[#52B788]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setBulkText(normalizeTextNumbers(bulkText))}
                            className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] px-2.5 text-xs font-medium text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] transition-colors cursor-pointer"
                          >
                            Format Numbers
                          </button>
                          <button
                            type="button"
                            onClick={() => setBulkText("")}
                            className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#B3261E]/30 bg-[#B3261E]/10 px-2.5 text-xs font-medium text-[#B3261E] hover:bg-[#B3261E]/15 dark:border-[#E05A4F]/30 dark:bg-[#E05A4F]/15 dark:text-[#E05A4F] transition-colors cursor-pointer"
                            title="Clear textarea"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Clear</span>
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void submit()}
                      disabled={!bulkText.trim() || !submissionEnabled || submitting}
                      className="inline-flex h-9 items-center gap-2 rounded-md bg-[#C84B2A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>{submitting ? "Sending…" : "Send Orders Now"}</span>
                    </button>
                  </div>

                  {/* Input Syntax Guidelines */}
                  <div className="rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-[11px] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#9A968C] space-y-1">
                    <p className="flex items-center gap-1.5 font-medium text-[#141413] dark:text-[#F2EFE9]">
                      <Info className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                      Syntax: One order per row —{" "}
                      <span className="font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                        [PHONE] [GB]
                      </span>{" "}
                      (e.g. <span className="font-mono">0241234567 5gb</span> or{" "}
                      <span className="font-mono">0501234567, 10</span>)
                    </p>
                    <p className="text-[10px]">
                      Automatic deduplication filters repeat recipient numbers. Dropped leading zeroes (+233, 535...) are restored automatically.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Active Queue Ledger */}
          <QueueList
            lines={lines}
            unavailableIndices={unavailableIndices}
            onRemoveUnavailable={removeUnavailableLines}
            onRemove={(i) => setLines((ls) => ls.filter((_, j) => j !== i))}
            onClear={() => setLines([])}
          />
        </div>

        {/* Right Column: Dispatch Manifest & Live Delivery Strip */}
        <div className="space-y-4 lg:sticky lg:top-20">
          <SendSummary
            count={lines.length > 0 ? lines.length : analyzedLines.filter((l) => l.parsed && l.status !== "duplicate" && l.status !== "mismatch_blocked" && l.status !== "invalid").length}
            total={
              lines.length > 0
                ? total
                : analyzedLines
                    .filter((l) => l.parsed && l.status !== "duplicate" && l.status !== "mismatch_blocked" && l.status !== "invalid")
                    .reduce((s, l) => s + (l.parsed?.price ?? 0), 0)
            }
            totalGb={
              lines.length > 0
                ? totalGb
                : analyzedLines
                    .filter((l) => l.parsed && l.status !== "duplicate" && l.status !== "mismatch_blocked" && l.status !== "invalid")
                    .reduce((s, l) => s + (l.parsed?.gbAmount ?? 0), 0)
            }
            userBalance={userBalance}
            submitting={submitting}
            submissionEnabled={submissionEnabled}
            unavailableCount={unavailableIndices.size}
            onSubmit={submit}
          />

          {/* Live Delivery Speed Telemetry Card */}
          <LiveDeliverySpeedCard network={activeNetwork} />

          {/* Instructions & Guidelines Card */}
          <div className="rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-4 text-xs text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#9A968C] space-y-3">
            <div className="flex items-center gap-2 border-b border-[#DFDBD2] pb-2.5 dark:border-[#2E2D28] font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">
              <div className="flex h-6 w-6 items-center justify-center rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
                <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              </div>
              <h4>Bulk Dispatch Protocol</h4>
            </div>

            <ul className="space-y-2 text-[11px] leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">01</span>
                <span>
                  <strong className="text-[#141413] dark:text-[#F2EFE9]">Select Network:</strong> Pick the target carrier before queueing numbers.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">02</span>
                <span>
                  <strong className="text-[#141413] dark:text-[#F2EFE9]">Carrier Verification:</strong> Unverified MTN recipients prompt confirmation to protect your wallet.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-[#C84B2A] dark:text-[#E2603C]">03</span>
                <span>
                  <strong className="text-[#141413] dark:text-[#F2EFE9]">Deduplication Guard:</strong> Duplicate numbers are filtered automatically.
                </span>
              </li>
            </ul>

            <div className="pt-2.5 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] flex items-center justify-between font-mono text-[10px]">
              <span>okdata Gateway v2.0</span>
              <Link
                href="/dashboard/buy-now"
                className="font-semibold text-[#C84B2A] hover:underline dark:text-[#E2603C] inline-flex items-center gap-0.5"
              >
                Single Buy
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation modal for Ported numbers */}
      <Dialog
        open={!!pendingPorted}
        onClose={() => setPendingPorted(null)}
        title="Ported MTN Number Detected"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold">
                Your MTN order list contains number(s) with non-MTN prefixes:
              </p>
              <p>
                Normal MTN Ghana prefixes are:{" "}
                <span className="font-mono font-bold">024, 025, 053, 054, 055, 059</span>.
              </p>
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Detected Ported Number(s):
            </p>
            <ul className="space-y-1.5 text-xs font-mono">
              {pendingPorted?.portedItems.map((item) => (
                <li
                  key={item.phoneNumber}
                  className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 shadow-sm dark:bg-[#111c30]"
                >
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {item.phoneNumber}
                  </span>
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 font-sans text-[11px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    {item.detectedNetwork} prefix ({item.gbAmount} GB)
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            If this recipient ported their number to <strong>MTN</strong>, they will receive the bundle
            normally. If the number has NOT been ported to MTN, the order may fail.
          </p>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Do you want to proceed and add these orders to the queue?
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={cancelPortedAddition}
            >
              Cancel / Edit
            </Button>
            {pendingPorted && pendingPorted.nonPortedItems.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => confirmPortedAddition(false)}
                className="border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-600/40 dark:text-amber-300 dark:hover:bg-amber-500/10"
              >
                Skip Ported &amp; Add Remaining ({pendingPorted.nonPortedItems.length})
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => confirmPortedAddition(true)}
              className="bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] text-white"
            >
              Proceed with All ({pendingPorted?.toAdd.length ?? 0})
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Confirmation modal for Unverified numbers */}
      <Dialog
        open={!!pendingUnverified}
        onClose={() => setPendingUnverified(null)}
        title="Unverified MTN Number(s) Detected"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold">
                {pendingUnverified?.unverifiedNumbers.length} MTN number(s) have not been verified yet.
              </p>
              <p>
                {pendingUnverified?.verificationEnabled
                  ? "MTN Number Verification is currently enforced on the platform. Orders for unverified numbers cannot be placed."
                  : "These numbers are not on the verified MTN list. You can remove them or proceed anyway (they will be logged for review)."}
              </p>
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Unverified Number(s) ({pendingUnverified?.unverifiedNumbers.length}):
            </p>
            <ul className="space-y-1.5 text-xs font-mono">
              {pendingUnverified?.unverifiedNumbers.map((num) => {
                const line = pendingUnverified.toAdd.find((l) => l.phoneNumber === num);
                return (
                  <li
                    key={num}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 shadow-sm dark:bg-[#111c30]"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-100">{num}</span>
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 font-sans text-[11px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      Unverified {line ? `(${line.gbAmount} GB)` : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            You can remove these unverified numbers and proceed with the remaining verified orders.
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyUnverifiedNumbers}
              className="gap-1.5"
            >
              {copiedUnverified ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                  <span>Copy</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={copyAndRemoveUnverified}
              className="bg-[#B3261E] hover:bg-[#8E1E18] text-white gap-1.5"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy &amp; Remove Unverified</span>
            </Button>
            {pendingUnverified && pendingUnverified.verifiedItems.length > 0 && (
              <Button
                type="button"
                size="sm"
                onClick={() => confirmUnverifiedAddition(false)}
                className="bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] text-white"
              >
                Remove Unverified &amp; Proceed ({pendingUnverified.verifiedItems.length})
              </Button>
            )}
            {pendingUnverified && !pendingUnverified.verificationEnabled && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => confirmUnverifiedAddition(true)}
                className="border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-600/40 dark:text-amber-300 dark:hover:bg-amber-500/10"
              >
                Proceed with All ({pendingUnverified.toAdd.length})
              </Button>
            )}
          </div>
        </div>
      </Dialog>

      {/* Duplicate Numbers Detected Dialog */}
      <Dialog
        open={!!duplicateModal}
        onClose={() => setDuplicateModal(null)}
        title="Duplicate Number(s) Detected"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 p-3.5 text-[#7A5900] dark:border-[#E5B842]/30 dark:bg-[#B8860B]/15 dark:text-[#E5B842]">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm">
                {duplicateModal?.duplicates.length} duplicate number(s) found.
              </p>
              <p>
                Only 1 order per phone number is allowed. You can copy and remove these duplicates below.
              </p>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Duplicate Number(s) ({duplicateModal?.duplicates.length}):
            </p>
            {duplicateModal?.duplicates.map((d, idx) => (
              <div
                key={`${d.phoneNumber}-${idx}`}
                className="flex items-center justify-between rounded-sm border border-[#DFDBD2] bg-white px-3 py-2 text-xs dark:border-[#2E2D28] dark:bg-[#181815]"
              >
                <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {d.phoneNumber}
                </span>
                <span className="rounded-sm bg-[#B8860B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7A5900] dark:text-[#E5B842]">
                  Duplicate ({d.gbAmount} GB)
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyDuplicates}
              className="gap-1.5"
            >
              {copiedDuplicates ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA886]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#5C5A54]" />
                  <span>Copy</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyAndRemoveDuplicates}
              className="gap-1.5"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy &amp; Remove</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={removeDuplicatesAndContinue}
              className="bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] text-white gap-1.5"
            >
              <span>Remove Duplicates &amp; Continue ({duplicateModal?.uniqueItems.length ?? 0})</span>
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Blocked Network Mismatch Dialog (e.g. MTN number pasted onto AirtelTigo while MTN is OFF) */}
      <Dialog
        open={!!pendingMismatchBlocked}
        onClose={() => setPendingMismatchBlocked(null)}
        title="Disabled Network Number(s) Detected"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md border border-[#DC2626]/30 bg-[#DC2626]/10 p-3.5 text-[#991B1B] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5]">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm">
                {pendingMismatchBlocked?.blockedNumbers.length} number(s) belong to a network that is currently turned OFF.
              </p>
              <p>
                These numbers cannot be dispatched on another carrier while their network is disabled. Remove them to continue with the remaining orders.
              </p>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#10100E] space-y-1.5">
            {pendingMismatchBlocked?.blockedNumbers.map((item) => (
              <div
                key={item.phoneNumber}
                className="flex items-center justify-between rounded-sm border border-[#DFDBD2] bg-white px-3 py-2 text-xs dark:border-[#2E2D28] dark:bg-[#181815]"
              >
                <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                  {item.phoneNumber}
                </span>
                <span className="rounded-sm bg-[#DC2626]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
                  {item.detectedNetwork} OFF ({item.gbAmount} GB)
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPendingMismatchBlocked(null)}
            >
              Cancel / Edit
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={confirmRemoveBlockedMismatch}
              className="bg-[#DC2626] hover:bg-[#B91C1C] text-white"
            >
              Remove Blocked &amp; Continue ({pendingMismatchBlocked?.cleanOrders.length ?? 0})
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Insufficient Balance Prompt Dialog */}
      <Dialog
        open={!!insufficientBalanceModal}
        onClose={() => setInsufficientBalanceModal(null)}
        title="Insufficient Wallet Balance"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm">
                You do not have enough wallet balance to send these orders.
              </p>
              <p className="text-red-700 dark:text-red-300">
                {insufficientBalanceModal?.message || "Please top up your wallet to proceed."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-900/50">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Required</p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {formatGHS(insufficientBalanceModal?.needed ?? 0)}
              </p>
            </div>
            <div className="border-x border-slate-200 dark:border-slate-800">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Current Balance</p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {formatGHS(insufficientBalanceModal?.balance ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-red-500 dark:text-red-400">Top-Up Needed</p>
              <p className="text-sm font-bold text-red-600 dark:text-red-400">
                {formatGHS(insufficientBalanceModal?.deficit ?? 0)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <p className="font-semibold">✓ Your numbers have NOT been cleared</p>
            <p className="mt-0.5 text-emerald-700 dark:text-emerald-400">
              All {insufficientBalanceModal?.orders.length ?? 0} order(s) remain safely preserved in your queue and paste box. You can copy them below, or top up your wallet and return anytime — your orders will still be here.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyInsufficientBalanceOrders}
              className="gap-1.5"
            >
              {copiedFromModal ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied {insufficientBalanceModal?.orders.length} orders!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                  <span>Copy Numbers ({insufficientBalanceModal?.orders.length})</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInsufficientBalanceModal(null)}
            >
              Keep &amp; Close
            </Button>
            <Link href="/dashboard/billing">
              <Button
                type="button"
                size="sm"
                className="bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] text-white gap-1.5"
              >
                <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Top Up Wallet</span>
              </Button>
            </Link>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
