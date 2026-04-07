export default function Loading() {
  return (
    <div className="min-h-screen pt-4 pb-6 px-3 sm:px-4 md:px-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
    </div>
  )
}
