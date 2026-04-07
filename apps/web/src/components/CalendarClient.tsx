'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  ChevronLeft, ChevronRight, Plus,
  MapPin, Clock, Calendar as CalendarIcon,
  MoreHorizontal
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
  { id: 'general', label: 'Général', color: 'bg-primary' },
  { id: 'academic', label: 'Académique', color: 'bg-emerald-500' },
  { id: 'club', label: 'Club', color: 'bg-blue-500' },
  { id: 'social', label: 'Social', color: 'bg-amber-500' },
]

export default function CalendarClient() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)
  
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
        const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
        
        // Check if user is owner of any club
        const { data: clubs } = await supabase.from('clubs').select('id').eq('created_by', user.id)
        const isClubOwner = clubs && clubs.length > 0
        
        if (userData) {
          if (isClubOwner && userData.role !== 'admin') {
            setUserRole('club_admin')
          } else {
            setUserRole(userData.role)
          }
        }
      }
    }
    checkUser()
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('events')
      .select('*')
      .order('start_date', { ascending: true })
    
    if (data) setEvents(data)
    setLoading(false)
  }

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = (date: Date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay()
    return day === 0 ? 6 : day - 1 // Adjust for Monday start
  }

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))

  const monthName = currentDate.toLocaleString('fr-FR', { month: 'long', year: 'numeric' })
  
  const calendarDays = []
  const firstDay = firstDayOfMonth(currentDate)
  const totalDays = daysInMonth(currentDate)

  for (let i = 0; i < firstDay; i++) calendarDays.push(null)
  for (let i = 1; i <= totalDays; i++) calendarDays.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i))

  const eventsForSelectedDate = events.filter(e => {
    const d = new Date(e.start_date)
    return d.toDateString() === selectedDate.toDateString()
  })

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        
        {/* Left: Compact Calendar Picker */}
        <div className="w-full md:w-[320px] bg-muted/30 border border-border rounded-[2rem] p-5 shrink-0 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black text-white uppercase tracking-widest">{monthName}</h2>
            <div className="flex gap-1">
              <button onClick={prevMonth} className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-white transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextMonth} className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-white transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2 text-center">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, index) => (
              <div key={index} className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest h-8 flex items-center justify-center">
                {d}
              </div>
            ))}
            {calendarDays.map((date, i) => (
              <button
                key={i}
                disabled={!date}
                onClick={() => date && setSelectedDate(date)}
                className={`h-9 w-9 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all relative ${
                  !date ? 'opacity-0' : 
                  date.toDateString() === selectedDate.toDateString() 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-110 z-10' 
                    : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                }`}
              >
                {date?.getDate()}
                {date && events.some(e => new Date(e.start_date).toDateString() === date.toDateString()) && (
                  <div className={`absolute bottom-1 w-1 h-1 rounded-full ${date.toDateString() === selectedDate.toDateString() ? 'bg-white' : 'bg-primary'}`} />
                )}
              </button>
            ))}
          </div>
          
          {(userRole === 'admin' || userRole === 'club_admin') && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-full mt-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-muted-foreground text-xs font-bold flex items-center justify-center gap-2 hover:bg-white/10 hover:text-white transition-all group"
            >
              <Plus className="w-4 h-4 text-primary group-hover:scale-125 transition-transform" /> Créer un événement
            </button>
          )}
        </div>

        {/* Right: Events List */}
        <div className="flex-1 w-full space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">
              {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </h3>
            <span className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest">
              {eventsForSelectedDate.length} Événement{eventsForSelectedDate.length > 1 ? 's' : ''}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 animate-pulse">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-muted/30 border border-border rounded-[2rem] p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-white/10" />
                        <div className="h-2.5 bg-white/10 rounded w-16" />
                      </div>
                      <div className="h-5 bg-white/10 rounded-lg w-3/5" />
                      <div className="flex gap-4">
                        <div className="h-3 bg-white/5 rounded w-16" />
                        <div className="h-3 bg-white/5 rounded w-24" />
                      </div>
                    </div>
                    <div className="w-9 h-9 bg-white/5 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          ) : eventsForSelectedDate.length === 0 ? (
            <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-[2.5rem] p-12 text-center">
               <CalendarIcon className="w-10 h-10 text-white/5 mx-auto mb-4" />
               <p className="text-sm text-muted-foreground/50 font-medium italic">Rien de prévu pour cette journée.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {eventsForSelectedDate.map(event => (
                <div 
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className="bg-muted/30 border border-border rounded-[2rem] p-6 hover:border-white/20 hover:bg-muted/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`w-2 h-2 rounded-full ${EVENT_TYPES.find(t => t.id === event.type)?.color || 'bg-slate-500'}`} />
                        <span className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.2em]">
                          {EVENT_TYPES.find(t => t.id === event.type)?.label || 'Événement'}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-white group-hover:text-primary transition-colors mb-4">{event.title}</h4>
                      
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(event.start_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="w-3.5 h-3.5" />
                            {event.location}
                          </div>
                        )}
                      </div>
                    </div>
                    <button className="p-2 rounded-xl bg-white/5 text-muted-foreground/50 group-hover:text-white transition-all">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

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
