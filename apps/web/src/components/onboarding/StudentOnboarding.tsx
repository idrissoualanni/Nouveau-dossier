'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitStudentOnboarding } from '@/app/actions/onboarding-actions'
import { CheckCircle2, ChevronRight, GraduationCap, User, Sparkles, Link as LinkIcon } from 'lucide-react'

export default function StudentOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  
  // Form state
  const [university, setUniversity] = useState('')
  const [bio, setBio] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [interests, setInterests] = useState<string[]>([])

  const availableInterests = ['Tech', 'Design', 'Business', 'Sport', 'Musique', 'Art', 'Entrepreneuriat', 'Sciences']

  const toggleInterest = (interest: string) => {
    setInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    )
  }

  const handleNext = () => setStep(s => s + 1)
  const handlePrev = () => setStep(s => s - 1)

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await submitStudentOnboarding({ university, bio, portfolioUrl, interests })
      router.push('/feed') // Le feed déclenchera le Joyride (Product Tour)
    } catch (error) {
      console.error(error)
      setLoading(false)
    }
  }

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/10">
        <div 
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      <div className="mb-8">
        <span className="text-primary font-medium text-sm tracking-widest uppercase">Étape {step} sur 4</span>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in slide-in-from-right fade-in duration-500">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <User className="w-6 h-6 text-primary" />
              Photo de profil
            </h2>
            <p className="text-blue-200/60 text-sm mb-6">Mettez un visage sur votre nom ! Vous pourrez modifier cela plus tard.</p>
          </div>

          <div className="flex justify-center">
            <div className="w-32 h-32 rounded-full border-2 border-dashed border-white/20 bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer group relative overflow-hidden">
              <User className="w-10 h-10 text-white/30 group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-primary/20 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-white font-medium">Ajouter</span>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4">
            <button
              onClick={handleNext}
              className="flex items-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-primary/25"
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
              <GraduationCap className="w-6 h-6 text-primary" />
              Votre parcours
            </h2>
            <p className="text-blue-200/60 text-sm mb-6">Aidez-nous à vous connecter avec les étudiants de votre campus.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Université ou École</label>
            <input
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Ex: Supinfo Dakar"
              autoFocus
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Bio (en quelques mots)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Je suis un étudiant passionné par..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
            />
          </div>
          
          <div className="flex justify-between pt-4">
            <button onClick={handlePrev} className="px-6 py-3 text-white/60 hover:text-white font-medium transition-colors">Retour</button>
            <button
              onClick={handleNext}
              disabled={!university.trim() || !bio.trim()}
              className="flex items-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity shadow-lg shadow-primary/25"
            >
              Suivant <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-in slide-in-from-right fade-in duration-500">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <LinkIcon className="w-6 h-6 text-primary" />
              Réalisations & Projets
            </h2>
            <p className="text-blue-200/60 text-sm mb-6">Avez-vous déjà publié des projets sur d'autres plateformes ? (Optionnel)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-1.5">Lien de votre Portfolio ou Profil (Github, Behance, etc.)</label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/votre-pseudo"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            <p className="text-xs text-white/40 mt-2 italic">Ce lien apparaitra sur votre profil pour prouver vos compétences aux recruteurs et équipiers.</p>
          </div>
          
          <div className="flex justify-between pt-4 mt-4">
            <button onClick={handlePrev} className="px-6 py-3 text-white/60 hover:text-white font-medium transition-colors">Retour</button>
            <button
              onClick={handleNext}
              className="flex items-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-primary/25"
            >
              Suivant <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6 animate-in slide-in-from-right fade-in duration-500">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              Centres d'intérêts
            </h2>
            <p className="text-blue-200/60 text-sm mb-6">Sélectionnez ce qui vous passionne pour personnaliser votre Feed.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {availableInterests.map(interest => {
              const isSelected = interests.includes(interest);
              return (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                    isSelected 
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'bg-white/5 border-white/10 text-white/60 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />}
                  {interest}
                </button>
              )
            })}
          </div>
          
          <div className="flex justify-between pt-4 mt-8">
            <button onClick={handlePrev} className="px-6 py-3 text-white/60 hover:text-white font-medium transition-colors">Retour</button>
            <button
              onClick={handleSubmit}
              disabled={loading || interests.length === 0}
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
