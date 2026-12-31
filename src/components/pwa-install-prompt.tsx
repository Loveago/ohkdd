"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

type PlatformType = "chromium" | "ios" | "other";

const DISMISS_STORAGE_KEY = "okdata_pwa_prompt_dismissed_at_v1";
const SNOOZE_MS = 12 * 60 * 60 * 1000; // 12 hours before auto pop-up re-appears

function detectIos(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
  const isIpadOs =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIpadOs;
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    nav.standalone === true
  );
}

function isStorefrontContext(pathname: string | null): boolean {
  if (pathname && pathname.startsWith("/store")) return true;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  const configuredStorefront = (process.env.NEXT_PUBLIC_STOREFRONT_DOMAIN || "")
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];
  if (configuredStorefront && host === configuredStorefront) return true;
  if (host.includes("anygigz")) return true;
  return false;
}

// Shared event channel so sidebar/drawer InstallAppButton can trigger the same modal/prompt
const OPEN_INSTALL_EVENT = "okdata-pwa-open-install";

export function triggerInstallAppPrompt() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_INSTALL_EVENT));
  }
}

export function InstallAppButton({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const [installed, setInstalled] = React.useState(true);

  React.useEffect(() => {
    setInstalled(isStandaloneMode());
    const onInstalled = () => setInstalled(true);
    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  if (installed) return null;

  return (
    <button
      type="button"
      onClick={triggerInstallAppPrompt}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] transition-colors hover:bg-[#C84B2A] hover:text-white dark:border-[#E2603C]/40 dark:bg-[#E2603C]/12 dark:text-[#E2603C] dark:hover:bg-[#E2603C] dark:hover:text-white cursor-pointer",
        compact ? "px-2.5 py-1.5" : "w-full py-2",
        className
      )}
    >
      <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span>Install App</span>
    </button>
  );
}

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [hidden, setHidden] = React.useState(true);
  const [installed, setInstalled] = React.useState(false);
  const [bannerOpen, setBannerOpen] = React.useState(false);
  const [guideOpen, setGuideOpen] = React.useState(false);
  const [installing, setInstalling] = React.useState(false);
  const [platform, setPlatform] = React.useState<PlatformType>("other");
  const deferredPromptRef = React.useRef<BeforeInstallPromptEvent | null>(null);

  React.useEffect(() => {
    if (isStorefrontContext(pathname)) {
      setHidden(true);
      return;
    }

    if (isStandaloneMode()) {
      setInstalled(true);
      setHidden(true);
      return;
    }

    setHidden(false);

    // Register service worker safely
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // ignore registration errors on unsupported contexts
      });
    }

    const ios = detectIos();
    setPlatform(ios ? "ios" : "other");

    // Check snooze state for auto-popup
    let snoozed = false;
    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_STORAGE_KEY) || "0");
      if (dismissedAt && Date.now() - dismissedAt < SNOOZE_MS) {
        snoozed = true;
      }
    } catch {
      // ignore storage errors
    }

    // Show the persistent pop-up shortly after first visit
    const timer = setTimeout(() => {
      if (!snoozed && !isStandaloneMode()) {
        setBannerOpen(true);
      }
    }, 1200);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setPlatform("chromium");
      if (!snoozed && !isStandaloneMode()) {
        setBannerOpen(true);
      }
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setInstalled(true);
      setBannerOpen(false);
      setGuideOpen(false);
    };

    const handleManualOpen = () => {
      if (isStandaloneMode()) return;
      if (deferredPromptRef.current) {
        void runNativeInstall();
      } else {
        setGuideOpen(true);
        setBannerOpen(false);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener(OPEN_INSTALL_EVENT, handleManualOpen);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener(OPEN_INSTALL_EVENT, handleManualOpen);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const runNativeInstall = async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) {
      setBannerOpen(false);
      setGuideOpen(true);
      return;
    }

    setInstalling(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        deferredPromptRef.current = null;
        setInstalled(true);
        setBannerOpen(false);
        setGuideOpen(false);
      }
    } catch {
      setGuideOpen(true);
    } finally {
      setInstalling(false);
    }
  };

  const dismissBanner = () => {
    setBannerOpen(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  if (hidden || installed) return null;

  const isAuthOrLanding =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  return (
    <>
      {/* Persistent Bottom Install Pop-up Banner */}
      {bannerOpen && (
        <div
          className={cn(
            "fixed inset-x-3 sm:inset-x-auto sm:right-5 sm:w-[360px] z-[60]",
            isAuthOrLanding ? "bottom-4" : "bottom-20 lg:bottom-5"
          )}
          role="dialog"
          aria-label="Install okdata. app"
        >
          <div className="overflow-hidden rounded-lg border border-[#2E2D28] border-t-2 border-t-[#E2603C] bg-[#141413] p-4 text-[#F2EFE9] shadow-2xl">
            <div className="flex items-start gap-3">
              {/* App Icon */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#2E2D28] bg-[#181815]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon-192.png"
                  alt="okdata."
                  className="h-9 w-9 object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-[#E2603C]">
                      Browser App · Home Screen
                    </p>
                    <h3 className="font-display text-sm font-semibold text-[#F2EFE9]">
                      Install okdata<span className="text-[#E2603C]">.</span> App
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={dismissBanner}
                    aria-label="Dismiss install prompt"
                    className="rounded-sm p-1 text-[#9A968C] hover:bg-[#22221E] hover:text-[#F2EFE9] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#B5B0A6]">
                  {platform === "ios"
                    ? "Add okdata. to your iPhone/iPad home screen for fast, full-screen access."
                    : "Install okdata. on your device for instant one-tap access and faster dispatch."}
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => void runNativeInstall()}
                disabled={installing}
                className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#E2603C] px-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#C84B2A] disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{installing ? "Installing…" : "Install App"}</span>
              </button>
              <button
                type="button"
                onClick={dismissBanner}
                className="h-9 rounded-md border border-[#2E2D28] bg-[#181815] px-3 text-xs font-medium text-[#9A968C] hover:bg-[#22221E] hover:text-[#F2EFE9] cursor-pointer"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Persistent Floating Pill (stays visible when banner is snoozed) */}
      {!bannerOpen && !guideOpen && (
        <button
          type="button"
          onClick={() => {
            if (deferredPromptRef.current) {
              void runNativeInstall();
            } else {
              setBannerOpen(true);
            }
          }}
          className={cn(
            "fixed left-3 sm:left-auto sm:right-5 z-[55] inline-flex items-center gap-1.5 rounded-full border border-[#2E2D28] bg-[#141413] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#F2EFE9] shadow-lg transition-transform hover:scale-[1.03] hover:border-[#E2603C] cursor-pointer",
            isAuthOrLanding ? "bottom-4" : "bottom-[72px] lg:bottom-5"
          )}
        >
          <Smartphone className="h-3.5 w-3.5 text-[#E2603C]" strokeWidth={2} />
          <span>Install App</span>
        </button>
      )}

      {/* Step-by-Step Guide Modal (iOS Safari / Firefox / Desktop Safari) */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="How to install okdata. app"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-lg border border-[#2E2D28] border-t-2 border-t-[#E2603C] bg-[#141413] text-[#F2EFE9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#2E2D28] px-4 py-3">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon-192.png"
                  alt="okdata."
                  className="h-7 w-7 rounded-sm border border-[#2E2D28] bg-[#181815] p-0.5"
                />
                <div>
                  <h3 className="font-display text-sm font-semibold">
                    Install okdata<span className="text-[#E2603C]">.</span>
                  </h3>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-[#9A968C]">
                    {platform === "ios"
                      ? "iPhone / iPad Instructions"
                      : "Add to Home Screen"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Close"
                className="rounded-sm p-1 text-[#9A968C] hover:bg-[#22221E] hover:text-[#F2EFE9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              {platform === "ios" ? (
                <ol className="space-y-2.5">
                  <li className="flex items-start gap-2.5 rounded-md border border-[#2E2D28] bg-[#181815] p-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#E2603C]/20 font-mono text-[11px] font-bold text-[#E2603C]">
                      1
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-[#F2EFE9] flex items-center gap-1.5">
                        Tap the Share button <Share className="h-3.5 w-3.5 text-[#E2603C]" />
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9A968C]">
                        Located at the bottom (Safari) or top-right (Chrome) of your screen.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-md border border-[#2E2D28] bg-[#181815] p-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#E2603C]/20 font-mono text-[11px] font-bold text-[#E2603C]">
                      2
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-[#F2EFE9] flex items-center gap-1.5">
                        Tap &ldquo;Add to Home Screen&rdquo;{" "}
                        <PlusSquare className="h-3.5 w-3.5 text-[#E2603C]" />
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9A968C]">
                        Scroll down the share sheet menu until you see it.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-md border border-[#2E2D28] bg-[#181815] p-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#16A34A]/20 font-mono text-[11px] font-bold text-[#4ADE80]">
                      3
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-[#F2EFE9] flex items-center gap-1.5">
                        Tap &ldquo;Add&rdquo;{" "}
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" />
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9A968C]">
                        The okdata. app icon will appear right on your home screen.
                      </p>
                    </div>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5">
                  <li className="flex items-start gap-2.5 rounded-md border border-[#2E2D28] bg-[#181815] p-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#E2603C]/20 font-mono text-[11px] font-bold text-[#E2603C]">
                      1
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-[#F2EFE9] flex items-center gap-1.5">
                        Open your browser menu{" "}
                        <MoreVertical className="h-3.5 w-3.5 text-[#E2603C]" />
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9A968C]">
                        Tap the 3-dot menu (Chrome/Edge/Firefox) or Share icon (Safari).
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-md border border-[#2E2D28] bg-[#181815] p-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#E2603C]/20 font-mono text-[11px] font-bold text-[#E2603C]">
                      2
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-[#F2EFE9]">
                        Select &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9A968C]">
                        On desktop Chrome/Edge, look for the install icon in the address bar.
                      </p>
                    </div>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="w-full h-9 rounded-md bg-[#E2603C] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#C84B2A] cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
