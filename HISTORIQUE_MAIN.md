# 📜 Historique de la Branche Main : Campus Connect

Ce document retrace les étapes clés du développement de Campus Connect sur la branche principale, marquant l'évolution du projet vers une plateforme robuste et engageante.

## 🚀 1. Pivot Architectural : Mobile & PWA
Le projet a subi une transformation majeure pour garantir une expérience utilisateur fluide sur tous les supports.
- **Transition Capacitor** : Abandon du projet Expo (instable) pour une architecture **PWA-first** propulsée par **Capacitor**. Cela permet à l'application Next.js d'être installée sur iOS et Android tout en gardant une base de code unique.
- **Service Worker & Offline** : Implémentation d'un Service Worker résilient gérant le cache statique et dynamique, permettant à l'app de fonctionner même avec une connexion instable.
- **Manifeste Installable** : Configuration avancée du `manifest.json` avec des icônes stylisées, splash screens, et une gestion spécifique des invites d'installation sur Android.

## 🛡️ 2. Infrastructure & Sécurité
- **Stockage Cloudinary** : Migration complète de la gestion des fichiers (avatars, bannières, documents de cours, projets) vers **Cloudinary** pour une gestion performante des médias.
- **Sécurité Supabase (RLS)** : Renforcement des politiques de sécurité (Row Level Security) pour protéger les données des utilisateurs et assurer que chacun ne puisse modifier que son propre contenu.
- **Emails & Auth** : Refonte du flux d'inscription avec **Resend** pour des emails fiables et correction du tunnel d'authentification (auth callback).

## 💎 3. Expérience Utilisateur (Core UX)
- **Refonte des Clubs** : Amélioration de la page des clubs avec une gestion dynamique des membres, des rôles (Présidents, Admins) et une interface plus "premium" (effets de verre, dégradés).
- **Projets Collaboratifs** : Système de publication de projets avec journal de bord (Journey), gestion des compétences et ressources externes.
- **Analytics** : Intégration de **Google Analytics** et **PostHog** pour suivre l'engagement réel des étudiants et identifier les points de friction.

## 🎮 4. Gamification (Phase Actuelle)
Transformation de Campus Connect en un outil engageant pour booster la motivation des étudiants.
- **Système de Réputation** : Mise en place d'un système de points basé sur des actions concrètes (Publier, Liker, Rejoindre).
- **Realtime Celebrations** : Création du panneau **"Waouh !"** qui félicite l'utilisateur instantanément grâce à Supabase Realtime.
- **Badges** : Système de progression avec des badges déblocables (Starter, Engagé, Légende).

## 🛠️ 5. Maintenance Continue
- **Optimisation du Build** : Nettoyage régulier des caches de build et gestion de l'espace disque (`ENOSPC`).
- **Correction de Bugs** : Plus de 20 correctifs majeurs sur le Service Worker, les redirections Auth, et l'affichage des images Cloudinary.

---
*Dernière mise à jour : 11 Avril 2026*
