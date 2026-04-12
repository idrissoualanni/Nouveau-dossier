'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitCompanyOnboarding } from '@/app/actions/onboarding-actions'
import { CheckCircle2, ChevronRight, Building, Globe } from 'lucide-react'

export default function CompanyOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  
  const [companyName, setCompanyName] = useState('')
  const [sector, setSector] = useState('')
  const [website, setWebsite] = useState('')
  const [bio, setBio] = useState('')

  const handleNext = () => setStep(s => s + 1)
  const handlePrev = () => setStep(s => s - 1)

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await submitCompanyOnboarding({ companyName, sector, website, bio })
      router.push('/feed')
    } catch (error) {
      console.error(error)
      setLoading(false)
    }
  }

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/10">
        <div 
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${(step / 2) * 100}%` }}
        />
      </div>

      <div className="mb-8">
        <span className="text-primary font-medium text-sm tracking-widest uppercase">Étape {step} sur 2</span>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in slide-in-from-right fade-in duration-500">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Building className="w-6 h-6 text-primary" />
              Identité de l'entreprise
            </h2>
            <p className="text-blue-200/60 text-sm mb-6">Les étudiants pourront mieux vous identifier !</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Nom de l'entreprise</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex: Tech Corp Solutions"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Secteur d'activité</label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 [&>option]:bg-[#0A0F1C]"
              >
                <option value="">Sélectionnez un secteur...</option>
                <option value="Informatique / Tech">Informatique / Tech</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing / Communication</option>
                <option value="Ingénierie">Ingénierie structurale</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end pt-4">
            <button
              onClick={handleNext}
              disabled={!companyName.trim() || !sector}
              className="flex items-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity shadow-lg shadow-primary/25"
            >
              Suivant <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-in slide-in-from-right fade-in duration-500">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Globe className="w-6 h-6 text-primary" />
              Présentation
            </h2>
            <p className="text-blue-200/60 text-sm mb-6">Parlez de votre mission pour attirer des talents.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Description (Bio)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Parlez-nous de vos valeurs et opportunités..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Site Web (Optionnel)</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://votre-site.com"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
          
          <div className="flex justify-between pt-4 mt-8">
            <button onClick={handlePrev} className="px-6 py-3 text-white/60 hover:text-white font-medium transition-colors">Retour</button>
            <button
              onClick={handleSubmit}
              disabled={loading || !bio.trim()}
              className="flex items-center justify-center min-w-[140px] py-3 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/25"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : 'Terminer'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
