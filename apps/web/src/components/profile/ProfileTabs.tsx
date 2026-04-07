'use client'

import { type ComponentType } from 'react'
import { Rocket, FileText, HelpCircle, Calendar, Users } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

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

const TAB_CONFIG: Record<string, { label: string; icon: ComponentType<{ className?: string }> }> = {
  projects:  { label: 'Projets',    icon: Rocket     },
  documents: { label: 'Documents',  icon: FileText   },
  clubs:     { label: 'Clubs',      icon: Users      },
  agenda:    { label: 'Activite',   icon: Calendar   },
  requests:  { label: 'Demandes',   icon: HelpCircle },
}

export default function ProfileTabs({
  activeTab,
  onTabChange,
  isOwner,
  hasRequests,
  counts,
}: ProfileTabsProps) {
  const tabs = [
    { id: 'projects',  count: counts.projects  },
    { id: 'documents', count: counts.documents },
    { id: 'clubs',     count: counts.clubs     },
    { id: 'agenda',    count: null             },
    ...(isOwner && hasRequests ? [{ id: 'requests', count: counts.requests }] : []),
  ]

  return (
    <div className="sticky top-16 sm:top-20 z-30 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-background/85 backdrop-blur-xl border-b border-white/[0.05] mb-6">
      <div className="max-w-4xl mx-auto overflow-x-auto scrollbar-hide">
        {/* We drive active state ourselves via value + onValueChange */}
        <Tabs value={activeTab} onValueChange={(v: string) => onTabChange(v as TabType)}>
          <TabsList
            className={cn(
              'h-auto p-1 gap-0.5 rounded-xl w-fit min-w-max',
              'bg-muted/40 border border-white/[0.07]'
            )}
          >
            {tabs.map((tab) => {
              const config = TAB_CONFIG[tab.id]
              const Icon = config.icon
              const isActive = activeTab === tab.id

              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap h-auto',
                    'text-muted-foreground/70 hover:text-muted-foreground',
                    'data-active:bg-background data-active:text-white data-active:shadow-md data-active:shadow-black/30',
                    isActive && 'bg-white/[0.08] text-white/80'
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {config.label}
                  {tab.count !== null && tab.count > 0 && (
                    <span className={cn(
                      'ml-0.5 px-1.5 py-0.5 rounded text-[8px] font-black tabular-nums',
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white/10 text-muted-foreground/70',
                    )}>
                      {tab.count}
                    </span>
                  )}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      </div>
    </div>
  )
}
