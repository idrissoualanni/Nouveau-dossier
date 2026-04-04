import { Skeleton } from '@/components/ui/skeleton'

export default function ProfileIdLoading() {
  return (
    <div className="min-h-screen pt-20 pb-24 px-4 max-w-4xl mx-auto">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row gap-6 mb-8 items-center sm:items-start">
        <Skeleton className="w-24 h-24 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <Skeleton className="h-6 w-48 mx-auto sm:mx-0" />
          <Skeleton className="h-4 w-32 mx-auto sm:mx-0" />
          <Skeleton className="h-3 w-64 mx-auto sm:mx-0" />
        </div>
      </div>
      {/* Tabs skeleton */}
      <div className="flex gap-2 mb-6">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-9 w-24 rounded-xl" />)}
      </div>
      {/* Grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 space-y-3">
            <Skeleton className="aspect-video rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}
