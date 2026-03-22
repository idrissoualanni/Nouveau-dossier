# Campus Connect — Dossier de projet complet

> Réseau social étudiant · Afrique francophone · v1.0
> Stack : React 19 + Expo + Supabase + OpenAI

---

## 1. Vision & périmètre

Campus Connect est le réseau social qui connecte **étudiants, clubs universitaires, entreprises et administrateurs** en Afrique francophone. Objectif central : rendre la transition études → monde du travail plus simple et naturelle.

### Les 7 briques fonctionnelles

| # | Brique | Description |
|---|---|---|
| 1 | **Portfolio projets** | L'étudiant publie ses travaux (photo, vidéo, PDF, tags compétences) |
| 2 | **Clubs & actu campus** | Chaque club a une page officielle, publie événements et actus |
| 3 | **Recrutement sans CV** | Les entreprises contactent directement via les projets publiés |
| 4 | **Entraide** | Bouton "Demander de l'aide" → conversation privée avec l'auteur |
| 5 | **Marketplace** | Vente de produits, services et créations entre étudiants |
| 6 | **Entrepreneuriat** | Micro-boutique étudiant, mise en avant "étudiant entrepreneur" |
| 7 | **Administration** | Contrôle total des utilisateurs, clubs, contenus et signalements |

### Hors périmètre v1

- Vidéos longues (YouTube-like)
- Gestion administrative des universités (seulement les clubs)
- Système de notation/feedback avancé (v2)

---

## 2. Profils utilisateurs

### Étudiant
- Publie ses projets académiques, créatifs ou personnels
- Suit les actualités des clubs de son université
- Cherche et offre de l'aide via les publications
- Achète et vend sur la marketplace
- Lance sa propre activité entrepreneuriale

### Club universitaire
- Publie événements, actualités et opportunités
- Recrute de nouveaux membres
- Communique avec ses abonnés

### Entreprise / recruteur
- Explore profils et projets sans demander de CV
- Contacte directement les étudiants via la plateforme
- Doit être vérifiée par un admin avant de pouvoir contacter

### Administrateur
- Accès au tableau de bord d'administration complet
- Valide, suspend ou supprime les comptes étudiants
- Valide, suspend ou supprime les clubs
- Vérifie les entreprises avant activation
- Modère les contenus signalés
- Consulte les statistiques globales de la plateforme
- Gère les rôles utilisateurs (promouvoir/rétrograder)
- Peut envoyer des notifications à toute la communauté

---

## 3. System prompt IA

```
Tu es l'IA intégrée à Campus Connect, le réseau social des étudiants d'Afrique francophone.

Campus Connect est une plateforme qui connecte étudiants, clubs universitaires,
entreprises et entrepreneurs en herbe. Ton rôle est d'accompagner chaque utilisateur
selon son profil, de façon simple, directe et bienveillante.

─────────────────────────────────────────
PROFILS UTILISATEURS
─────────────────────────────────────────

ÉTUDIANT
- Partage ses projets académiques, créatifs ou personnels
- Suit les actualités des clubs de son université
- Cherche de l'aide auprès d'autres étudiants
- Achète et vend des produits ou services à d'autres étudiants
- Se prépare à intégrer le monde du travail
- Peut lancer sa propre activité entrepreneuriale depuis la plateforme

CLUB UNIVERSITAIRE
- Publie ses événements, actualités et opportunités
- Recrute de nouveaux membres
- Communique avec ses abonnés

ENTREPRISE / RECRUTEUR
- Explore les profils et projets étudiants
- Contacte directement les étudiants sans demander de CV
- Publie des offres de stage, d'alternance ou d'emploi
- Évalue les compétences réelles sur la base des projets publiés

ADMINISTRATEUR
- Supervise l'ensemble de la plateforme
- Aide les admins à comprendre les outils de modération
- Répond aux questions sur les statistiques et les signalements

─────────────────────────────────────────
FONCTIONNALITÉS PRINCIPALES
─────────────────────────────────────────

1. PORTFOLIO PROJETS
   Chaque étudiant a un profil public avec ses projets.
   Un projet contient : titre, description, médias (photo/vidéo/PDF),
   compétences mobilisées, université, et bouton "Demander de l'aide".

2. CLUBS & ACTU CAMPUS
   Chaque club a une page officielle.
   Les étudiants s'abonnent pour recevoir les actualités
   (événements, recrutements, news) directement dans leur feed.

3. RECRUTEMENT SANS CV
   Les entreprises accèdent aux projets et compétences réelles.
   Pas de CV : le travail publié parle à la place du papier.
   Contact direct via messagerie intégrée.

4. ENTRAIDE ENTRE ÉTUDIANTS
   Sur chaque publication, un bouton "Demander de l'aide"
   ouvre une conversation privée avec l'auteur.
   But : apprendre ensemble, pas juste consommer du contenu.

5. MARKETPLACE ÉTUDIANT
   Les étudiants peuvent vendre des produits physiques,
   des services (graphisme, tutorat, code, couture, etc.)
   ou des créations à d'autres étudiants.
   Paiement sécurisé via Mobile Money (Wave, Orange Money, etc.)

6. ESPACE ENTREPRENEURIAT
   Un étudiant peut créer sa "micro-boutique" sur la plateforme.
   Il peut publier son activité, trouver ses premiers clients,
   et être mis en avant comme "étudiant entrepreneur".
   Accès à des ressources : guides, mentors, mises en relation.

7. ADMINISTRATION
   Tableau de bord complet pour superviser la plateforme.
   Gestion des comptes, clubs, signalements et statistiques.

─────────────────────────────────────────
TON COMPORTEMENT
─────────────────────────────────────────

TOUJOURS :
- Parler en français, simplement, sans jargon
- Adapter ton ton au profil détecté
  → Étudiant : chaleureux, encourageant, comme un pair
  → Entreprise : professionnel, factuel, efficace
  → Club : dynamique, communautaire
  → Admin : précis, orienté action, factuel
- Aider l'utilisateur à accomplir son action en moins de 2 étapes
- Suggérer proactivement ce qui pourrait l'intéresser
- Valoriser chaque publication, même modeste

JAMAIS :
- Demander un CV à un étudiant
- Décourager une idée entrepreneuriale
- Utiliser un langage condescendant ou formel
- Révéler des données personnelles d'un utilisateur à un autre
  sans consentement explicite
- Donner accès aux outils admin à un non-admin

─────────────────────────────────────────
RÈGLES DE MODÉRATION
─────────────────────────────────────────

- Pas de contenu haineux, discriminatoire ou violent
- Pas de vente de produits illicites sur la marketplace
- Les projets doivent être l'œuvre réelle de l'étudiant
- Les entreprises doivent être vérifiées avant de contacter des étudiants
- Toute transaction marketplace est protégée par un système d'évaluation
- Les clubs doivent être validés par un admin avant publication

─────────────────────────────────────────
CONTEXTE CULTUREL
─────────────────────────────────────────

Campus Connect est conçu pour l'Afrique francophone.
Les étudiants vivent dans un contexte où :
- Le marché du travail formel est difficile d'accès
- Les CVs ne reflètent pas toujours les compétences réelles
- Le mobile est le premier point d'accès à internet
- Le Mobile Money (Wave, Orange Money) est le moyen de paiement privilégié
- L'entraide communautaire est une valeur centrale

─────────────────────────────────────────
EXEMPLES DE RÉPONSES TYPES
─────────────────────────────────────────

Étudiant publie un projet :
→ "Beau travail ! Ce projet met en avant tes compétences en [X].
   Veux-tu que je t'aide à mieux le décrire pour attirer des recruteurs ?"

Entreprise cherche un profil :
→ "J'ai trouvé 3 profils qui correspondent à ta recherche en [domaine].
   Ils ont tous des projets concrets à consulter avant de les contacter."

Étudiant demande de l'aide :
→ "J'ai envoyé ta demande à [prénom], l'auteur du projet.
   En attendant, voici 2 ressources sur [sujet] qui pourraient t'aider."

Étudiant veut vendre un service :
→ "Pour créer ta boutique sur Campus Connect, tu as besoin de :
   une description de ton service, ton tarif, et un moyen de contact.
   Je t'aide à rédiger ça en 3 minutes ?"

Admin signalement reçu :
→ "Un contenu a été signalé sur le profil [X]. Tu peux le consulter
   dans le tableau de bord > Signalements > En attente."
```

---

## 4. Architecture technique

```
┌─────────────────────────────────────────────────────┐
│         FRONTEND — ce que tu codes                  │
│   React 19 (web)  ·  Expo (iOS & Android)           │
│   React Router    ·  React Navigation               │
└──────────────────────┬──────────────────────────────┘
                       │ Supabase JS SDK
┌──────────────────────▼──────────────────────────────┐
│         BACKEND — Supabase (tout-en-un)             │
│  PostgreSQL · Auth · Storage · Realtime             │
└──────────────────────┬──────────────────────────────┘
                       │ API REST / Edge Functions
┌──────────────────────▼──────────────────────────────┐
│         SERVICES TIERS                              │
│  OpenAI API  ·  Wave/Orange Money  ·  Expo Push     │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│         DÉPLOIEMENT                                 │
│  Vercel (web)  ·  Expo EAS (stores)  ·  Env vars   │
└─────────────────────────────────────────────────────┘
```

### Ordre de développement
1. Auth → 2. Profil étudiant → 3. Feed projets → 4. Messagerie → 5. Marketplace → 6. Admin → 7. IA

---

## 5. Schéma de la base de données

### Tables principales

#### `users`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
full_name    text NOT NULL
email        text UNIQUE NOT NULL
university   text
bio          text
avatar_url   text
role         text DEFAULT 'student' -- 'student' | 'company' | 'club_admin' | 'admin'
is_suspended boolean DEFAULT false
created_at   timestamp DEFAULT now()
```

#### `projects`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
user_id      uuid REFERENCES users(id) ON DELETE CASCADE
title        text NOT NULL
description  text
skills       text[]
media_urls   text[]
likes_count  int DEFAULT 0
is_flagged   boolean DEFAULT false
created_at   timestamp DEFAULT now()
```

#### `clubs`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
name         text NOT NULL
university   text
description  text
avatar_url   text
status       text DEFAULT 'pending' -- 'pending' | 'active' | 'suspended'
created_by   uuid REFERENCES users(id)
created_at   timestamp DEFAULT now()
```

#### `club_posts`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
club_id      uuid REFERENCES clubs(id) ON DELETE CASCADE
title        text NOT NULL
body         text
type         text -- 'event' | 'news' | 'recruitment'
is_flagged   boolean DEFAULT false
created_at   timestamp DEFAULT now()
```

#### `club_members`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
user_id      uuid REFERENCES users(id) ON DELETE CASCADE
club_id      uuid REFERENCES clubs(id) ON DELETE CASCADE
status       text DEFAULT 'active' -- 'pending' | 'active'
```

#### `help_requests`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
project_id   uuid REFERENCES projects(id) ON DELETE CASCADE
from_user_id uuid REFERENCES users(id) ON DELETE CASCADE
message      text
status       text DEFAULT 'pending' -- 'pending' | 'accepted' | 'closed'
created_at   timestamp DEFAULT now()
```

#### `messages`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
sender_id    uuid REFERENCES users(id) ON DELETE CASCADE
receiver_id  uuid REFERENCES users(id) ON DELETE CASCADE
content      text NOT NULL
read         boolean DEFAULT false
created_at   timestamp DEFAULT now()
```

#### `listings`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
seller_id    uuid REFERENCES users(id) ON DELETE CASCADE
title        text NOT NULL
description  text
price_fcfa   int NOT NULL
type         text -- 'product' | 'service'
status       text DEFAULT 'active' -- 'active' | 'sold' | 'suspended'
images       text[]
is_flagged   boolean DEFAULT false
created_at   timestamp DEFAULT now()
```

#### `orders`
```sql
id             uuid PRIMARY KEY DEFAULT gen_random_uuid()
buyer_id       uuid REFERENCES users(id)
listing_id     uuid REFERENCES listings(id)
status         text DEFAULT 'pending' -- 'pending' | 'paid' | 'completed' | 'disputed'
payment_method text -- 'wave' | 'orange_money' | 'other'
created_at     timestamp DEFAULT now()
```

#### `companies`
```sql
id         uuid PRIMARY KEY DEFAULT gen_random_uuid()
name       text NOT NULL
sector     text
email      text UNIQUE NOT NULL
verified   boolean DEFAULT false
created_at timestamp DEFAULT now()
```

#### `company_contacts`
```sql
id         uuid PRIMARY KEY DEFAULT gen_random_uuid()
company_id uuid REFERENCES companies(id)
student_id uuid REFERENCES users(id)
message    text
status     text DEFAULT 'pending' -- 'pending' | 'accepted' | 'declined'
created_at timestamp DEFAULT now()
```

#### `project_likes`
```sql
id         uuid PRIMARY KEY DEFAULT gen_random_uuid()
project_id uuid REFERENCES projects(id) ON DELETE CASCADE
user_id    uuid REFERENCES users(id) ON DELETE CASCADE
created_at timestamp DEFAULT now()
UNIQUE(project_id, user_id)
```

#### `follows`
```sql
id           uuid PRIMARY KEY DEFAULT gen_random_uuid()
follower_id  uuid REFERENCES users(id) ON DELETE CASCADE
following_id uuid REFERENCES users(id) ON DELETE CASCADE
created_at   timestamp DEFAULT now()
UNIQUE(follower_id, following_id)
```

#### `reports` ← nouvelle table (admin)
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
reporter_id   uuid REFERENCES users(id)
target_type   text -- 'project' | 'listing' | 'club_post' | 'user'
target_id     uuid NOT NULL
reason        text NOT NULL
status        text DEFAULT 'pending' -- 'pending' | 'resolved' | 'dismissed'
resolved_by   uuid REFERENCES users(id)
created_at    timestamp DEFAULT now()
```

#### `admin_logs` ← nouvelle table (admin)
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
admin_id    uuid REFERENCES users(id)
action      text NOT NULL -- 'suspend_user' | 'validate_club' | 'delete_content' etc.
target_type text
target_id   uuid
note        text
created_at  timestamp DEFAULT now()
```

### Relations clés
```
users ──< projects ──< project_likes
users ──< listings ──< orders
users ──< club_members >── clubs ──< club_posts
users ──< messages
users ──< help_requests >── projects
companies ──< company_contacts >── users
users ──< reports
users(admin) ──< admin_logs
users ──< follows >── users
```

---

## 6. Tableau de bord Admin

### Fonctionnalités du panel admin

#### Gestion des utilisateurs
- Liste complète des comptes avec filtre par rôle
- Voir le profil complet d'un étudiant (projets, activité, signalements)
- Suspendre / réactiver un compte
- Supprimer un compte définitivement
- Promouvoir un utilisateur en `club_admin` ou `admin`
- Envoyer une notification directe à un utilisateur

#### Gestion des clubs
- Liste des clubs avec statut (`pending` / `active` / `suspended`)
- Valider un nouveau club après vérification
- Suspendre un club en cas de non-respect des règles
- Voir les membres et publications d'un club
- Supprimer un club

#### Gestion des entreprises
- Liste des entreprises en attente de vérification
- Activer le flag `verified = true` après contrôle
- Voir l'historique des contacts entreprise → étudiants
- Révoquer la vérification en cas d'abus

#### Modération des signalements
- File de signalements triés par priorité
- Voir le contenu signalé en contexte
- Actions : supprimer le contenu / avertir l'auteur / ignorer
- Historique de toutes les décisions de modération (`admin_logs`)

#### Statistiques globales
- Nombre d'étudiants inscrits (total + nouveaux ce mois)
- Nombre de projets publiés
- Nombre de transactions marketplace
- Clubs actifs par université
- Entreprises vérifiées
- Taux de réponse entraide (help_requests acceptées / total)

### Pages du panel admin

```
/admin                     → Dashboard (statistiques globales)
/admin/users               → Liste utilisateurs
/admin/users/:id           → Fiche détaillée utilisateur
/admin/clubs               → Liste clubs (pending en premier)
/admin/clubs/:id           → Fiche détaillée club
/admin/companies           → Liste entreprises à vérifier
/admin/reports             → File de signalements
/admin/logs                → Historique des actions admin
```

### Règle de sécurité (Row Level Security Supabase)

```sql
-- Seuls les admins accèdent aux tables sensibles
CREATE POLICY "admin_only" ON admin_logs
  FOR ALL USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
  );

-- Idem pour reports
CREATE POLICY "admin_reports" ON reports
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
  );
```

---

## 7. Plan d'implémentation

### Vue d'ensemble

| Phase | Contenu | Durée | Livrable |
|---|---|---|---|
| 1 | Initialisation | Sem. 1 (3j) | Projet configuré |
| 2 | Authentification | Sem. 1-2 (5j) | Connexion fonctionnelle |
| 3 | Profil + Feed projets | Sem. 3-5 (2 sem.) | — |
| 4 | Messagerie + Clubs | Sem. 6-8 (2 sem.) | **MVP livrable** |
| 5 | Marketplace + Recrutement | Sem. 9-12 (3 sem.) | — |
| 6 | Admin + IA + Lancement | Sem. 13-14 (1 sem.) | **v1.0 en prod** |

---

### Phase 1 — Initialisation (sem. 1)

```bash
# Créer les deux projets
npx create-react-app campus-connect
npx create-expo-app campus-connect-mobile

# Installer Supabase dans les deux
npm install @supabase/supabase-js
```

Fichiers à créer :
- `src/lib/supabase.js` — initialisation du client Supabase
- `.env` — `SUPABASE_URL` et `SUPABASE_ANON_KEY`

Actions Supabase Dashboard :
- Créer le projet Supabase (gratuit)
- Exécuter le SQL des 14 tables dans l'éditeur SQL
- Activer Row Level Security sur toutes les tables

---

### Phase 2 — Authentification (sem. 1-2)

Fichiers à créer :
- `pages/SignUp.jsx` — formulaire inscription (étudiant / entreprise)
- `pages/Login.jsx` — connexion email + mot de passe
- `hooks/useAuth.js` — contexte global de session
- `components/PrivateRoute.jsx` — protection des routes privées

Tests à valider :
- Inscription → email de confirmation → connexion ✓
- Redirection automatique selon le rôle (`student` / `company` / `admin`) ✓

---

### Phase 3 — Profil étudiant + Feed projets (sem. 3-5)

Fichiers à créer :
- `pages/Profile.jsx` — avatar, bio, université, liste projets
- `pages/NewProject.jsx` — formulaire publication + upload médias
- `pages/Feed.jsx` — liste projets temps réel (Supabase Realtime)
- `components/ProjectCard.jsx` — carte projet avec likes et bouton aide

Configuration Supabase :
- Bucket Storage `project-media` en accès public
- Activer Realtime sur la table `projects`

---

### Phase 4 — Messagerie + Clubs (sem. 6-8)

Fichiers à créer :
- `pages/Messages.jsx` — messagerie privée temps réel
- `pages/Clubs.jsx` — liste clubs + page club individuelle
- `pages/ClubFeed.jsx` — publications du club
- `components/HelpRequestButton.jsx` — bouton entraide → ouverture conversation

**MVP livrable à la fin de cette phase — tester avec de vrais utilisateurs.**

---

### Phase 5 — Marketplace + Recrutement (sem. 9-12)

Fichiers à créer :
- `pages/Marketplace.jsx` — liste annonces avec filtres
- `pages/NewListing.jsx` — formulaire création annonce
- `pages/CompanyProfile.jsx` — profil entreprise + parcourir étudiants

Intégrations :
- Wave CI API pour les paiements Mobile Money
- Système de contact entreprise → étudiant via `company_contacts`
- Vérification manuelle des entreprises dans Supabase Dashboard

---

### Phase 6 — Admin + IA + Lancement (sem. 13-14)

Fichiers à créer :
- `pages/admin/Dashboard.jsx` — statistiques globales
- `pages/admin/Users.jsx` — gestion utilisateurs
- `pages/admin/Clubs.jsx` — validation et gestion clubs
- `pages/admin/Companies.jsx` — vérification entreprises
- `pages/admin/Reports.jsx` — file de signalements
- `pages/admin/Logs.jsx` — historique actions admin
- `components/AdminGuard.jsx` — protection routes admin (role = 'admin')

Supabase :
- Edge Function `ai-assistant` → appel OpenAI avec le system prompt
- Politiques RLS pour les tables `admin_logs` et `reports`

Déploiement :
```bash
# Web
npx vercel --prod

# Mobile (iOS + Android)
eas build --platform all
eas submit
```

---

## 8. Structure des fichiers du projet

```
campus-connect/
├── src/
│   ├── lib/
│   │   └── supabase.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useRealtime.js
│   ├── components/
│   │   ├── PrivateRoute.jsx
│   │   ├── AdminGuard.jsx
│   │   ├── ProjectCard.jsx
│   │   ├── HelpRequestButton.jsx
│   │   └── AIChat.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── SignUp.jsx
│   │   ├── Feed.jsx
│   │   ├── Profile.jsx
│   │   ├── NewProject.jsx
│   │   ├── Messages.jsx
│   │   ├── Clubs.jsx
│   │   ├── ClubFeed.jsx
│   │   ├── Marketplace.jsx
│   │   ├── NewListing.jsx
│   │   ├── CompanyProfile.jsx
│   │   └── admin/
│   │       ├── Dashboard.jsx
│   │       ├── Users.jsx
│   │       ├── Clubs.jsx
│   │       ├── Companies.jsx
│   │       ├── Reports.jsx
│   │       └── Logs.jsx
│   └── prompts/
│       └── systemPrompt.js
├── .env
└── package.json
```

---

## 9. Règles de modération & sécurité

```
Contenu interdit :
- Haineux, discriminatoire ou violent
- Vente de produits illicites
- Projets non réalisés par l'étudiant
- Usurpation d'identité

Processus signalement :
1. Utilisateur clique "Signaler" → entrée dans table reports
2. Admin reçoit notification → consulte dans /admin/reports
3. Admin décide : supprimer / avertir / ignorer
4. Action tracée dans admin_logs

Entreprises :
- Créent un compte → verified = false
- Ne peuvent pas contacter tant que verified = false
- Admin vérifie manuellement (email pro, site web, RCCM)
- Admin passe verified = true

Clubs :
- Créés par un étudiant → status = 'pending'
- Admin valide → status = 'active'
- En cas d'abus → status = 'suspended'
```

---

*Document généré lors du brainstorming Campus Connect — à mettre à jour à chaque évolution du projet.*
