# Campus Connect - Spécifications de Conception (Phases 1 & 2)

## 1. Vue d'ensemble du périmètre
Ce document détaille l'architecture logicielle et les flux d'authentification pour les phases 1 (Initialisation) et 2 (Authentification) du réseau social "Campus Connect".

L'objectif est de mettre en place les fondations techniques solides pour supporter à la fois la version Web et la version Mobile avec une base de données commune.

## 2. Architecture des Dépôts (Monorepo)

Nous utiliserons **Turborepo** pour gérer l'ensemble des projets dans un seul dépôt (Monorepo).

### Structure des dossiers
- `apps/web` : Application Web utilisant **Next.js (App Router)**. L'interface utilisateur sera construite avec **Tailwind CSS** et **Shadcn UI** pour un rendu professionnel et rapide.
- `apps/mobile` : Application Mobile en React Native utilisant le framework **Expo** et **Expo Router**.
- `packages/shared` : Le composant clé de l'architecture. Ce module contiendra :
  - Les types de base de données générés à partir de Supabase (`types.ts`).
  - L'initialisation du client Supabase partagé entre le web et le mobile.
  - La logique métier de l'application (ex. les appels d'API, les fonctions métier d'authentification).

**Rationale (Choix technique)** :
Nous avons écarté le "Partage Total" de l'UI (ex: Solito/Tamagui) au profit d'un partage strict de la logique uniquement. Cela permet de conserver une excellente expérience utilisateur native sur le web et sur le mobile sans souffrir des contraintes visuelles multiplateformes.

## 3. Base de données et Sécurité (Supabase)

L'entièreté du back-end sera gérée par **Supabase**.

### Initialisation
- Les 14 tables prévues au dossier de conception seront déployées via le système de **Migrations SQL** de Supabase, ce qui permet un historique de modifications propre et le déploiement local facile pour d'autres développeurs.

### Synchronisation Authentification / Base de données
- Un **Trigger SQL** sera mis en place afin d'écouter les nouvelles inscriptions (via Supabase Auth).
- À chaque nouvelle inscription, une ligne correspondante sera insérée automatiquement dans la table publique `users`, avec le rôle associé (étudiant par défaut).

## 4. Flux d'Authentification (Auth Flow)

L'authentification reposera sur le module natif de Supabase Auth en Email + Mot de passe.

### Gestion des Rôles et Redirection
Le comportement lors de la connexion est régi par le type d'utilisateur défini :
1. **Étudiant (`student`)** : Rôle par défaut lors de l'inscription. Redirection immédiate vers le `/feed`.
2. **Entreprise (`company`)** : Lors de l'inscription, le compte est marqué comme *Non vérifié*.
   - Si non vérifié : redirection vers `/pending-verification` avec impossibilité d'agir sur la plateforme.
   - Si vérifié (approuvé manuellement par l'admin) : redirection vers `/feed` ou `/company/dashboard`.
3. **Administrateur (`admin`)** : Redirection garantie vers `/admin/dashboard`.

### Row Level Security (RLS)
La sécurité des données est garantie directement à la base, et non pas par le frontend.
Les règles RLS Supabase s'assureront que :
- Un étudiant ne peut modifier que ses propres projets.
- L'administration (ex: logs, signalements) est inatteignable par toute personne n'ayant pas la valeur `admin` dans la table `users`.
- Les entreprises non-vérifiées sont bloquées en écriture sur les requêtes de messages.
