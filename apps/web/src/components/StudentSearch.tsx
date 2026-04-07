'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Search, Filter, User, Briefcase, ExternalLink, Loader2, Award, Zap } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface Student {
  id: string
  full_name: string
  university: string | null
  bio: string | null
  avatar_url: string | null
  projects: {
    id: string
    title: string
    skills: string[]
  }[]
}

export default function StudentSearch() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSkill, setSelectedSkill] = useState<string>('')
  
  // Contact Modal State
  const [showContactModal, setShowContactModal] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [contactMessage, setContactMessage] = useState('')
  const [sendingContact, setSendingContact] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    setLoading(true)
    try {
      // Fetch users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, full_name, university, bio, avatar_url, role')
        .eq('role', 'student')
      
      if (usersError) throw usersError

      // Fetch projects for these users
      const userIds = usersData?.map(u => u.id) || []
      
      let projectsData: any[] = []
      if (userIds.length > 0) {
        const { data: pData, error: pError } = await supabase
          .from('projects')
          .select('id, title, skills, user_id')
          .in('user_id', userIds)
        
        if (!pError && pData) {
          projectsData = pData
        }
      }

      // Combine
      if (usersData) {
        const combined = usersData.map(u => ({
          ...u,
          projects: projectsData.filter(p => p.user_id === u.id).map(p => ({
            id: p.id,
            title: p.title,
            skills: p.skills || []
          }))
        }))
        setStudents(combined as unknown as Student[])
      }
    } catch (error) {
      console.error('Error fetching students:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleContactClick = (student: Student) => {
    setSelectedStudent(student)
    setShowContactModal(true)
  }

  const handleSendContact = async () => {
    if (!selectedStudent || !contactMessage.trim()) return
    
    setSendingContact(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      // Get company id
      const { data: company } = await supabase
        .from('companies')
        .select('id, verified')
        .eq('email', user.email)
        .single()
      
      if (!company) throw new Error('Profil entreprise non trouvé')
      if (!company.verified) {
        alert("Votre compte doit être vérifié par l'administration avant de pouvoir contacter un étudiant.")
        return
      }

      const { error } = await supabase
        .from('company_contacts')
        .insert({
          company_id: company.id,
          student_id: selectedStudent.id,
          message: contactMessage,
          status: 'pending'
        })
      
      if (error) throw error
      
      alert('Message envoyé avec succès !')
      setShowContactModal(false)
      setContactMessage('')
    } catch (err: any) {
      console.error('Error sending contact:', err)
      alert(err.message || 'Erreur lors de l\'envoi du message.')
    } finally {
      setSendingContact(false)
    }
  }

  // Extract all unique skills from all projects
  const allSkills = Array.from(new Set(students.flatMap(s => s.projects.flatMap(p => p.skills))))

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         s.university?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesSkill = !selectedSkill || s.projects.some(p => p.skills.includes(selectedSkill))
    
    return matchesSearch && matchesSkill
  })

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-blue-400 font-bold tracking-widest uppercase text-xs">
            <Briefcase className="w-4 h-4" />
            <span>Espace Recruteur</span>
          </div>
          <h1 className="text-4xl font-black text-white">
            Découvrez les <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Talents</span> de demain
          </h1>
          <p className="text-muted-foreground max-w-lg">
            Explorez les projets concrets des étudiants et recrutez sur la base de compétences réelles, pas sur un CV.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
        <div className="lg:col-span-8 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par nom, bio ou université..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-muted/30 border border-white/10 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
          />
        </div>
        <div className="lg:col-span-4">
          <select 
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="w-full px-5 py-4 rounded-2xl bg-muted/30 border border-white/10 text-foreground/70 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium cursor-pointer"
          >
            <option value="" className="bg-background">Toutes les compétences</option>
            {allSkills.map(skill => (
              <option key={skill} value={skill} className="bg-background">{skill}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
          <p className="text-muted-foreground/50 font-medium tracking-widest uppercase text-[10px]">Chargement des profils...</p>
        </div>
      ) : filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((s) => (
            <div key={s.id} className="group bg-muted/30 border border-border rounded-3xl p-6 hover:bg-muted/50 transition-all duration-500 hover:border-indigo-500/30">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-800 to-indigo-900 flex items-center justify-center overflow-hidden border border-white/10 relative">
                  {s.avatar_url ? (
                    <Image src={s.avatar_url} alt={s.full_name} fill className="object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-muted-foreground/50" />
                  )}
                  <div className="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-white truncate mb-1 group-hover:text-blue-400 transition-colors">{s.full_name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-blue-400/60 font-bold uppercase tracking-widest">
                    <Award className="w-3 h-3" />
                    {s.university || "Campus Francophone"}
                  </div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2 mb-6 h-10 leading-relaxed italic">
                "{s.bio || "Étudiant passionné à la recherche de défis innovants sur Campus Connect."}"
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Derniers Projets</span>
                  <span className="text-xs text-indigo-500 font-bold">{s.projects.length}</span>
                </div>
                <div className="space-y-2">
                  {s.projects.slice(0, 2).map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 group-hover:border-white/10 transition-all">
                      <p className="text-xs font-bold text-white mb-2 truncate">
                        {p.title}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {p.skills.slice(0, 3).map(skill => (
                          <span key={skill} className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-400 text-[9px] font-black uppercase tracking-wider border border-indigo-500/10">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  {s.projects.length === 0 && (
                    <div className="py-4 text-center text-[10px] text-white/10 uppercase font-black tracking-widest">
                      Aucun projet publié
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/5 flex gap-2">
                <Link 
                  href={`/profile/${s.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 text-white text-xs font-bold hover:bg-white/10 transition-all border border-white/10"
                >
                  <User className="w-4 h-4" />
                  Portfolio
                </Link>
                <button 
                  onClick={() => handleContactClick(s)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-all shadow-lg shadow-indigo-600/10"
                >
                  <Zap className="w-4 h-4" />
                  Contacter
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-white/[0.02] border-2 border-dashed border-white/5 rounded-[3rem]">
          <div className="w-20 h-20 rounded-full bg-blue-500/5 flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-indigo-500/20" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Aucun talent trouvé</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-8 leading-relaxed">
            Nous n'avons trouvé aucun étudiant correspondant à vos critères de recherche. Essayez d'élargir vos filtres.
          </p>
          <button 
            onClick={() => { setSearchTerm(''); setSelectedSkill('') }}
            className="px-8 py-3 rounded-xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all border border-white/10 uppercase text-xs tracking-widest"
          >
            Réinitialiser
          </button>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && selectedStudent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setShowContactModal(false)} />
          <div className="relative w-full max-w-md bg-muted/30 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl animate-fade-in-up">
            <h2 className="text-xl font-bold text-white mb-2">Contacter {selectedStudent.full_name}</h2>
            <p className="text-muted-foreground text-sm mb-6">Proposez une opportunité ou discutez d'un de ses projets.</p>
            
            <textarea
              rows={5}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Bonjour ! J'ai vu ton projet [Titre] et je serais intéressé d'en discuter davantage..."
              className="w-full px-5 py-4 rounded-2xl bg-muted/30 border border-white/10 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none mb-6"
            />

            <div className="flex gap-3">
              <button 
                onClick={() => setShowContactModal(false)}
                className="flex-1 py-4 rounded-2xl bg-white/5 text-muted-foreground font-bold hover:bg-white/10 transition-all"
              >
                Annuler
              </button>
              <button 
                disabled={!contactMessage.trim() || sendingContact}
                onClick={handleSendContact}
                className="flex-[2] py-4 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {sendingContact ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                Envoyer la proposition
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

