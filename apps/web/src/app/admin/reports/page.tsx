'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Flag, Trash2, CheckCircle, AlertTriangle, Loader2, ChevronLeft, X as XIcon } from 'lucide-react'
import Link from 'next/link'
import AdminGuard from '@/components/AdminGuard'

interface Report {
  id: string
  reporter_id: string
  target_type: string
  target_id: string
  reason: string
  status: string
  created_at: string
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setReports(data as Report[])
    setLoading(false)
  }

  const resolveReport = async (reportId: string, resolution: 'resolved' | 'dismissed') => {
    const { error } = await supabase
      .from('reports')
      .update({ status: resolution })
      .eq('id', reportId)
    
    if (!error) {
      setReports(reports.map(r => r.id === reportId ? { ...r, status: resolution } : r))
    }
  }

  return (
    <AdminGuard>
      <div className="min-h-screen bg-background pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          
          <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group">
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Console Admin</span>
          </Link>

          <div className="mb-10">
            <h1 className="text-3xl font-bold text-foreground mb-2">Signalements & Modération</h1>
            <p className="text-muted-foreground">Traitez les signalements de la communauté.</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary/90 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div key={report.id} className="p-6 rounded-3xl bg-muted/30 border border-border/60 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black text-muted-foreground/50 uppercase tracking-widest">{report.target_type}</span>
                        <span className="w-1 h-1 rounded-full bg-white/10" />
                        <span className="text-[10px] text-muted-foreground">{new Date(report.created_at).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-foreground font-bold mb-1 line-clamp-1">{report.reason}</h3>
                      <p className="text-xs text-muted-foreground/70 font-mono">ID: {report.target_id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {report.status === 'pending' ? (
                      <>
                        <button 
                          onClick={() => resolveReport(report.id, 'resolved')}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-all border border-emerald-500/20"
                        >
                          <CheckCircle className="w-4 h-4" /> Résoudre
                        </button>
                        <button 
                          onClick={() => resolveReport(report.id, 'dismissed')}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/40 text-muted-foreground text-xs font-bold hover:bg-white/10 transition-all border border-border"
                        >
                          <XIcon className="w-4 h-4" /> Ignorer
                        </button>
                      </>
                    ) : (
                      <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                        report.status === 'resolved' 
                          ? 'bg-emerald-500/5 text-emerald-400/60 border-emerald-500/10' 
                          : 'bg-muted/40 text-muted-foreground/50 border-border'
                      }`}>
                        {report.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {reports.length === 0 && !loading && (
            <div className="p-20 text-center text-muted-foreground/50 italic bg-muted/20 border border-dashed border-border/60 rounded-[2rem]">
              <Flag className="w-12 h-12 mx-auto mb-4 opacity-10" />
              Sifflement du vent... Aucun signalement en attente.
            </div>
          )}
        </div>
      </div>
    </AdminGuard>
  )
}

