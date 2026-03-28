'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, Rocket, ShoppingBag, ShieldCheck, Flag, BarChart3, Loader2, ArrowUpRight, TrendingUp, Check } from 'lucide-react'
import Link from 'next/link'
import { checkIntegrationsStatus, testResendEmail, syncAlgolia } from '@/app/actions/integrations'
import { toast } from 'sonner'
import { Card, CardContent } from "@/components/ui/card"

interface Stats {
  usersCount: number
  projectsCount: number
  clubsCount: number
  listingsCount: number
  reportsCount: number
}

export default function AdminDashboardClient() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const [apiStatus, setApiStatus] = useState({ resend: false, algolia: false, supabase: false })
  const [testingResend, setTestingResend] = useState(false)
  const [syncingAlgolia, setSyncingAlgolia] = useState(false)

  useEffect(() => {
    fetchStats()
    checkIntegrations()
  }, [])
  
  const checkIntegrations = async () => {
    const status = await checkIntegrationsStatus()
    setApiStatus(status)
  }

  const handleTestResend = async () => {
    setTestingResend(true)
    // Récupérer le mail de l'admin actuel ou utiliser un email de test fixe.
    const { data: { user } } = await supabase.auth.getUser()
    const email = user?.email || 'test@example.com'
    
    const result = await testResendEmail(email)
    if (result.success) {
      toast.success(`Email de test envoyé avec succès à ${email} !`)
    } else {
      toast.error('Erreur Resend : ' + result.error)
    }
    setTestingResend(false)
  }

  const handleSyncAlgolia = async () => {
    setSyncingAlgolia(true)
    const result = await syncAlgolia()
    if (result.success) {
      toast.success(result.message)
    } else {
      toast.error('Erreur Algolia : ' + result.error)
    }
    setSyncingAlgolia(false)
  }

  const fetchStats = async () => {
    setLoading(true)
    
    // In a real app, these would be separate counts or a single heavy query
    const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true })
    const { count: projectsCount } = await supabase.from('projects').select('*', { count: 'exact', head: true })
    const { count: clubsCount } = await supabase.from('clubs').select('*', { count: 'exact', head: true })
    const { count: listingsCount } = await supabase.from('listings').select('*', { count: 'exact', head: true })
    const { count: reportsCount } = await supabase.from('reports').select('*', { count: 'exact', head: true })

    setStats({
      usersCount: usersCount || 0,
      projectsCount: projectsCount || 0,
      clubsCount: clubsCount || 0,
      listingsCount: listingsCount || 0,
      reportsCount: reportsCount || 0
    })
    setLoading(false)
  }

  const statCards = [
    { label: 'Utilisateurs', value: stats?.usersCount, icon: <Users />, color: 'blue', link: '/admin/users' },
    { label: 'Projets', value: stats?.projectsCount, icon: <Rocket />, color: 'indigo', link: '/admin/projects' },
    { label: 'Clubs', value: stats?.clubsCount, icon: <ShieldCheck />, color: 'emerald', link: '/admin/clubs' },
    { label: 'Marketplace', value: stats?.listingsCount, icon: <ShoppingBag />, color: 'amber', link: '/admin/marketplace' },
    { label: 'Signalements', value: stats?.reportsCount, icon: <Flag />, color: 'red', link: '/admin/reports' },
  ]

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-3 text-primary font-bold tracking-widest uppercase text-xs mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Console Administration</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Bonjour, Administrateur
          </h1>
          <p className="text-white/40 mt-2">
            Supervision globale de l&apos;écosystème Campus Connect.
          </p>
        </div>
        <div className="flex items-center gap-4 p-4 rounded-3xl bg-white/[0.03] border border-white/[0.06]">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-blue-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-black text-white/20 uppercase tracking-widest">Activité Temps Réel</div>
            <div className="text-xs text-white/60 font-medium flex items-center gap-1.5">
              Monitoring activé <Check className="w-3 h-3 text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map(i => (
            <Card key={i} className="h-40 bg-white/[0.02] border-white/5 animate-pulse rounded-[2rem]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          {statCards.map((card) => (
            <Link key={card.label} href={card.link} className="group relative block transition-all duration-300">
              <Card className="p-6 bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300 overflow-hidden rounded-[2rem] border-none shadow-2xl h-full">
                <CardContent className="p-0 relative h-full">
                  {/* Background Icon */}
                  <div className="absolute -right-4 -bottom-4 w-24 h-24 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity rotate-12">
                    {card.icon}
                  </div>
                  
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-lg transition-transform group-hover:scale-110 duration-300 ${
                    card.color === 'blue' ? 'bg-primary/10 text-primary shadow-primary/5' :
                    card.color === 'indigo' ? 'bg-indigo-600/10 text-indigo-400 shadow-indigo-600/5' :
                    card.color === 'emerald' ? 'bg-emerald-600/10 text-emerald-400 shadow-emerald-600/5' :
                    card.color === 'amber' ? 'bg-amber-600/10 text-amber-400 shadow-amber-600/5' :
                    'bg-red-600/10 text-red-400 shadow-red-600/5'
                  }`}>
                    {card.icon}
                  </div>
                  
                  <div className="text-3xl font-black text-white mb-1">{card.value}</div>
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">{card.label}</div>
                    <ArrowUpRight className="w-3 h-3 text-white/10 group-hover:text-white/40 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Main Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* News Feed / Activity */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-[2.5rem] p-8">
             <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-white">Vérification des accès</h3>
                <Link href="/admin/users" className="text-xs text-blue-400 font-bold hover:underline">Gérer tout</Link>
             </div>
             <p className="text-sm text-white/40 leading-relaxed max-w-lg mb-8">
                Le système de modération permet de maintenir un campus sain. Chaque signalement doit être traité sous 24h.
             </p>
             <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <h4 className="text-sm font-bold text-amber-200">Attention requise</h4>
                </div>
                <p className="text-xs text-amber-200/40 leading-relaxed">
                  Vous avez {stats?.reportsCount} signalements en attente. Un contrôle manuel des nouveaux clubs est recommandé avant de quitter la console.
                </p>
             </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="lg:col-span-4 space-y-4">
           <h4 className="text-[10px] font-black text-white/10 uppercase tracking-[0.2em] ml-6 mb-4">Actions Rapides</h4>
           
           <Link href="/admin/clubs" className="flex items-center gap-4 p-5 rounded-3xl bg-emerald-600/10 border border-emerald-500/20 hover:bg-emerald-600/20 transition-all group">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-white">Valider les Clubs</div>
                <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">{stats?.clubsCount} demandes</div>
              </div>
           </Link>

           <Link href="/admin/companies" className="flex items-center gap-4 p-5 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600/20 transition-all group">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-white">Vérifier Entreprises</div>
                <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Action requise</div>
              </div>
           </Link>

           <Link href="/admin/reports" className="flex items-center gap-4 p-5 rounded-3xl bg-red-600/10 border border-red-500/20 hover:bg-red-600/20 transition-all group">
              <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center text-white">
                <Flag className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-white">File de Signalement</div>
                <div className="text-[10px] text-red-400 font-bold uppercase tracking-widest">{stats?.reportsCount} en attente</div>
              </div>
           </Link>

           {/* API Integrations Panel */}
           <h4 className="text-[10px] font-black text-white/10 uppercase tracking-[0.2em] ml-6 mb-4 mt-8">Intégrations API</h4>
           
           <div className="flex flex-col gap-3">
             <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    Algolia {apiStatus.algolia ? <Check className="w-3 h-3 text-emerald-400" /> : <Loader2 className="w-3 h-3 text-red-400" />}
                  </div>
                  <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest leading-tight mt-1">
                    Moteur de recherche
                  </div>
                </div>
                <button 
                  onClick={handleSyncAlgolia}
                  disabled={!apiStatus.algolia || syncingAlgolia}
                  className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                 >
                   {syncingAlgolia ? 'Sync...' : 'Synchroniser'}
                </button>
             </div>

             <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    Resend {apiStatus.resend ? <Check className="w-3 h-3 text-emerald-400" /> : <Loader2 className="w-3 h-3 text-red-400" />}
                  </div>
                  <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest leading-tight mt-1">
                    Envoi d&apos;emails
                  </div>
                </div>
                <button 
                  onClick={handleTestResend}
                  disabled={!apiStatus.resend || testingResend}
                  className="px-3 py-1.5 rounded-full bg-primary/10 text-blue-400 hover:bg-primary/20 text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50 border border-primary/20"
                 >
                   {testingResend ? 'Envoi...' : 'Tester'}
                </button>
             </div>
           </div>
        </div>
      </div>
    </div>
  )
}

