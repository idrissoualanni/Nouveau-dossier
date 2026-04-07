import { ProjectCardSkeleton } from '@/components/ui/card-skeleton'

export default function FeedLoading() {
  return (
    <div className="min-h-screen pt-4 pb-6 px-3 sm:px-4 md:px-6">
      <div className="max-w-[1600px] mx-auto">
        <div className="h-8 w-48 bg-muted rounded-lg mb-6 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
