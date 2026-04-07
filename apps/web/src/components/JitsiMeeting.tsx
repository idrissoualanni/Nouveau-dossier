'use client'

import { useEffect, useRef } from 'react'

interface JitsiMeetingProps {
  roomName: string
  userName: string
  onClose: () => void
}

export default function JitsiMeeting({ roomName, userName, onClose }: JitsiMeetingProps) {
  const jitsiContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const domain = 'meet.jit.si'
    const options = {
      roomName: `CampusConnect-${roomName}`,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      userInfo: {
        displayName: userName
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
          'fimsites', 'hangup', 'profile', 'chat', 'recording',
          'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
          'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
          'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
          'security'
        ],
      },
    }

    const api = new window.JitsiMeetExternalAPI(domain, options)
    
    api.addEventListener('videoConferenceLeft', () => {
      onClose()
    })

    return () => api.dispose()
  }, [roomName, userName])

  return (
    <div className="fixed inset-0 z-[110] bg-background flex flex-col">
      <div className="p-4 bg-white/[0.03] border-b border-white/5 flex items-center justify-between">
        <h2 className="text-white font-bold">Session de Tutorat : {roomName}</h2>
        <button 
          onClick={onClose}
          className="px-4 py-2 bg-red-500/10 text-red-500 rounded-xl text-sm font-bold hover:bg-red-500 hover:text-white transition-all"
        >
          Quitter l'appel
        </button>
      </div>
      <div ref={jitsiContainerRef} className="flex-1" />
    </div>
  )
}

