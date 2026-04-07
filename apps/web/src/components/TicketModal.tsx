'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { X, CheckCircle2, QrCode, Ticket, Calendar, MapPin, Loader2, Navigation, Download } from 'lucide-react'

interface TicketModalProps {
  isOpen: boolean
  onClose: () => void
  event: any
  userId: string | null
}

export default function TicketModal({ isOpen, onClose, event, userId }: TicketModalProps) {
  const [loading, setLoading] = useState(false)
  const [registration, setRegistration] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    if (isOpen && event && userId) {
      checkRegistration()
      // Initialize map after modal opens
      setTimeout(() => {
        initMap()
      }, 500)
    }
  }, [isOpen, event, userId])

  const initMap = () => {
    const mapElement = document.getElementById('event-map')
    if (!mapElement || !window.L) return
    
    const map = window.L.map('event-map').setView([14.7167, -17.4677], 13) // Default to Dakar coordinates
    
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map)

    window.L.marker([14.7167, -17.4677]).addTo(map)
      .bindPopup(event.location || 'Lieu de l\'événement')
      .openPopup()
  }

  const checkRegistration = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('event_registrations')
      .select('*')
      .eq('event_id', event.id)
      .eq('user_id', userId)
      .maybeSingle()
    
    setRegistration(data)
    setLoading(false)
  }

  const handleUpdateStatus = async (status: string) => {
    // ... logic or just use as is
  }

  const exportToICS = () => {
    const startDate = new Date(event.start_time).toISOString().replace(/-|:|\.\d+/g, '')
    const endDate = new Date(event.end_time || event.start_time).toISOString().replace(/-|:|\.\d+/g, '')
    
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${event.title}
DESCRIPTION:${event.description || ''}
LOCATION:${event.location || ''}
DTSTART:${startDate}
DTEND:${endDate}
END:VEVENT
END:VCALENDAR`

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleRegister = async () => {
    if (!userId || !event) return
    setLoading(true)
    const { data, error } = await supabase
      .from('event_registrations')
      .insert({ event_id: event.id, user_id: userId })
      .select()
      .maybeSingle()
    
    if (!error) {
      setRegistration(data)
    }
    setLoading(false)
  }

  if (!isOpen || !event) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-muted/30 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl animate-fade-in-up">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Ticket className="w-6 h-6 text-primary/90" />
            Détails de l'événement
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-muted-foreground transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          {/* Event Info */}
          <div>
            <span className="px-3 py-1 rounded-lg bg-primary/10 text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3 inline-block">
              {event.type}
            </span>
            <h3 className="text-2xl font-bold text-white mb-2">{event.title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">{event.description}</p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Calendar className="w-4 h-4 text-primary/90" />
                {new Date(event.start_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <MapPin className="w-4 h-4 text-primary/90" />
                {event.location || 'Campus Principal'}
              </div>
            </div>

            {/* Map Container */}
            <div className="mt-6 h-40 w-full rounded-2xl overflow-hidden border border-white/10 group relative">
              <div id="event-map" className="w-full h-full z-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent pointer-events-none" />
              <div className="absolute bottom-2 left-2 px-3 py-1 bg-muted/30/80 backdrop-blur-md rounded-lg border border-white/5 flex items-center gap-2">
                <Navigation className="w-3 h-3 text-blue-400" />
                <span className="text-[10px] font-bold text-muted-foreground">Itinéraire</span>
              </div>
            </div>
          </div>

          {/* Registration / Ticket Section */}
          <div className="pt-6 border-t border-white/5">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-8 h-8 text-primary/90 animate-spin" />
              </div>
            ) : registration ? (
              <div className="bg-gradient-to-br from-primary/10 to-indigo-600/10 border border-primary/20 rounded-3xl p-6 text-center">
                <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold mb-4">
                  <CheckCircle2 className="w-5 h-5" />
                  Inscription Validée
                </div>
                
                {/* Simulated QR Code Area */}
                <div className="w-40 h-40 mx-auto bg-white p-4 rounded-2xl mb-4 shadow-lg">
                   {/* In a real app, use a QR library. Here I use a visual placeholder */}
                   <div className="w-full h-full bg-slate-100 flex items-center justify-center border-2 border-slate-200 border-dashed relative overflow-hidden">
                      <QrCode className="w-full h-full text-slate-900 opacity-80" />
                   </div>
                </div>
                
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/70 mb-1">Code de validation</p>
                <p className="text-xl font-mono font-bold text-white">{registration.ticket_code?.toUpperCase()}</p>
                <div className="flex gap-4 mt-6">
                  <button 
                    onClick={exportToICS}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/5 flex items-center justify-center gap-2 text-sm"
                  >
                    <Calendar className="w-4 h-4 text-blue-400" />
                    Ajouter à l'agenda
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="p-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl border border-white/5 transition-all"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleRegister}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white font-bold text-lg hover:from-primary/90 hover:to-indigo-500 shadow-xl shadow-primary/20 transition-all active:scale-95"
              >
                Réserver mon ticket gratuit
              </button>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-6 bg-white/[0.02] text-center">
          <p className="text-xs text-muted-foreground/50">Présentez ce QR Code à l'entrée de l'événement.</p>
        </div>

      </div>
    </div>
  )
}

