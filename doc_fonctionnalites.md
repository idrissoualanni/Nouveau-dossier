# 📖 Guide des Fonctionnalités - Campus Connect

Ce document répertorie les fonctions clés du projet, leurs emplacements et les tables Supabase utilisées.

---

## 🚀 Projets (Feed & Découverte)

### Aimer un projet (Like)
- **Fichier** : `src/components/ProjectCard.tsx`
- **Fonction** : `handleLike`
- **Table** : `project_likes`
- **Effet** : Ajoute/Supprime un like et incrémente la réputation de l'auteur via la fonction RPC `increment_reputation`.

### Partager un projet
- **Fichier** : `src/components/ProjectCard.tsx`
- **Fonction** : `handleShare`
- **API** : `navigator.clipboard.writeText`
- **Effet** : Copie l'URL du projet dans le presse-papier.

---

## 🏛️ Clubs & Associations

### Rejoindre / Quitter un club
- **Fichier** : `src/components/ClubDetailClient.tsx`
- **Fonction** : `handleJoinLeave`
- **Table** : `club_members`
- **Effet** : Ajoute ou retire une ligne d'adhésion. Envoie une notification au créateur du club lors d'une adhésion.

### Partager un club
- **Fichier** : `src/components/ClubDetailClient.tsx`
- **Fonction** : `handleShare`
- **API** : `navigator.clipboard.writeText`

---

## 📅 Agenda & Événements

### Création d'événement
- **Fichier** : `src/components/NewEventModal.tsx`
- **Fonction** : `handleSubmit`
- **Table** : `events`
- **Rôles** : Restreint aux admins et délégués de clubs.

### Inscription à un événement
- **Fichier** : `src/components/CalendarClient.tsx`
- **Fonction** : `handleRegister` (via `TicketModal.tsx`)
- **Table** : `event_registrations`

---

## 🤝 Entraide (Tutorat)

### Proposer de l'aide
- **Fichier** : `src/components/HelpRequestModal.tsx`
- **Fonction** : `handleSubmit`
- **Tables** : `help_requests` & `notifications`

---

## 📧 Système de Notifications

### Envoi manuel de notification
- Utilisé partout avec `supabase.from('notifications').insert({...})`.
- **Colonnes clés** : `user_id` (destinataire), `title`, `content`, `type`, `link`.
