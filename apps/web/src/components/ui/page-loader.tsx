import { Skeleton } from './skeleton'

export function PageLoader({ rows = 6 }: { rows?: number }) {
  return (
    <div className="min-h-screen pt-20 pb-24 px-4 md:px-6 max-w-7xl mx-auto space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-start gap-4 p-4 bg-white/[0.02] rounded-2xl border border-white/[0.05]">
          <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
