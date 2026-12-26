"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  Megaphone,
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowRight,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/lib/types";

interface NotificationCenterProps {
  user: AuthUser;
  admin?: boolean;
  announcement?: string | null;
  className?: string;
}

interface ServerNotification {
  id: string;
  userId?: string | null;
  targetRole?: string | null;
  type: string; // "INFO" | "SUCCESS" | "WARNING" | "DANGER" | "SYSTEM"
  title: string;
  message: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

export function NotificationCenter({
  admin,
  announcement,
  className,
}: NotificationCenterProps) {
  const [open, setOpen] = React.useState(false);
  const [dbNotifications, setDbNotifications] = React.useState<ServerNotification[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [currentAnnouncement, setCurrentAnnouncement] = React.useState<string | null>(announcement ?? null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setCurrentAnnouncement(announcement ?? null);
  }, [announcement]);

  const fetchNotifications = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?limit=30", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setDbNotifications(data.notifications || []);
        setUnreadCount(typeof data.unreadCount === "number" ? data.unreadCount : 0);
        if (data.announcement !== undefined) {
          setCurrentAnnouncement(data.announcement);
          window.dispatchEvent(
            new CustomEvent("site-announcement-update", {
              detail: { announcement: data.announcement },
            })
          );
        }
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    const onFocus = () => fetchNotifications();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchNotifications]);

  const markAsRead = async (id: string) => {
    try {
      setDbNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      setDbNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
    } catch {
      // ignore
    }
  };

  const dismiss = async (id: string) => {
    try {
      setDbNotifications((prev) => prev.filter((n) => n.id !== id));
      await fetch(`/api/notifications?id=${id}`, {
        method: "DELETE",
      });
    } catch {
      // ignore
    }
  };

  React.useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffMins = Math.floor(diffMs / (60 * 1000));
      if (diffMins < 1) return "now";
      if (diffMins < 60) return `${diffMins}m`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d`;
    } catch {
      return "—";
    }
  };

  return (
    <div ref={containerRef} className={cn("relative inline-block text-left", className)}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open notifications"
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-md border transition-colors outline-none cursor-pointer",
          open
            ? "border-[#C84B2A] bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C] dark:bg-[#E2603C]/15 dark:text-[#E2603C]"
            : "border-[#DFDBD2] bg-[#F6F4EF] text-[#5C5A54] hover:border-[#C84B2A]/50 hover:text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
        )}
      >
        {unreadCount > 0 ? (
          <BellRing className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
        ) : (
          <Bell className="h-4 w-4" strokeWidth={1.75} />
        )}

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-sm bg-[#C84B2A] px-1 font-mono text-[9px] font-semibold tabular-nums text-white dark:bg-[#E2603C] dark:text-[#10100E]">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white p-4 dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815] shadow-md z-50">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#DFDBD2] bg-[#F6F4EF] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
                <Bell className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="font-display text-xs font-bold text-[#141413] dark:text-[#F2EFE9]">
                  Notifications
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
                  {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#C84B2A] hover:underline dark:text-[#E2603C] cursor-pointer"
                >
                  <CheckCheck className="h-3 w-3" strokeWidth={1.75} />
                  <span>Read all</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="rounded-sm p-1 text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Broadcast Notice */}
          {currentAnnouncement && currentAnnouncement.trim() && (
            <div className="mt-3 rounded-md border border-[#B8860B]/40 border-l-2 border-l-[#B8860B] bg-[#F6F4EF] p-2.5 text-xs text-[#141413] dark:bg-[#22221E] dark:text-[#F2EFE9] flex items-start gap-2">
              <Megaphone className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#D4A017] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[9px] font-semibold uppercase tracking-widest text-[#8A6508] dark:text-[#E6B84C]">
                  Broadcast
                </div>
                <p className="text-[11px] leading-relaxed mt-0.5 text-[#5C5A54] dark:text-[#9A968C]">
                  {currentAnnouncement}
                </p>
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div className="mt-3 max-h-80 overflow-y-auto space-y-2 pr-0.5">
            {dbNotifications.length === 0 ? (
              <div className="py-8 text-center text-xs space-y-1.5">
                <CheckCircle2 className="h-7 w-7 text-[#1F5C45]/50 dark:text-[#4A9E7D]/60 mx-auto" strokeWidth={1.5} />
                <p className="font-semibold text-[#141413] dark:text-[#F2EFE9]">No notifications</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  Queue clear
                </p>
              </div>
            ) : (
              dbNotifications.map((n) => {
                const isSuccess = n.type === "SUCCESS";
                const isWarning = n.type === "WARNING";
                const isDanger = n.type === "DANGER";

                return (
                  <div
                    key={n.id}
                    className={cn(
                      "rounded-md border p-3 text-xs transition-colors",
                      !n.read
                        ? "border-[#DFDBD2] border-l-2 border-l-[#C84B2A] bg-[#F6F4EF] dark:border-[#2E2D28] dark:border-l-[#E2603C] dark:bg-[#22221E]"
                        : "border-[#DFDBD2]/70 bg-white dark:border-[#2E2D28]/70 dark:bg-[#181815] opacity-80 hover:opacity-100"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border",
                          isSuccess
                            ? "border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4A9E7D]/30 dark:text-[#4A9E7D]"
                            : isWarning
                            ? "border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8A6508] dark:text-[#E6B84C]"
                            : isDanger
                            ? "border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]"
                            : "border-[#DFDBD2] bg-white text-[#141413] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9]"
                        )}
                      >
                        {isSuccess ? (
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        ) : isWarning || isDanger ? (
                          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
                        ) : (
                          <Megaphone className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                      </span>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
                            {n.title}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-[#5C5A54] dark:text-[#9A968C] shrink-0">
                            {formatTimeAgo(n.createdAt)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
                          {n.message}
                        </p>

                        <div className="flex items-center justify-between pt-1.5">
                          {n.link ? (
                            <Link
                              href={n.link}
                              onClick={() => {
                                markAsRead(n.id);
                                setOpen(false);
                              }}
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:underline dark:text-[#E2603C]"
                            >
                              <span>Open</span>
                              <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
                            </Link>
                          ) : (
                            <span />
                          )}

                          <div className="flex items-center gap-2">
                            {!n.read && (
                              <button
                                type="button"
                                onClick={() => markAsRead(n.id)}
                                className="font-mono text-[10px] text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9] cursor-pointer"
                              >
                                Mark read
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => dismiss(n.id)}
                              className="text-[#5C5A54] hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C] transition-colors p-0.5 cursor-pointer"
                              title="Dismiss"
                            >
                              <Trash2 className="h-3 w-3" strokeWidth={1.75} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="mt-3 border-t border-[#DFDBD2] dark:border-[#2E2D28] pt-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
            <div className="flex items-center gap-1.5 text-[#1F5C45] dark:text-[#4A9E7D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#4A9E7D]" />
              <span>Synced</span>
            </div>
            {admin && (
              <Link
                href="/admin/notifications"
                onClick={() => setOpen(false)}
                className="text-[#C84B2A] dark:text-[#E2603C] font-semibold hover:underline"
              >
                Broadcast →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
