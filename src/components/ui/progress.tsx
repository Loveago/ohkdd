import { cn } from "@/lib/utils";

/** Thin horizontal progress bar. `value` is clamped to 0..total. */
export function ProgressBar({
  value,
  total,
  className,
  barClassName,
}: {
  value: number;
  total: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0;
  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]",
        className
      )}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <div
        className={cn("h-full rounded-sm bg-[#C84B2A] dark:bg-[#E2603C] transition-all", barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
