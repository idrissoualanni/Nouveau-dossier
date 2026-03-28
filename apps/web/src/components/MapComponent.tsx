'use client'

import { useEffect, useRef } from 'react'

interface MapComponentProps {
  lat: number
  lng: number
  zoom?: number
  message?: string
}

declare global {
  interface Window {
    L: any
  }
}

export default function MapComponent({ lat, lng, zoom = 13, message }: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.L || !mapContainerRef.current) return

    // Clean up previous map instance if any
    if (mapRef.current) {
        mapRef.current.remove()
    }

    // Initialize map
    const map = window.L.map(mapContainerRef.current).setView([lat, lng], zoom)
    mapRef.current = map

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map)

    if (message) {
      window.L.marker([lat, lng]).addTo(map)
        .bindPopup(message)
        .openPopup()
    } else {
      window.L.marker([lat, lng]).addTo(map)
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [lat, lng, zoom, message])

  return (
    <div className="w-full h-full rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
    </div>
  )
}
