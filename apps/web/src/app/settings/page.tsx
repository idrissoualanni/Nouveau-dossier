'use client'

import { useState, useEffect } from 'react'
import { Bell, Smartphone, Shield, Info, ChevronRight, Trash2, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { usePWA } from '@/hooks/use-pwa'

export default function SettingsPage() {
  const { isInstallable, isInstalled, installApp } = usePWA()
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default')

  useEffect(() => {
    if ('Notification' in window) {
      setPermissionStatus(Notification.permission)
      setNotificationsEnabled(Notification.permission === 'granted')
    }
  }, [])

  const toggleNotifications = async () => {
    if (!('Notification' in window)) return

    if (Notification.permission === 'denied') {
      alert("Les notifications sont bloquées par votre navigateur. Veuillez les activer dans les réglages du site.")
      return
    }

    const permission = await Notification.requestPermission()
    setPermissionStatus(permission)
    setNotificationsEnabled(permission === 'granted')
    
    if (permission === 'granted') {
        // Logique de souscription au push ici plus tard
        console.log("Utilisateur abonné !")
    }
  }

  const clearCache = async () => {
    if ('caches' in window) {
        const names = await caches.keys()
        await Promise.all(names.map(name => caches.delete(name)))
        alert("Cache vidé avec succès. L'application va redémarrer.")
        window.location.reload()
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-20 pb-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Paramètres</h1>
          <p className="text-slate-400">Gérez vos préférences et votre expérience d'application.</p>
        </div>

        {/* Section Notifications */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary">
            <Bell className="w-5 h-5" />
            <h2 className="text-sm font-bold uppercase tracking-wider">Notifications</h2>
          </div>
          <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-6 flex items-center justify-between">
            <div>
              <p className="text-white font-bold">Notifications Push</p>
              <p className="text-sm text-slate-400">Recevoir des alertes pour les nouveaux messages et activités.</p>
            </div>
            <Switch 
              checked={notificationsEnabled} 
              onCheckedChange={toggleNotifications}
            />
          </div>
        </section>

        {/* Section Application */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary">
            <Smartphone className="w-5 h-5" />
            <h2 className="text-sm font-bold uppercase tracking-wider">Application PWA</h2>
          </div>
          <div className="bg-slate-900/50 border border-white/5 rounded-3xl overflow-hidden">
             {isInstallable && !isInstalled && (
                <button 
                    onClick={installApp}
                    className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-colors border-b border-white/5 text-left"
                >
                    <div>
                        <p className="text-white font-bold">Installer l'application</p>
                        <p className="text-sm text-slate-400">Ajouter Campus Connect à votre écran d'accueil.</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-600" />
                </button>
             )}
             
             <button 
                onClick={clearCache}
                className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-colors text-left"
             >
                <div>
                    <p className="text-red-400 font-bold">Vider le cache</p>
                    <p className="text-sm text-slate-400">Réinitialiser les données locales de l'application.</p>
                </div>
                <Trash2 className="w-5 h-5 text-red-400/50" />
             </button>
          </div>
        </section>

        {/* Section Info */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary">
            <Info className="w-5 h-5" />
            <h2 className="text-sm font-bold uppercase tracking-wider">À propos</h2>
          </div>
          <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-6 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Version</span>
              <span className="text-white font-mono">1.0.4-stable</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Statut du Service Worker</span>
              <span className="text-green-400 font-bold">Activé</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
