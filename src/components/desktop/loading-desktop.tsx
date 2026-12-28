import { Glass, Skeleton } from "@/components/ui";

/** Skeleton mirroring the desktop frame while the session loads. */
export function DesktopSkeleton() {
  return (
    <div
      className="flex h-dvh min-h-[600px] flex-col gap-3 p-3 sm:p-4"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading your desktop…</span>

      <Glass className="flex items-center justify-between gap-4 px-4 py-3 lg:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-36 sm:w-48" />
            <Skeleton className="h-2.5 w-24 sm:w-32" />
          </div>
        </div>
        <Skeleton className="h-14 w-40 rounded-2xl" />
        <div className="hidden items-center gap-2 sm:flex">
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </Glass>

      <div className="flex min-h-0 flex-1 gap-3">
        <div className="flex w-[84px] shrink-0 flex-col gap-3 lg:w-[96px]">
          <Glass className="flex flex-1 flex-col items-center gap-2 p-2">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="flex w-full flex-col items-center gap-2 py-2.5">
                <Skeleton className="h-5 w-5 rounded-md" />
                <Skeleton className="h-2 w-10" />
              </div>
            ))}
          </Glass>
          <Glass className="p-2">
            <Skeleton className="h-14 w-full rounded-xl" />
          </Glass>
        </div>

        <Glass className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="flex min-h-0 flex-1">
            <div className="hidden w-[264px] shrink-0 flex-col gap-2 border-r border-white/10 p-3 md:flex">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="space-y-2 rounded-xl bg-white/[0.03] p-3">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-2.5 w-16" />
                </div>
              ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-end gap-4 p-5">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex gap-3">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-2.5 w-28" />
                    <Skeleton className={item === 1 ? "h-16 w-3/4 rounded-2xl" : "h-12 w-2/3 rounded-2xl"} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Glass>
      </div>
    </div>
  );
}
