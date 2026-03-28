'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  ChevronLeft, ChevronRight, Plus, 
  MapPin, Clock, Users, BookOpen, 
  Loader2, Filter, Calendar as CalendarIcon
} from 'lucide-react'
import NewEventModal from './NewEventModal'
import TicketModal from './TicketModal'

interface Event {
  id: string
  title: string
  description: string | null
  start_date: string
  end_date: string
  location: string | null
  type: string
  club_id: string | null
}

const EVENT_TYPES = [
  { id: 'general', label: 'Général', color: 'bg-primary/90' },
  { id: 'academic', label: 'Académique', color: 'bg-emerald-500' },
  { id: 'club', label: 'Club', color: 'bg-indigo-500' },
  { id: 'social', label: 'Social', color: 'bg-amber-500' },
]

export default function CalendarClient() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('all')
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setCurrentUserId(user.id)
    })
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_date', { ascending: true })
    
    if (data) setEvents(data)
    setLoading(false)
  }

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    
    const days = []
    // Add empty slots for the first week
    for (let i = 0; i < (firstDay === 0 ? 6 : firstDay - 1); i++) {
      days.push(null)
    }
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    return days
  }

  const days = getDaysInMonth(currentDate)
  const monthName = currentDate.toLocaleString('fr-FR', { month: 'long', year: 'numeric' })

  const filteredEvents = events.filter(e => filterType === 'all' || e.type === filterType)

  const getEventsForDay = (date: Date) => {
    return filteredEvents.filter(e => {
      const start = new Date(e.start_date)
      return start.getDate() === date.getDate() && 
             start.getMonth() === date.getMonth() && 
             start.getFullYear() === date.getFullYear()
    })
  }

  const handleExportICS = () => {
    if (events.length === 0) return

    let icsContent = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//CampusConnect//NONSGML v1.0//FR\n'
    
    events.forEach(event => {
      const start = new Date(event.start_date).toISOString().replace(/-|:|\.\d+/g, '')
      const end = new Date(event.end_date || event.start_date).toISOString().replace(/-|:|\.\d+/g, '')
      
      icsContent += 'BEGIN:VEVENT\n'
      icsContent += `UID:${event.id}@campusconnect.com\n`
      icsContent += `DTSTAMP:${start}\n`
      icsContent += `DTSTART:${start}\n`
      icsContent += `DTEND:${end}\n`
      icsContent += `SUMMARY:${event.title}\n`
      icsContent += `DESCRIPTION:${event.description || ''}\n`
      icsContent += `LOCATION:${event.location || ''}\n`
      icsContent += 'END:VEVENT\n'
    })
    
    icsContent += 'END:VCALENDAR'
    
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'campus-connect-agenda.ics')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3 capitalize">
            {monthName}
          </h1>
          <p className="text-white/40 text-sm">
            Retrouvez tous les événements et rendez-vous du campus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          
          <button 
            onClick={handleExportICS}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-xl text-sm font-bold border border-white/5 transition-all"
          >
            <CalendarIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Exporter .ics</span>
          </button>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Créer</span>
          </button>

          <div className="flex bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden p-1">
            <button onClick={prevMonth} className="p-2 hover:bg-white/5 text-white/60 hover:text-white transition-all">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-xs font-bold text-white/60 hover:text-white uppercase tracking-widest border-x border-white/5">
              Aujourd'hui
            </button>
            <button onClick={nextMonth} className="p-2 hover:bg-white/5 text-white/60 hover:text-white transition-all">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none pr-10 relative cursor-pointer"
          >
            <option value="all" className="bg-slate-900">Tous les types</option>
            {EVENT_TYPES.map(t => (
              <option key={t.id} value={t.id} className="bg-slate-900">{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
          <p className="text-white/20 text-xs font-bold uppercase tracking-widest">Mise à jour du calendrier...</p>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-[1px] bg-white/5 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
            <div key={day} className="bg-slate-900/40 p-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/5">
              {day}
            </div>
          ))}
          
          {days.map((day, i) => (
            <div 
              key={i} 
              className={`min-h-[140px] bg-slate-900/60 p-3 flex flex-col gap-2 transition-colors hover:bg-white/[0.02] ${!day ? 'bg-background/20' : ''}`}
            >
              {day && (
                <>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-sm font-bold ${
                      day.toDateString() === new Date().toDateString() 
                        ? 'w-7 h-7 bg-primary text-white rounded-lg flex items-center justify-center ring-4 ring-primary/20' 
                        : 'text-white/40'
                    }`}>
                      {day.getDate()}
                    </span>
                  </div>
                  
                  <div className="space-y-1.5 overflow-y-auto max-h-[100px] scrollbar-hide">
                    {getEventsForDay(day).map(event => (
                      <div 
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className={`px-2 py-1.5 rounded-lg text-[10px] font-bold text-white transition-all cursor-pointer hover:brightness-125 hover:scale-105 active:scale-95 ${
                          EVENT_TYPES.find(t => t.id === event.type)?.color || 'bg-slate-700'
                        }`}
                        title={event.title}
                      >
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 opacity-50" />
                          <span className="truncate">{new Date(event.start_date).getHours()}:00 - {event.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <NewEventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchEvents} 
      />

      <TicketModal 
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
        userId={currentUserId}
      />
    </div>
  )
}


