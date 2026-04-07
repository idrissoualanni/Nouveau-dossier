'use client'

import React from 'react'
import { CheckCircle2, XCircle, MessageCircle, MoreVertical } from 'lucide-react'

interface HelpRequest {
  id: string
  project_id: string
  from_user_id: string
  message: string
  status: string
  projects: { title: string }
  users: { 
    full_name: string
    avatar_url: string | null
    major: string | null
  }
}

interface ProfileRequestsProps {
  requests: HelpRequest[]
  onAction: (id: string, action: 'accepted' | 'rejected') => void
}

export default function ProfileRequests({ requests, onAction }: ProfileRequestsProps) {
  if (requests.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center px-4 rounded-[3rem] border-2 border-dashed border-white/5 bg-white/[0.01]">
        <h3 className="text-lg font-black text-white/10 uppercase tracking-[0.2em]">Aucune demande en attente</h3>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="px-2 mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-tight">
          Demandes d'Entraide
          <span className="ml-3 text-sm text-muted-foreground/50 font-bold">({requests.length})</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {requests.map((req) => (
          <div 
            key={req.id} 
            className="p-6 rounded-[2.5rem] bg-blue-500/5 border border-indigo-500/10 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-indigo-500/30 transition-all shadow-xl shadow-indigo-500/5"
          >
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-white shadow-xl shadow-indigo-500/20 overflow-hidden shrink-0">
                {req.users.avatar_url ? (
                  <img src={req.users.avatar_url} className="w-full h-full object-cover" alt="Avatar" />
                ) : (
                  <span className="text-xl">{req.users.full_name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="space-y-1">
                <h4 className="font-black text-white text-lg">
                  {req.users.full_name} 
                  <span className="mx-2 text-muted-foreground/50 font-medium lowercase">souhaite aider sur</span> 
                  <span className="text-blue-400">&quot;{req.projects.title}&quot;</span>
                </h4>
                <div className="flex items-center gap-3">
                   <p className="text-sm text-muted-foreground font-medium italic">&quot;{req.message}&quot;</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-background/50 p-2 rounded-2xl border border-white/5">
              <button 
                onClick={() => onAction(req.id, 'rejected')}
                className="px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
              >
                Décliner
              </button>
              <button 
                onClick={() => onAction(req.id, 'accepted')}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-blue-500 hover:scale-105 transition-all shadow-xl shadow-indigo-600/20"
              >
                Accepter (+20 pts)
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
