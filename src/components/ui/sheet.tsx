"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/** Right-side drawer panel, styled consistently with the Dialog primitive. */
export function Sheet({ open, onClose, title, description, children, footer, className }: SheetProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-[#141413]/55 backdrop-blur-[2px] dark:bg-[#080807]/75"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed inset-y-0 right-0 z-10 flex w-full max-w-2xl flex-col border-l border-[#DFDBD2] bg-white shadow-sm dark:border-[#2E2D28] dark:bg-[#181815] dark:shadow-none",
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DFDBD2] p-5 dark:border-[#2E2D28]">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-base font-semibold leading-none text-[#141413] dark:text-[#F2EFE9]">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1.5 text-sm text-[#5C5A54] dark:text-[#9A968C]">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-[#5C5A54] transition-colors hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="border-t border-[#DFDBD2] p-4 dark:border-[#2E2D28]">{footer}</div>
        )}
      </div>
    </div>
  );
}
