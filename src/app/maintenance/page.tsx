import { Wrench } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] dark:bg-[#10100E] p-6 font-sans text-[#141413] dark:text-[#F2EFE9]">
      <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#B8860B] dark:border-[#2E2D28] dark:border-t-[#D4A017] bg-white dark:bg-[#181815] p-8 text-center space-y-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8A6508] dark:text-[#E6B84C]">
          <Wrench className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5A54] dark:text-[#9A968C]">
          okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> · Ghana Data Dispatch
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
          Scheduled Maintenance
        </h1>
        <p className="text-sm text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
          Our dispatch switch is undergoing scheduled maintenance. Please check back shortly.
        </p>
        <div className="pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] font-mono text-[10px] uppercase tracking-widest text-[#8A6508] dark:text-[#E6B84C]">
          Status: Offline for Upgrade
        </div>
      </div>
    </div>
  );
}
