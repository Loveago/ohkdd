import * as React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  className,
}: {
  title: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border border-[#DFDBD2] bg-white p-5 transition-colors hover:border-[#C7C1B5] dark:border-[#2E2D28] dark:bg-[#181815] dark:hover:border-[#424039]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C]">
            {title}
          </p>
          <div className="mt-2 break-all font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] tabular-nums">
            {value}
          </div>
          {hint && (
            <div className="mt-2.5 flex items-center text-xs font-medium text-[#5C5A54] dark:text-[#9A968C]">
              <span className="inline-flex items-center gap-1 rounded-sm bg-[#EDEAE2] px-2 py-0.5 font-mono text-[11px] font-medium text-[#5C5A54] dark:bg-[#22221E] dark:text-[#9A968C]">
                {hint}
              </span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#E2603C]">
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-6 py-14 text-center dark:border-[#2E2D28] dark:bg-[#181815]/60">
      {Icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <p className="font-display text-base font-bold text-[#141413] dark:text-[#F2EFE9]">{title}</p>
      {description && (
        <p className="max-w-sm text-xs sm:text-sm leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
          {description}
        </p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#141413] dark:text-[#F2EFE9]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#5C5A54] dark:text-[#9A968C]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
