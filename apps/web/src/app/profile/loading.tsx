import { UserCircle, Loader2 } from 'lucide-react'

export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-[#020617] pt-16 sm:pt-28 pb-24 relative overflow-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-[10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[140px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Banner Skeleton */}
        <div className="relative h-[250px] sm:h-[350px] rounded-[2.5rem] bg-white/[0.03] border border-white/5 animate-pulse overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] to-transparent opacity-60" />
        </div>

        {/* Profile Info Overlay Skeleton */}
        <div className="max-w-5xl mx-auto px-6 sm:px-12 -mt-24 relative">
          <div className="flex flex-col lg:flex-row gap-8 items-end lg:items-center">
            
            {/* Avatar Skeleton */}
            <div className="p-1.5 rounded-[3rem] bg-[#020617] border border-white/5 inline-block shadow-2xl relative z-10 animate-pulse">
              <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[2.8rem] bg-white/5 border-[4px] border-[#020617] flex items-center justify-center">
                <UserCircle className="w-12 h-12 text-white/5" />
              </div>
            </div>

            {/* Info Container Skeleton */}
            <div className="flex-1 w-full bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6 animate-pulse">
              <div className="text-center sm:text-left space-y-3 flex-1">
                <div className="h-8 w-40 bg-white/10 rounded-lg mx-auto sm:mx-0" />
                <div className="h-4 w-24 bg-white/5 rounded-md mx-auto sm:mx-0" />
                <div className="flex gap-2 justify-center sm:justify-start pt-2">
                  <div className="h-6 w-20 bg-white/5 rounded-lg" />
                  <div className="h-6 w-20 bg-white/5 rounded-lg" />
                </div>
              </div>

              <div className="flex items-center gap-6 px-6 py-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-12 h-8 bg-white/5 rounded-md" />
                <div className="w-[1px] h-6 bg-white/10" />
                <div className="w-12 h-8 bg-white/5 rounded-md" />
              </div>
            </div>
          </div>

          {/* Bio Skeleton */}
          <div className="mt-10 px-4 sm:px-8 space-y-3 animate-pulse">
            <div className="h-4 w-full max-w-2xl bg-white/5 rounded-md" />
            <div className="h-4 w-2/3 bg-white/5 rounded-md" />
          </div>

          {/* Tabs Skeleton */}
          <div className="mt-12 flex gap-8 border-b border-white/5 px-4 sm:px-8 overflow-hidden">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="pb-4 h-4 w-16 bg-white/5 rounded-md animate-pulse" />
            ))}
          </div>

          {/* Centered Spinner (Standard Loading Part) */}
          <div className="py-24 flex flex-col items-center justify-center gap-4 text-white/10 animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Synchronisation...</span>
          </div>
        </div>
      </div>
    </div>
  )
}
