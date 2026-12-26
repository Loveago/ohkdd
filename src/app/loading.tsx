export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center p-6 bg-[#F6F4EF] dark:bg-[#10100E]">
      <div className="flex flex-col items-center gap-3.5">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DFDBD2] border-t-[#C84B2A] dark:border-[#2E2D28] dark:border-t-[#E2603C]" />
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#5C5A54] dark:text-[#9A968C]">
          Loading okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
        </p>
      </div>
    </div>
  );
}
