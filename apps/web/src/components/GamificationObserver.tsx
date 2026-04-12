'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import PointEarnedModal from './PointEarnedModal'

export default function GamificationObserver() {
  const [showModal, setShowModal] = useState(false)
  const [rewardData, setRewardData] = useState<{ amount: number; description: string }>({ amount: 0, description: '' })
  const supabase = createClient()

  useEffect(() => {
    let channel: any

    const setupSubscription = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Subscribe to inserts in reputation_history for the current user
      channel = supabase
        .channel(`reputation-updates-${user.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'reputation_history',
            filter: `user_id=eq.${user.id}`
          },
          (payload) => {
            const { amount, description } = payload.new
            setRewardData({ amount, description })
            setShowModal(true)
            
            // Trigger haptic feedback if available (since the user likely has mobile users)
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate([100, 50, 100])
            }
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) supabase.removeChannel(channel)
    }
  }, [])

  return (
    <PointEarnedModal 
      isOpen={showModal} 
      onClose={() => setShowModal(false)} 
      amount={rewardData.amount} 
      description={rewardData.description} 
    />
  )
}
