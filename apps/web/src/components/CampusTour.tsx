'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Step, CallBackProps, STATUS } from 'react-joyride'

const Joyride = dynamic(
  () => import('react-joyride').then((mod) => mod.Joyride as any),
  { ssr: false }
)

export default function CampusTour() {
  const [run, setRun] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const hasCompleted = localStorage.getItem('tour_completed')
    if (!hasCompleted) {
      // Démarre la visite après un court délai pour laisser l'UI s'afficher
      const timer = setTimeout(() => setRun(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  if (!mounted) return null

  const steps: Step[] = [
    {
      target: 'body',
      content: '👋 Bienvenue sur Campus Connect ! Faisons un petit tour pour vous montrer comment utiliser la plateforme.',
      placement: 'center',
      disableBeacon: true,
    },
    {
      target: '.tour-feed-header',
      content: 'Voici votre fil d\'actualité. C\'est ici que s\'affichent les projets récents et les publications importantes du campus.',
    },
    {
      target: '.tour-feed-filters',
      content: 'Vous pouvez affiner votre recherche pour ne voir que les projets les plus populaires ou ceux de votre réseau.',
    },
    {
      target: '.tour-new-project-btn',
      content: 'Prêt à vous lancer ? C\'est le bouton magique pour publier un projet et recruter des coéquipiers ou demander de l\'aide !',
    }
  ]

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      setRun(false)
      localStorage.setItem('tour_completed', 'true')
    }
  }

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous={true}
      scrollToFirstStep={true}
      showProgress={true}
      showSkipButton={true}
      callback={handleJoyrideCallback}
      disableOverlayClose={true}
      spotlightPadding={8}
      styles={{
        options: {
          zIndex: 10000,
          primaryColor: '#6366f1', // Indigo standard sur le site
          backgroundColor: '#1E293B',
          textColor: '#F8FAFC',
          arrowColor: '#1E293B',
        },
        buttonNext: {
          backgroundColor: '#6366f1',
          borderRadius: '8px',
          fontWeight: 600,
          padding: '8px 16px',
        },
        buttonBack: {
          marginRight: 10,
          color: '#CBD5E1',
        },
        buttonSkip: {
          color: '#94A3B8',
          fontSize: '14px',
        },
        tooltip: {
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        }
      }}
      locale={{
        next: 'Suivant',
        back: 'Retour',
        skip: 'Passer la visite',
        last: 'Terminer',
      }}
    />
  )
}
