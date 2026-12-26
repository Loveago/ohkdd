import { cn } from "@/lib/utils";

/** Masked price display — rates are shared privately with resellers. */
export function PriceMask({
  label = "per allocation",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("text-right", className)}>
      <p
        title="Rates are shared privately — contact support to confirm"
        className="font-mono text-base font-bold tracking-[0.25em] text-[#C84B2A] dark:text-[#E2603C] tabular-nums"
      >
        *****
      </p>
      <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
        {label}
      </p>
    </div>
  );
}
