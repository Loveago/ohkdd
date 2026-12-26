export default function DashboardLoading() {
  return (
    <div className="space-y-5 p-1 sm:p-2 animate-pulse">
      {/* Header skeleton */}
      <div className="space-y-2 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
        <div className="h-3 w-28 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
        <div className="h-7 w-52 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
      </div>

      {/* Stat ledger cards skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#DFDBD2] dark:border-[#2E2D28] dark:border-t-[#2E2D28] bg-white dark:bg-[#181815] p-4"
          >
            <div className="h-2.5 w-20 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="mt-4 h-6 w-28 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
          </div>
        ))}
      </div>

      {/* Manifest table skeleton */}
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] p-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
          <div className="h-4 w-36 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
          <div className="h-6 w-24 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
        </div>
        <div className="mt-4 space-y-2.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 w-full rounded-md bg-[#F6F4EF] dark:bg-[#22221E]" />
          ))}
        </div>
      </div>
    </div>
  );
}
