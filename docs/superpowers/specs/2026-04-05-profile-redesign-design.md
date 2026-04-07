auss# Design Spec — Profile Redesign & Nouvelles Pages

**Date :** 2026-04-05  
**Projet :** Campus Connect — Réseau social étudiant africain francophone  
**Scope :** Redesign complet de la page profil + 3 nouvelles pages (/discover, /leaderboard, /notifications)

---

## Contexte

La page profil actuelle manque d'engagement visuel et d'UX sociale. L'objectif est de créer une expérience qui retient les utilisateurs, s'inspire des meilleures pratiques de LinkedIn, Instagram et X, et reste cohérente avec l'identité dark/indigo du design system existant.

Contrainte transversale : **aucun emoji dans l'interface.**

---

## Schéma existant confirmé

Toutes les colonnes utilisées existent déjà dans la base — **aucune migration requise pour le redesign du profil.**

**Table `users`** (champs pertinents) :
```
id, full_name, email, major, bio, avatar_url, role,
skills (text[]), github_url, linkedin_url, portfolio_url,
banner_color (text), banner_url, location, university,
is_open_to_work (bool), is_entrepreneur (bool),
reputation_points (int), streak_days (int), verified (bool)
```

**Table `follows`** : `follower_id uuid`, `following_id uuid`

**Table `notifications`** : `id, title, content, type, is_read (bool), link, created_at`  
— avec abonnement Realtime (déjà utilisé dans `NotificationDropdown`)

**Table `user_badges`** : `id, user_id, badge_type, awarded_at`

**Absence confirmée** : pas de table `reputation_transactions` — le leaderboard se basera uniquement sur `users.reputation_points` (classement all-time).

---

## 1. Page Profil `/profile` et `/profile/[id]`

### 1.1 Structure globale (layout Instagram + LinkedIn)

```
[Banner pleine largeur]
[Avatar chevauchant le bas du banner] [Nom + meta + stats + actions]
[Bio — bloc citation avec bordure gauche]
[Badges "Open to Work" / "Entrepreneur" + liens externes + skills]
[Section Succes & Distinctions (si badges > 0)]
[Navigation onglets sticky]
[Contenu de l'onglet actif]
```

### 1.2 Banner

- Hauteur : `h-56` mobile / `h-72` desktop
- Fond : dégradé basé sur `profile.banner_color` (bleu si null)
- Photo : `profile.banner_url`, rendue en `mix-blend-luminosity opacity-30` par-dessus le dégradé
- Bas : fondu vers `#020617`
- Owner : boutons "Banniere" et "Editer" en haut à droite (`bg-black/40 backdrop-blur-md`)

### 1.3 Avatar

- Taille : `w-28 h-28 sm:w-48 sm:h-48`
- Forme : `rounded-[1.5rem] sm:rounded-[2rem]` (carré arrondi)
- Anneau gradient selon `reputation_points` :
  - 0–49 : blanc/gris subtil
  - 50–199 : vert émeraude
  - 200–499 : bleu ciel
  - 500–999 : or/ambre
  - 1000+ : rose/rouge
- Pill réputation en bas de l'avatar
- Owner : overlay caméra au hover
- Positionnement : `-mt-14 sm:-mt-20` (chevauche le bas du banner)

### 1.4 Bloc identité (à droite de l'avatar)

**Nom :** `text-3xl sm:text-5xl font-black uppercase italic tracking-tight`  
**Vérification :** `CheckCircle` icon si `verified`

**Métadonnées** (ligne, séparées par `|`) :
`university` · `major` · `location` · `ROLE_LABELS[role]`

**Bande de stats** :
- Abonnés (depuis `follows` count) | Points (`reputation_points`) | Streak jours (si `streak_days > 0`)
- Chiffres en `text-xl font-black`

**Actions :**
- Owner : aucun bouton (édition dans le banner)
- Visiteur : "Suivre" / "Abonne·e" (toggle via table `follows`) + "Message" (lien `/messages`)

### 1.5 Bio, badges contextuels, liens et skills

- Bio : bloc `border-l-2 border-primary/25`, texte `italic text-white/45`, entre guillemets
- Pills contextuels (sans emoji, avec icone Lucide) :
  - "Open to Work" (`Briefcase`) si `is_open_to_work`
  - "Entrepreneur" (`Zap`) si `is_entrepreneur`
- Liens : "Portfolio" (`Globe`), "GitHub" (`Globe`), "LinkedIn" (`Globe`) — `text-[9px] uppercase`, couleur au hover
- Skills : `profile.skills.slice(0, 8)` en chips, `+ N` si plus

### 1.6 Section Succes & Distinctions

Rendue par `ProfileBadges` **sous le bloc identité, hors des onglets**.
- Si `badges.length === 0` : section absente (pas d'état vide visible)
- Si badges : titre "Succes & Distinctions" + grille `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`

### 1.7 Navigation onglets

**Sticky** (`top-16 sm:top-20 z-30`) avec `backdrop-blur-xl bg-[#020617]/80`.

Design **pill/segmented control** :
- Conteneur : `inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] overflow-x-auto`
- Actif : `bg-primary text-white shadow-lg shadow-primary/20`
- Inactif : `text-white/30 hover:text-white/60 hover:bg-white/5`
- Count badge : `px-1.5 py-0.5 rounded text-[8px]` à droite du label

| id | Label | Visible |
|---|---|---|
| `projects` | Projets | Toujours |
| `documents` | Ressources | Toujours |
| `clubs` | Clubs | Toujours |
| `agenda` | Agenda | Toujours |
| `requests` | Entraide | Owner si `helpRequests.length > 0` |

### 1.8 Onglet Projets — Cards détaillées

Grille `grid-cols-1 md:grid-cols-2`, gap `gap-4`.

Chaque card (`bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4`) :
```
[Thumbnail 48×48 dégradé couleur]  [Titre — font-black text-sm]
                                    [Description — 2 lignes, text-white/50]
                                    [Tags skills — pills indigo text-[9px]]
                                    [likes_count · created_at]
```
- Hover : `hover:border-white/[0.12] hover:bg-white/[0.05]`
- Owner : bouton "Nouveau projet" (lien `/projects/new`) en haut à droite de la section
- Etat vide : message sobre centré

### 1.9 Onglet Ressources

Composant `ProfileDocuments` — pas de redesign structurel, uniquement alignement visuel avec le nouveau thème.

### 1.10 Onglet Clubs

Composant `ProfileClubs` — idem, alignement visuel uniquement.

### 1.11 Onglet Agenda

Composant `CalendarClient` (dynamic import existant) — inchangé.

### 1.12 Etats chargement et erreur

- Loading : skeleton rectangles animés pour banner, avatar, nom, stats, cards
- Profil introuvable : message centré sobre, bouton retour

---

## 2. Page `/discover` — Decouvrir

### But
Permettre de trouver d'autres membres. Moteur de croissance du réseau.

### Source de données
- Recherche : Algolia (déjà intégré dans le projet via `algoliasearch`)
- Fallback : requête Supabase `users` avec `ilike` sur `full_name`, `university`, `major`
- "Meme universite" : lire `profile.university` du user courant via `supabase.auth.getUser()` + requête `users`

### Layout
```
[Barre de recherche]
[Filtres pills horizontaux — scroll horizontal sur mobile]
[Grille de cartes profil]
```

### Barre de recherche
- `bg-white/[0.04] border border-white/[0.07] rounded-xl px-4 py-3`
- Placeholder : "Rechercher un etudiant, une competence, une universite..."
- Debounce 300ms

### Filtres pills
Scrollables horizontalement, `flex gap-2 overflow-x-auto pb-1 scrollbar-hide` :
- Tous · Dev · Design · Finance · Marketing · IA · Open to Work
- Villes : Dakar · Abidjan · Bamako · Douala · Lomé

### Grille de cartes
`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`, gap `gap-4`.

Chaque carte :
```
[Avatar 56×56 centré]
[Nom — font-black text-sm]
[Role + Universite — text-xs text-white/40]
[Niveau reputation — pill coloré]
[Bouton Suivre / Abonne·e]
```

### Pagination
- Offset-based : `range(0, 19)`, `range(20, 39)`, etc.
- Bouton "Voir plus" en bas (pas d'infinite scroll natif pour éviter la complexité)

### Tri
Bouton discret : "Nouveaux membres" (order by `created_at DESC`) | "Les plus actifs" (order by `reputation_points DESC`) | "Meme universite" (filtre sur `university` du user courant)

---

## 3. Page `/leaderboard` — Classement

### But
Créer de la compétition saine, pousser les utilisateurs à revenir.

### Source de données
- Table `users`, colonne `reputation_points`
- **Pas de filtrage temporel** (pas de `reputation_transactions`)
- Filtres disponibles : Par universite (`university`), Par domaine (`major`), Global (défaut)

### Layout
```
[En-tete : titre + filtres pills]
[Podium top 3]
[Liste rang 4+]
[Barre fixe en bas : position de l'utilisateur connecte si hors top affiché]
```

### Podium top 3
- Ordre colonnes : 2e (gauche) · 1er (centre, barre plus haute) · 3e (droite)
- Chaque : avatar + nom + `reputation_points` pts
- Couleurs : or (`text-amber-400`) · argent (`text-slate-400`) · bronze (`text-amber-700`)
- Pas d'icone trophee — uniquement la couleur

### Liste classement (rang 4+)
`rang | avatar 32×32 | nom + universite | reputation_points pts`
- Ligne du user connecté : `bg-primary/5 border border-primary/20 rounded-lg`

### Position fixe
Si le user connecté est hors du top affiché (top 20 par défaut) :
- Barre fixe en bas de page : `fixed bottom-0 ... bg-[#020617]/90 backdrop-blur-md`
- Contenu : `Votre rang : #XX — 210 pts`

---

## 4. Page `/notifications` — Centre de notifications

### Source de données
- Table `notifications` : `id, title, content, type, is_read, link, created_at`
- Abonnement Realtime (pattern identique à `NotificationDropdown`)
- `mark_as_read` : `UPDATE notifications SET is_read = true WHERE user_id = $me`

### Layout
```
[En-tete : "Notifications" + bouton "Tout marquer comme lu"]
[Onglets filtrage]
[Liste groupee par jour]
```

### Onglets
Tous · Non lues · Mentions · Projets · Reseau  
(filtrage client-side sur le champ `type`)

### Mapping types → icone Lucide
| type | Icone |
|---|---|
| `like` | `Heart` |
| `follow` | `UserPlus` |
| `club_event` | `Calendar` |
| `badge` | `Award` |
| `message` | `MessageCircle` |
| `help` | `HelpCircle` |
| défaut | `Bell` |

### Carte notification
```
[Icone type 16×16]  [Avatar source 28×28]  [title + content — text-sm]  [heure relative]
```
- Non lue : `border-l-2 border-primary` + `bg-white/[0.02]`
- Clic : `link` si non-null → router.push, puis mark as read

### Groupage par jour
Sections : "Aujourd'hui" · "Hier" · "Cette semaine" · "Plus ancien"

### Etat vide
Message centré sobre par onglet.

---

## 5. Fichiers a modifier / creer

### Modifies
| Fichier | Changement |
|---|---|
| `src/components/profile/ProfileHeader.tsx` | Redesign complet (banner + avatar + bloc identite + bio + links + skills) |
| `src/components/profile/ProfileTabs.tsx` | Design pill/segmented control |
| `src/components/profile/ProfileProjects.tsx` | Cards detaillees 2 colonnes |
| `src/components/profile/ProfileBadges.tsx` | Supprime etat vide si 0 badges |
| `src/components/profile/ProfileDocuments.tsx` | Alignement visuel theme |
| `src/components/profile/ProfileClubs.tsx` | Alignement visuel theme |
| `src/components/ProfileClient.tsx` | Ajustements layout global + skeleton |

### Crees
| Fichier | Role |
|---|---|
| `src/app/discover/page.tsx` | Page serveur (metadata + wrap client) |
| `src/components/DiscoverClient.tsx` | Recherche + filtres + grille |
| `src/app/leaderboard/page.tsx` | Page serveur (metadata + wrap client) |
| `src/components/LeaderboardClient.tsx` | Podium + liste + barre fixe |
| `src/app/notifications/page.tsx` | Page serveur (metadata + wrap client) |
| `src/components/NotificationsClient.tsx` | Liste + onglets + mark as read |

### Navbar
Ajouter liens "Decouvrir" et "Notifications" dans `Navbar.tsx` (desktop et mobile).

---

## 6. Contraintes techniques

- **Responsive :** mobile-first. Grilles : 1 col sous `sm:`, 2-4 cols au-dessus.
- **Pas d'emojis** dans le code JSX ou les strings UI — icones Lucide uniquement.
- **Auth :** les 3 nouvelles pages sont privées — couvertes par le middleware existant (toute route hors `publicRoutes` est redirigée vers `/login`).
- **Design system :** `cn()`, `bg-primary`, `border-white/[X]`, `text-white/[X]` — pas de couleurs hardcodées sauf dégradés de banner.
- **Accessibilité :** `aria-label` sur tous les boutons icon-only, `alt` sur tous les avatars.
- **Performance :** `dynamic()` avec `ssr: false` pour `CalendarClient` (déjà en place).
