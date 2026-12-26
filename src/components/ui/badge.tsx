import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "success" | "warning" | "danger" | "info" | "muted" | "brand";

const variants: Record<Variant, string> = {
  default:
    "bg-[#EDEAE2] text-[#141413] border-[#DFDBD2] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:border-[#2E2D28]",
  success:
    "bg-[#1F5C45]/10 text-[#1F5C45] border-[#1F5C45]/25 dark:text-[#4BB58A] dark:bg-[#1F5C45]/25 dark:border-[#4BB58A]/30",
  warning:
    "bg-[#B8860B]/10 text-[#8F6808] border-[#B8860B]/30 dark:text-[#D4A62A] dark:bg-[#B8860B]/20 dark:border-[#D4A62A]/30",
  danger:
    "bg-[#B42318]/10 text-[#B42318] border-[#B42318]/25 dark:text-[#F06B5E] dark:bg-[#B42318]/25 dark:border-[#F06B5E]/30",
  info:
    "bg-[#C84B2A]/10 text-[#A93A1E] border-[#C84B2A]/25 dark:text-[#E2603C] dark:bg-[#E2603C]/15 dark:border-[#E2603C]/30",
  muted:
    "bg-[#EDEAE2] text-[#5C5A54] border-[#DFDBD2] dark:bg-[#22221E] dark:text-[#9A968C] dark:border-[#2E2D28]",
  brand:
    "bg-[#C84B2A]/10 text-[#A93A1E] border-[#C84B2A]/25 dark:text-[#E2603C] dark:bg-[#E2603C]/15 dark:border-[#E2603C]/30",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-tight transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
