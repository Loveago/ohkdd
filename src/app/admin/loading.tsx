export default function AdminLoading() {
  return (
    <div className="space-y-6 p-4 sm:p-6 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
          <div className="h-4 w-60 rounded-md bg-[#EDEAE2]/70 dark:bg-[#22221E]/60" />
        </div>
        <div className="h-9 w-28 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
      </div>

      {/* Admin stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-lg border border-[#DFDBD2] bg-white p-4 dark:border-[#2E2D28] dark:bg-[#181815]"
          >
            <div className="h-3 w-16 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="mt-3 h-6 w-24 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
          </div>
        ))}
      </div>

      {/* Table skeleton */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="h-5 w-48 rounded-sm bg-[#EDEAE2] dark:bg-[#22221E]" />
        <div className="mt-5 space-y-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-11 w-full rounded-md bg-[#EDEAE2]/60 dark:bg-[#22221E]/60" />
          ))}
        </div>
      </div>
    </div>
  );
}
