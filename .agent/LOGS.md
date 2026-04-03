# 🛡️ Journal de Collaboration : Campus Connect AI Agents

Ce journal enregistre chaque intervention des experts IA. Il est la preuve de leur travail collaboratif.

---

## 📅 [2026-03-29 Sprint 1] : Lancement du Système

### 🔒 Sentinel (Sécurité)
**Audit Table `users`**
- ❌ Vulnérabilité : Politique `Public profiles viewable by everyone`
- ✅ Correctif : Access restreint aux utilisateurs authentifiés uniquement

---

## 📅 [2026-03-29 Sprint 2] : Marketplace & Sécurité

### 🌍 Atlas (Recherche)
**Mission : Analyse des besoins étudiants 2024-2025**
- 📌 Source : Le Parisien, CareNews, Euclea Business School
- 🔍 Résultats :
  - **Problème #1** : Précarité financière (logement, nourriture, fournitures)
  - **Problème #2** : Isolement social & académique (stress examen, solitude)
  - **Problème #3** : Surcharge mentale administrative (infos dispersées)
- 💡 **Recommandation** : Marketplace solidaire (objets + services + dons) = usage quotidien garanti

### 🎨 Aura (Design)
**Mission : Design du Marketplace**
- ✅ `MarketplaceClient.tsx` : Filtres catégories en chips, stats pills, design dark cohérent
- ✅ `ProductCard.tsx` : Badge GRATUIT en vert émeral, emoji catégorie, bouton messagerie directe
- ✅ `NewListingForm.tsx` : Sélecteur produit/service, option don gratuit, champ localisation

### 🔒 Sentinel (Sécurité)
**Audit Marketplace + Correctifs Globaux**
- ❌ **Critique** : Vue `feed_view` en SECURITY DEFINER (bypass RLS)
- ✅ Correctif : Recréée en SECURITY INVOKER
- ❌ **Avertissement** : Fonction `sync_user_role()` avec search_path mutable
- ✅ Correctif : `SET search_path = public` appliqué
- ❌ **Avertissement** : Protection mots de passe compromis désactivée
- 🔔 Recommandation : Activer dans Supabase Auth > Password Security
- ✅ Tables `listings` & `orders` : RLS complet (SELECT/INSERT/UPDATE/DELETE)
- ✅ Index de performance : `created_at`, `status`, `type`, `category`, `is_free`

---

## 📅 [2026-03-31 Sprint 3] : Affinage de Sécurité & Gamification

### 🔒 Sentinel (Sécurité)
**Audit et Durcissement RLS (Hardening)**
- ❌ **Critique** : Table `messages` avec politique SELECT ouverte à `{public}`, permettant de lire les messages de n'importe quel club.
- ✅ Correctif : Limitation stricte aux `authenticated` qui sont membres du club, administrateurs du club ou super-admins. Politique INSERT restreinte aux mêmes conditions.
- ❌ **Vulnérabilité** : Table `posts` permettait au rôle `{public}` de voir les posts sans filtre strict. Manque de politiques UPDATE/DELETE.
- ✅ Correctif : Ajout de politiques UPDATE/DELETE pour s'assurer que seul l'auteur (`sender_id`) peut modifier/supprimer son post. SELECT restreint à `{authenticated}`.
- ❌ **Vulnérabilité** : Table `memberships` avec SELECT complètement ouvert (`qual: true`).
- ✅ Correctif : SELECT restreint au rôle `{authenticated}`.

### 🎨 Aura (Design)
**Mission : Micro-animations**
- ✅ `MarketplaceClient.tsx` & `FeedClient.tsx` : Ajout de `framer-motion` sur les grilles de produits et de projets (Effet de fade-in et glissement vertical progressif par carte).

### 🌍 Atlas (Recherche)
**Mission : Benchmark Systèmes de Gamification & Badges (2024-2025)**
- 📌 Tendances : Les systèmes évoluent au-delà des simples points vers des frameworks axés sur les données favorisant l'appartenance et la maîtrise des compétences.
- 🔍 Meilleures pratiques identifiées :
  - **Stackable Learning** : Décomposer les grands objectifs en petits badges (Open Badges 2.0).
  - **Peer-to-Peer Recognition (Karma)** : Renforcer la communauté en permettant aux étudiants de se récompenser mutuellement.
  - **Motivation Intrinsèque** : Éviter les "leaderboards" toxiques, privilégier les défis collaboratifs.
- 💡 **Recommandation** : Implémenter un système de Karma lié à l'entraide (ex: réponses dans le Study Hub) et des badges "Open Badges" exportables vers LinkedIn.

**Mission : Architecture "Study Hub" & P2P (2024)**
- 📌 Stack Technique Recommandée : React + `react-pdf` (wrapper wrapper de PDF.js par wojtekmaj avec workers).
- 🔍 Meilleures Pratiques P2P & Notes :
  - **Annotations Séparées** : Stocker les annotations (XFDF) en base de données ou localement, liées par un hash, séparément du PDF (SVG/Canvas en surcouche).
  - **Sécurité P2P** : Vérification des fragments par hachage cryptographique (SHA-256) pour éviter l'altération des documents.
- 💡 **Recommandation** : Créer des couches logiques distinctes (`NoteList`, `Editor`, `PDFViewer`, `AnnotationLayer`) et séparer le brouillon local de l'état persistant synchronisé.

---

## 🚀 Prochaines Étapes Recommandées

### Sentinel
- [ ] Mettre en place un système de Rate Limiting (Supabase Edge Functions / Next.js Middleware) sur les inscriptions et la création de projets pour éviter le spam.
- [ ] **ACTION MANUELLE** : Activer "Leaked Password Protection" dans la console Supabase Auth.

### Aura
- [ ] Concevoir la page profil vendeur dans le Marketplace (`/marketplace/seller/[id]`).

### Atlas
- [ ] Explorer l'intégration d'un Chatbot IA d'assistance au projet avec RAG (Retrieval-Augmented Generation) sur les documents du "Study Hub".

---
*Mis à jour automatiquement par le système d'agents IA | Campus Connect*
