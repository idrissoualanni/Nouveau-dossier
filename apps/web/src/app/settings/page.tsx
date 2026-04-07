'use client'

import { useState, useEffect } from 'react'
import { Bell, Smartphone, Info, ChevronRight, Trash2 } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { usePWA } from '@/hooks/use-pwa'
import { toast } from 'sonner'

export default function SettingsPage() {
  const { isInstallable, isInstalled, installApp } = usePWA()
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted')
    }
  }, [])

  const toggleNotifications = async () => {
    if (!('Notification' in window)) return
    if (Notification.permission === 'denied') {
      toast.error("Notifications bloquées — activez-les dans les réglages du navigateur.")
      return
    }
    const permission = await Notification.requestPermission()
    setNotificationsEnabled(permission === 'granted')
    if (permission === 'granted') toast.success("Notifications activées !")
    else toast.info("Notifications désactivées.")
  }

  const clearCache = async () => {
    if ('caches' in window) {
      const names = await caches.keys()
      await Promise.all(names.map(name => caches.delete(name)))
      toast.success("Cache vidé. Rechargement...")
      setTimeout(() => window.location.reload(), 800)
    }
  }

  const sections = [
    {
      icon: Bell,
      label: 'Notifications',
      content: (
        <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div>
            <p className="text-sm font-semibold text-white">Notifications Push</p>
            <p className="text-xs text-white/40 mt-0.5">Alertes pour messages et activités</p>
          </div>
          <Switch checked={notificationsEnabled} onCheckedChange={toggleNotifications} />
        </div>
      ),
    },
    {
      icon: Smartphone,
      label: 'Application',
      content: (
        <div className="rounded-xl border border-white/[0.06] overflow-hidden">
          {isInstallable && !isInstalled && (
            <button
              onClick={installApp}
              className="w-full flex items-center justify-between p-4 hover:bg-white/[0.04] transition-colors border-b border-white/[0.06] text-left"
            >
              <div>
                <p className="text-sm font-semibold text-white">Installer l&apos;application</p>
                <p className="text-xs text-white/40 mt-0.5">Ajouter à l&apos;écran d&apos;accueil</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/20" />
            </button>
          )}
          <button
            onClick={clearCache}
            className="w-full flex items-center justify-between p-4 hover:bg-white/[0.04] transition-colors text-left"
          >
            <div>
              <p className="text-sm font-semibold text-red-400">Vider le cache</p>
              <p className="text-xs text-white/40 mt-0.5">Réinitialiser les données locales</p>
            </div>
            <Trash2 className="w-4 h-4 text-red-400/40" />
          </button>
        </div>
      ),
    },
    {
      icon: Info,
      label: 'À propos',
      content: (
        <div className="rounded-xl border border-white/[0.06] overflow-hidden">
          {[
            { label: 'Version', value: '1.0.4-stable', mono: true },
            { label: 'Service Worker', value: 'Activé', green: true },
          ].map((row, i) => (
            <div key={row.label} className={`flex items-center justify-between px-4 py-3 text-sm ${i > 0 ? 'border-t border-white/[0.04]' : ''}`}>
              <span className="text-white/40">{row.label}</span>
              <span className={row.green ? 'text-emerald-400 font-semibold' : row.mono ? 'text-white font-mono text-xs' : 'text-white'}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-background pt-6 pb-12 px-4">
      <div className="max-w-xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Paramètres</h1>
          <p className="text-white/40 text-sm mt-1">Préférences et configuration de l&apos;application.</p>
        </div>

        {sections.map(({ icon: Icon, label, content }) => (
          <section key={label} className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon className="w-4 h-4 text-blue-400" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-white/40">{label}</h2>
            </div>
            {content}
          </section>
        ))}
      </div>
    </div>
  )
}
