# Campus Connect — Mémoire de la Stack Technique

Ce document répertorie tous les outils et services externes intégrés à la plateforme pour garantir une expérience "Premium" et une stabilité de production.

## 🛠️ Infrastructure & Backend
- **Supabase** : Base de données PostgreSQL, Authentification, Stockage de fichiers et Realtime.
- **Groq Cloud** : Moteur d'Intelligence Artificielle (Modèle Llama 3.2 90B Vision) pour l'assistant Aura.
- **Deno (Supabase Edge Functions)** : Exécution de code serveur léger et rapide pour les tâches IA.

## 🎨 Expérience Utilisateur (UX) & Mobilité
- **PWA (Progressive Web App)** : Permet d'installer Campus Connect sur Android et iOS sans passer par les stores. Inclut un bouton d'installation discret dans la navigation.
- **Jitsi Meet** : Solution de visioconférence intégrée pour les clubs et l'entraide.
- **Cloudinary** : Optimisation et hébergement des images (Profils, Projets, Marketplace). Toutes les nouvelles images passeront ici.

## 📊 Analyse & Monitoring (Fiabilité)
- **Sentry** : Surveillance des erreurs en temps réel pour une expérience "Zéro Bug".
- **PostHog** : Analyse comportementale pour comprendre comment les étudiants interagissent avec la plateforme.
- **Vercel Insights** : Mesure de la vitesse réelle de l'application sur les réseaux mobiles.

## ✉️ Communication & Paiements
- **Resend** : Envoi d'emails transactionnels (vendeur, notifications importantes).
- **FedaPay / CinetPay** (Phase future) : Agrégateurs de paiements Mobile Money (Wave, Orange, Moov, MTN).

---
*Dernière mise à jour : 03 Avril 2026*
