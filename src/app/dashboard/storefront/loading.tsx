export default function StorefrontDashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="space-y-2 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-4">
        <div className="h-4 w-36 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
        <div className="h-7 w-56 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
        <div className="h-4 w-80 max-w-full rounded-md bg-[#EDEAE2]/70 dark:bg-[#22221E]/60" />
      </div>

      {/* Store status banner skeleton */}
      <div className="h-24 rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5" />

      {/* Grid cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5"
          >
            <div className="h-3 w-24 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
            <div className="mt-4 h-7 w-32 rounded-md bg-[#EDEAE2] dark:bg-[#22221E]" />
          </div>
        ))}
      </div>
    </div>
  );
}
