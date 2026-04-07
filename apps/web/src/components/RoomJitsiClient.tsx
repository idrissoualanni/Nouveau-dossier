'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function RoomJitsiClient({ roomId }: { roomId: string }) {
  const [loading, setLoading] = useState(true)
  const [roomData, setRoomData] = useState<any>(null)
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchRoom = async () => {
      // Vérifier si la salle existe dans la base
      const { data } = await supabase
        .from('study_rooms')
        .select('*')
        .eq('name', roomId)
        .eq('status', 'active')
        .single()
      
      if (!data) {
        // Optionnel: si on veut forcer les salles à être créées avant d'être rejointes
        // router.push('/rooms')
      } else {
        setRoomData(data)
      }
      
      // On donne un petit temps pour que l'iframe se charge proprement
      setTimeout(() => setLoading(false), 1500)
    }
    
    fetchRoom()
    
    // Cleanup if component unmounts (optionnel, fermer la session)
    return () => {}
  }, [roomId])

  return (
    <div className="h-screen w-full bg-black flex flex-col relative overflow-hidden">
      
      {/* Navbar Minimaliste pour la room */}
      <div className="h-16 bg-background border-b border-white/5 flex items-center justify-between px-6 z-10 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/rooms" className="text-muted-foreground hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-white font-bold text-sm">
              {roomData?.topic ? `Sujet : ${roomData.topic}` : "Salle d'Étude Libre"}
            </h1>
            <p className="text-muted-foreground/70 text-xs truncate max-w-md">
              #{roomId}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Connecté
          </span>
        </div>
      </div>

      {loading && (
        <div className="absolute inset-0 bg-background z-20 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
          <p className="text-muted-foreground font-medium">Création de l'espace vidéo sécurisé...</p>
        </div>
      )}

      {/* Intégration iFrame Jitsi complète */}
      <div className="flex-1 w-full bg-[#111]">
        <iframe
          src={`https://meet.jit.si/CampusConnect-${roomId}#config.prejoinPageEnabled=true`}
          className="w-full h-full border-none"
          allow="camera; microphone; fullscreen; display-capture"
        />
      </div>

    </div>
  )
}
