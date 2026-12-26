export default function StorefrontPublicLoading() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 animate-pulse space-y-5">
      {/* Masthead skeleton */}
      <div className="rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-start gap-3">
          <div className="h-12 w-12 shrink-0 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="h-6 w-48 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="h-3 w-64 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
          </div>
        </div>
        <div className="mt-5 flex gap-2 border-t border-dashed border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
          <div className="h-8 w-28 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
          <div className="h-8 w-24 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
        </div>
      </div>

      {/* Carrier selector skeleton */}
      <div className="flex gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-9 w-24 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
        ))}
      </div>

      {/* Kiosk bundle grid skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="flex h-36 flex-col justify-between rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-3.5 dark:border-[#2E2D28] dark:bg-[#181815]"
          >
            <div className="h-3 w-16 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="mx-auto h-7 w-14 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD2] pt-2.5 dark:border-[#2E2D28]">
              <div className="h-4 w-12 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
              <div className="h-6 w-6 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
