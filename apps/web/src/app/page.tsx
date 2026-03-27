import Link from 'next/link'
import { Palette, HandHeart, Building2, GraduationCap, ShoppingCart, Rocket, Users, Briefcase, Star, TrendingUp, Heart } from 'lucide-react'

const features = [
  {
    icon: Palette,
    title: 'Portfolio de projets',
    description: 'Publie tes travaux avec photos, vidéos et PDF. Montre tes compétences réelles au monde entier.',
    color: 'from-blue-500/20 to-cyan-500/20',
    border: 'border-blue-500/10',
    iconColor: 'text-blue-400',
  },
  {
    icon: HandHeart,
    title: 'Entraide entre étudiants',
    description: 'Un bouton "Demander de l\'aide" sur chaque projet pour apprendre ensemble.',
    color: 'from-emerald-500/20 to-teal-500/20',
    border: 'border-emerald-500/10',
    iconColor: 'text-emerald-400',
  },
  {
    icon: Building2,
    title: 'Recrutement sans CV',
    description: 'Les entreprises te découvrent par tes projets. Plus de lettres de motivation génériques.',
    color: 'from-violet-500/20 to-purple-500/20',
    border: 'border-violet-500/10',
    iconColor: 'text-violet-400',
  },
  {
    icon: GraduationCap,
    title: 'Clubs & Actu campus',
    description: 'Suis les clubs de ton université, découvre les événements et rejoins ta communauté.',
    color: 'from-amber-500/20 to-orange-500/20',
    border: 'border-amber-500/10',
    iconColor: 'text-amber-400',
  },
  {
    icon: ShoppingCart,
    title: 'Marketplace étudiant',
    description: 'Vends tes services et créations. Paiement sécurisé via Wave et Orange Money.',
    color: 'from-rose-500/20 to-pink-500/20',
    border: 'border-rose-500/10',
    iconColor: 'text-rose-400',
  },
  {
    icon: Rocket,
    title: 'Entrepreneuriat',
    description: 'Lance ta micro-boutique, trouve tes premiers clients et sois mis en avant.',
    color: 'from-indigo-500/20 to-blue-500/20',
    border: 'border-indigo-500/10',
    iconColor: 'text-indigo-400',
  },
]

const stats = [
  { icon: Users, value: '2 400+', label: 'Étudiants actifs' },
  { icon: Briefcase, value: '180+', label: 'Projets publiés' },
  { icon: Building2, value: '35+', label: 'Entreprises partenaires' },
  { icon: Star, value: '4.9/5', label: 'Satisfaction' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 overflow-hidden">

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-blue-600/8 blur-[150px] animate-float" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/8 blur-[130px] animate-float animation-delay-200" />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm font-medium mb-8 animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Réseau social étudiant · Afrique francophone
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold text-white tracking-tight leading-tight mb-6 animate-fade-in-up animation-delay-200">
            Tes <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">projets</span> parlent
            <br />mieux qu&apos;un CV
          </h1>

          <p className="text-lg sm:text-xl text-blue-200/50 max-w-2xl mx-auto mb-10 animate-fade-in-up animation-delay-400">
            Publie tes projets, connecte-toi avec les clubs de ton campus, et laisse les entreprises te découvrir par ton travail. Pas de CV, que du concret.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up animation-delay-600">
            <Link
              href="/signup"
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-lg hover:from-blue-500 hover:to-indigo-500 shadow-2xl shadow-blue-600/25 hover:shadow-blue-500/40 transition-all duration-300 hover:-translate-y-0.5"
            >
              Créer mon compte gratuitement
            </Link>
            <Link
              href="/login"
              className="px-8 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white/70 font-medium text-lg hover:text-white hover:bg-white/10 transition-all duration-300"
            >
              J&apos;ai déjà un compte
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon
            return (
              <div
                key={i}
                className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 text-center hover:bg-white/[0.05] transition-all duration-300"
              >
                <Icon className="w-6 h-6 text-blue-400 mx-auto mb-3" />
                <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-xs text-white/30">{stat.label}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Tout ce dont tu as besoin
            </h2>
            <p className="text-blue-200/40 text-lg max-w-xl mx-auto">
              Une plateforme pensée pour les étudiants d&apos;Afrique francophone
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, i) => {
              const Icon = feature.icon
              return (
                <div
                  key={i}
                  className={`group relative p-6 rounded-2xl bg-gradient-to-br ${feature.color} border ${feature.border} backdrop-blur-sm hover:scale-[1.02] transition-all duration-300 cursor-default`}
                >
                  <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center mb-4">
                    <Icon className={`w-5 h-5 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-white/50 leading-relaxed">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Comment ça marche ?</h2>
            <p className="text-white/30 text-lg">Simple, rapide, efficace</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Crée ton profil', desc: 'Inscris-toi en 30 secondes avec ton email universitaire.' },
              { step: '02', title: 'Publie tes projets', desc: 'Ajoute photos, vidéos, descriptions de tes réalisations.' },
              { step: '03', title: 'Sois découvert', desc: 'Les entreprises et recruteurs te contactent directement.' },
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-blue-400 font-bold text-sm">{step.step}</span>
                </div>
                <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                <p className="text-white/30 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-blue-600/10 to-indigo-600/10 border border-blue-500/10 rounded-3xl p-12 backdrop-blur-sm">
            <TrendingUp className="w-10 h-10 text-blue-400 mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Prêt(e) à te lancer ?
            </h2>
            <p className="text-blue-200/50 text-lg mb-8">
              Rejoins les étudiants qui construisent leur avenir sur Campus Connect.
            </p>
            <Link
              href="/signup"
              className="inline-block px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-lg hover:from-blue-500 hover:to-indigo-500 shadow-2xl shadow-blue-600/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              Commencer maintenant
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <span className="text-xs font-bold text-white">C</span>
            </div>
            <span className="text-sm text-white/40">Campus Connect © 2026</span>
          </div>
          <p className="text-sm text-white/30 flex items-center gap-1.5">
            Fait avec <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" /> pour les étudiants d&apos;Afrique francophone
          </p>
        </div>
      </footer>
    </div>
  )
}
