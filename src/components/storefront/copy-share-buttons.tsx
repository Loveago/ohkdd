"use client";

import * as React from "react";
import { Check, Copy, Share2 } from "lucide-react";

/** Copy-to-clipboard (and optional WhatsApp share) for the public store link. */
export function CopyShareButtons({ url, storeName }: { url: string; storeName: string }) {
  const [copied, setCopied] = React.useState(false);
  const [fullUrl, setFullUrl] = React.useState(url);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      if (url.startsWith("/")) {
        setFullUrl(`${window.location.origin}${url}`);
      } else {
        setFullUrl(url);
      }
    }
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      // Clipboard API fallback
      const ta = document.createElement("textarea");
      ta.value = fullUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const shareText = encodeURIComponent(
    `Order data bundles instantly at ${storeName} — automated delivery on all networks: ${fullUrl}`
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-3 text-[11px] font-mono uppercase tracking-wider font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 transition-colors cursor-pointer"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#4FA685]" strokeWidth={1.75} />
        ) : (
          <Copy className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
        )}
        <span>{copied ? "Copied Link" : "Copy Link"}</span>
      </button>
      <a
        href={`https://wa.me/?text=${shareText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#1F5C45]/35 dark:border-[#4FA685]/40 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 px-3 text-[11px] font-mono uppercase tracking-wider font-medium text-[#1F5C45] dark:text-[#4FA685] hover:bg-[#1F5C45]/15 dark:hover:bg-[#4FA685]/20 transition-colors"
      >
        <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Share WhatsApp</span>
      </a>
    </div>
  );
}
