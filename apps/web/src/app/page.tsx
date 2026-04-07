import Link from 'next/link'
import { Palette, HandHeart, Building2, GraduationCap, ShoppingCart, Rocket, Users, Briefcase, Star, TrendingUp, Heart } from 'lucide-react'

const features = [
  {
    icon: Palette,
    title: 'Portfolio de projets',
    description: 'Publie tes travaux avec photos, vidéos et PDF. Montre tes compétences réelles au monde entier.',
    color: 'from-primary/20 to-cyan-500/20',
    border: 'border-primary/10',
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
    iconColor: 'text-blue-400',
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
    color: 'from-indigo-500/20 to-primary/20',
    border: 'border-indigo-500/10',
    iconColor: 'text-blue-400',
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
    <div className="min-h-screen bg-gradient-to-br from-background via-blue-950 to-background overflow-hidden">

      {/* Hero Section */}
      <section className="relative pt-6 pb-16 px-4 sm:px-6">
        <div className="absolute top-0 left-1/4 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] rounded-full bg-primary/8 blur-[100px] sm:blur-[150px] animate-float" />
        <div className="absolute bottom-0 right-1/4 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] rounded-full bg-blue-500/8 blur-[80px] sm:blur-[130px] animate-float animation-delay-200" />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-blue-300 text-xs sm:text-sm font-medium mb-6 sm:mb-8 animate-fade-in-up">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Réseau social étudiant · Afrique francophone
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight mb-5 sm:mb-6 animate-fade-in-up animation-delay-200">
            Tes <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">projets</span> parlent
            <br />mieux qu&apos;un CV
          </h1>

          <p className="text-base sm:text-lg text-blue-200/50 max-w-2xl mx-auto mb-8 sm:mb-10 animate-fade-in-up animation-delay-400 px-2">
            Publie tes projets, connecte-toi avec les clubs de ton campus, et laisse les entreprises te découvrir par ton travail. Pas de CV, que du concret.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 animate-fade-in-up animation-delay-600 px-4 sm:px-0">
            <Link
              href="/signup"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold text-base sm:text-lg hover:from-primary/90 hover:to-indigo-500 shadow-2xl shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5 text-center"
            >
              Créer mon compte gratuitement
            </Link>
            <Link
              href="/login"
              className="px-6 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-foreground/70 font-medium text-base sm:text-lg hover:text-white hover:bg-white/10 transition-all duration-300 text-center"
            >
              J&apos;ai déjà un compte
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-4 sm:px-6 py-10 sm:py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon
            return (
              <div
                key={i}
                className="bg-muted/30 border border-border rounded-2xl p-4 sm:p-6 text-center hover:bg-muted/50 transition-all duration-300"
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400 mx-auto mb-2 sm:mb-3" />
                <p className="text-xl sm:text-2xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground/70">{stat.label}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3 sm:mb-4">
              Tout ce dont tu as besoin
            </h2>
            <p className="text-blue-200/40 text-base sm:text-lg max-w-xl mx-auto px-4">
              Une plateforme pensée pour les étudiants d&apos;Afrique francophone
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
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
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 sm:mb-3">Comment ça marche ?</h2>
            <p className="text-muted-foreground/70 text-base sm:text-lg">Simple, rapide, efficace</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              { step: '01', title: 'Crée ton profil', desc: 'Inscris-toi en 30 secondes avec ton email universitaire.' },
              { step: '02', title: 'Publie tes projets', desc: 'Ajoute photos, vidéos, descriptions de tes réalisations.' },
              { step: '03', title: 'Sois découvert', desc: 'Les entreprises et recruteurs te contactent directement.' },
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-blue-400 font-bold text-sm">{step.step}</span>
                </div>
                <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground/70 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-primary/10 to-indigo-600/10 border border-primary/10 rounded-3xl p-8 sm:p-12 backdrop-blur-sm">
            <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400 mx-auto mb-4 sm:mb-6" />
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3 sm:mb-4">
              Prêt(e) à te lancer ?
            </h2>
            <p className="text-blue-200/50 text-base sm:text-lg mb-6 sm:mb-8">
              Rejoins les étudiants qui construisent leur avenir sur Campus Connect.
            </p>
            <Link
              href="/signup"
              className="inline-block px-6 sm:px-8 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold text-base sm:text-lg hover:from-primary/90 hover:to-indigo-500 shadow-2xl shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5"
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
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center">
              <span className="text-xs font-bold text-white">C</span>
            </div>
            <span className="text-sm text-muted-foreground">Campus Connect © 2026</span>
          </div>
          <p className="text-sm text-muted-foreground/70 flex items-center gap-1.5">
            Fait avec <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" /> pour les étudiants d&apos;Afrique francophone
          </p>
        </div>
      </footer>
    </div>
  )
}

