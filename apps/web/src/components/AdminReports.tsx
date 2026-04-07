'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Flag, Trash2, ShieldAlert, Loader2, AlertTriangle, CheckCircle, ExternalLink, User, XCircle } from 'lucide-react'
import Link from 'next/link'

interface Report {
  id: string
  reporter_id: string
  reported_item_id: string
  reported_item_type: 'project' | 'listing' | 'user'
  reason: string
  status: 'pending' | 'resolved' | 'dismissed'
  created_at: string
  reporter: { full_name: string }
}

export default function AdminReports() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        reporter:users!reporter_id(full_name)
      `)
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching reports:', error)
    else setReports(data as unknown as Report[])
    setLoading(false)
  }

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    setUpdating(reportId)
    const { error } = await supabase
      .from('reports')
      .update({ status: newStatus })
      .eq('id', reportId)
    
    if (error) {
      alert('Erreur lors du traitement du signalement.')
    } else {
      setReports(reports.map(r => r.id === reportId ? { ...r, status: newStatus as any } : r))
    }
    setUpdating(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-red-500/10 border-red-500/20 text-red-400'
      case 'resolved': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
      default: return 'bg-white/5 border-white/10 text-muted-foreground'
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Centre de Modération</h1>
          <p className="text-muted-foreground text-sm">Gérez les signalements de contenu et assurez la sécurité de la communauté.</p>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-3xl bg-red-500/5 border border-red-500/10">
           <AlertTriangle className="w-5 h-5 text-red-500" />
           <div className="text-xs font-bold text-red-200 uppercase tracking-widest">
             {reports.filter(r => r.status === 'pending').length} Signalements à traiter
           </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-red-500 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {reports.map((report) => (
            <div key={report.id} className="group bg-white/[0.02] border border-border rounded-[2rem] p-8 hover:bg-muted/40 transition-all flex flex-col md:flex-row items-start gap-8 relative overflow-hidden">
              
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${getStatusColor(report.status)}`}>
                <Flag className="w-6 h-6" />
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-lg font-bold text-white uppercase tracking-tight">Signalement : {report.reported_item_type}</h3>
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusColor(report.status)}`}>
                    {report.status}
                  </span>
                  <span className="text-[10px] text-muted-foreground/70 font-bold uppercase tracking-widest">
                    Posté le {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="p-5 rounded-2xl bg-muted/30 border border-white/5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400/80 uppercase tracking-widest">
                    <ShieldAlert className="w-4 h-4" />
                    Raison du signalement
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">
                    "{report.reason}"
                  </p>
                </div>

                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                      <User className="w-4 h-4" />
                      Signalé par : <span className="text-muted-foreground font-bold">{report.reporter?.full_name}</span>
                   </div>
                   <Link href={`/${report.reported_item_type}s/${report.reported_item_id}`} className="flex items-center gap-2 text-xs text-blue-400 font-bold hover:underline">
                      <ExternalLink className="w-4 h-4" />
                      Voir l'élément
                   </Link>
                </div>
              </div>

              <div className="w-full md:w-auto flex flex-row md:flex-col gap-2 min-w-[160px]">
                {updating === report.id ? (
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground/50 mx-auto" />
                ) : (
                  <>
                    {report.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleStatusChange(report.id, 'resolved')}
                          className="flex-1 md:w-40 flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white text-xs font-black uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/10"
                        >
                          <CheckCircle className="w-4 h-4" /> Résoudre
                        </button>
                        <button 
                          onClick={() => handleStatusChange(report.id, 'dismissed')}
                          className="flex-1 md:w-40 flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 text-muted-foreground text-xs font-black uppercase tracking-widest border border-white/10 hover:bg-white/10 hover:text-white transition-all"
                        >
                          <XCircle className="w-4 h-4" /> Ignorer
                        </button>
                      </>
                    )}
                    {report.status !== 'pending' && (
                       <button className="flex-1 md:w-40 py-3 rounded-xl bg-white/5 text-muted-foreground/50 text-xs font-black uppercase tracking-widest cursor-not-allowed">
                        Traité
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div className="text-center py-40 bg-white/[0.01] border-2 border-dashed border-white/5 rounded-[3rem]">
              <CheckCircle className="w-12 h-12 text-emerald-500/20 mx-auto mb-4" />
              <div className="text-xs font-black text-white/10 uppercase tracking-widest">
                Aucun signalement en attente
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

