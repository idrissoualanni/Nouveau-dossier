'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { 
  Rocket, 
  FileText, 
  HelpCircle, 
  Calendar, 
  Users,
  LayoutGrid,
  Sparkles
} from 'lucide-react'

export type TabType = 'projects' | 'documents' | 'requests' | 'agenda' | 'clubs'

interface ProfileTabsProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
  isOwner: boolean
  hasRequests: boolean
  counts: {
    projects: number
    documents: number
    requests: number
    clubs: number
  }
}

const TAB_CONFIG: Record<string, { label: string, icon: any }> = {
  projects: { label: 'Projets', icon: Rocket },
  requests: { label: 'Entraide', icon: HelpCircle },
  documents: { label: 'Ressources', icon: FileText },
  agenda: { label: 'Agenda', icon: Calendar },
  clubs: { label: 'Clubs', icon: Users },
}

export default function ProfileTabs({
  activeTab,
  onTabChange,
  isOwner,
  hasRequests,
  counts
}: ProfileTabsProps) {
  const tabs = [
    { id: 'projects', count: counts.projects },
    { id: 'requests', count: counts.requests, show: isOwner && hasRequests },
    { id: 'documents', count: counts.documents },
    { id: 'agenda', count: null },
    { id: 'clubs', count: counts.clubs },
  ].filter(t => t.show !== false)

  return (
    <div className="relative mt-8 mb-8 border-b border-white/5 overflow-x-auto scrollbar-hide">
      <div className="flex items-center gap-8 px-4 sm:px-8 min-w-max">
        {tabs.map((tab) => {
          const config = TAB_CONFIG[tab.id] || { label: tab.id, icon: LayoutGrid }
          const Icon = config.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as TabType)}
              className={cn(
                "relative pb-4 flex items-center gap-2 transition-all duration-300 group",
                isActive ? "text-white" : "text-white/40 hover:text-white/60"
              )}
            >
              <Icon className={cn(
                "w-4 h-4 transition-transform duration-300",
                isActive ? "text-primary scale-110" : "text-current"
              )} />
              
              <div className="flex flex-col items-start pt-0.5">
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  {config.label}
                </span>
                {tab.count !== null && (
                  <span className={cn(
                    "text-[8px] font-bold tracking-widest opacity-50",
                    isActive ? "text-primary" : ""
                  )}>
                    {tab.count}
                  </span>
                )}
              </div>

              {/* Active Indicator Line */}
              <div className={cn(
                "absolute bottom-0 left-0 right-0 h-0.5 bg-primary transition-all duration-300 origin-left",
                isActive ? "scale-x-100 opacity-100 shadow-[0_0_12px_rgba(120,119,198,0.4)]" : "scale-x-0 opacity-0"
              )} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
