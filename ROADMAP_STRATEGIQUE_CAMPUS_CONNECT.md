# Vision Stratégique et Plan d'Action : Campus Connect 2.0

## 1. Contexte : Le Pipeline "Edu-to-Work"
La vision à long terme pour Campus Connect est de passer d'une simple plateforme de partage de documents à un **réseau de recrutement prédictif basé sur la preuve de compétence (Proof of Skill)**.
L'objectif est de résoudre le "problème de l'œuf et de la poule" typique des marketplaces (comment attirer les entreprises sans étudiants, et vice versa) en appliquant la stratégie : **"Viens pour l'outil (réussir ses examens), reste pour le réseau (trouver un emploi)"**.

## 2. La Stratégie d'Acquisition (Le "Cheval de Troie")

### Phase 1 : L'Outil de Survie Académique (Priorité actuelle)
Rendre Campus Connect indispensable au quotidien de l'étudiant pour battre les outils génériques comme ChatGPT ou Google Drive.
- **Aura Hyper-Locale :** L'IA ne donne pas des réponses génériques, elle répond en se basant EXCLUSIVEMENT sur les documents du professeur X de l'université Y.
- **Fichiers Hyper-Contextualisés :** Organisation rigoureuse par année, semestre, et professeur. L'étudiant trouve *exactement* l'examen de l'année précédente.
- **Utilitaires Quotidiens :** (Optionnel) Intégration d'emplois du temps, menus, annonces pour créer l'habitude d'ouvrir l'application tous les jours.

### Phase 2 : Le Portfolio Silencieux (Le "Proof of Skill")
Pendant que l'étudiant utilise l'application pour réviser, la plateforme cartographie ses compétences réelles.
- Aura évalue la complexité des questions posées par l'étudiant.
- Le système note la qualité des documents partagés (via les votes des autres).
- Tout cela génère un "Score de Compétence Pratique" caché qui vaut plus qu'un simple diplôme sur un CV.

### Phase 3 : La Monétisation B2B (Le Piège Doré)
Une fois qu'une masse critique d'étudiants est active, la plateforme est ouverte aux entreprises qui paient un abonnement SaaS pour un accès VIP aux meilleurs talents certifiés par l'IA.

---

## 3. Plan d'Action Produit (Roadmap)

### Étape 1 : Amélioration d'Aura (L'avantage injuste)
- [ ] Permettre à l'étudiant d'attacher un PDF local (déjà sur Campus Connect) dans le chat avec Aura.
- [ ] Aura génère des quiz ou aide à réviser en se basant sur ce document précis (RAG).

### Étape 2 : Le Profil "Alumni" & Parcours Pro
- [ ] Ajouter une section "Expériences" et "Parcours" sur le profil étudiant.
- [ ] Afficher les "Compétences validées par Campus Connect" (basées sur l'activité).
- [ ] Bouton "Demander un mentorat" sur les profils d'anciens élèves.

### Étape 3 : L'Espace Entreprise
- [ ] Créer des "Pages Entreprises" (Hubs) affichant tous les anciens du campus qui y travaillent actuellement.
- [ ] Mur d'annonces de stages/emplois exclusifs à l'université.

---

## 4. Architecture Technique (Mises à jour nécessaires)

### A. Base de données (Supabase)
Nouvelles tables à prévoir pour soutenir cette bascule :
1. **`companies`** : id, nom, logo_url, description, secteur.
2. **`experiences`** : id, profile_id, company_id, titre_poste, date_debut, date_fin, type (stage, CDI).
3. **`skills` & `profile_skills`** : Traquage des compétences déclarées (et celles calculées par l'IA).
4. **`mentorship_requests`** : Pour gérer les mises en relation étudiantes -> alumni.

### B. Moteur d'IA (Aura V2)
L'architecture d'Aura doit évoluer pour intégrer le **RAG (Retrieval-Augmented Generation)**.
1. Au lieu d'envoyer seulement la prompt à l'API (OpenAI/Google), on doit d'abord extraire le texte des PDF locaux.
2. Découper ce texte et le stocker sous forme vectorielle pour retrouver les informations pertinentes rapidement.

---

## 5. Outils et Technologies Requis

Pour réaliser ce plan avec la stack actuelle de Campus Connect (Next.js, Supabase, Tailwind), voici les ajouts nécessaires :

*   **Pour la base de données vectorielle (Indispensable pour l'Aura locale) :**
    *   **Supabase `pgvector`** : L'extension native de PostgreSQL sur Supabase qui permet de stocker les "embeddings" (le texte des cours converti en chiffres pour l'IA). Cela évite de payer un service externe comme Pinecone.
*   **Pour l'orchestration IA (RAG) :**
    *   **LangChain.js** ou **LlamaIndex.ts** : Des librairies Javascript pour connecter vos documents locaux à l'IA, gérer le découpage du texte (chunking) et créer la discussion contextuelle.
*   **Pour le parsing de documents :**
    *   Un outil pour extraire le texte propre des PDF uploadés par les étudiants (ex: `pdf-parse` en Node.js, ou l'API d'Unstructured.io).

---

## 6. Architecture de Scalabilité (Objectif 1000 Utilisateurs Simultanés)

Pour supporter 1000 utilisateurs actifs sans compromettre les performances (notamment le temps de réponse d'Aura et du chargement des documents), l'architecture doit être optimisée sur les 3 couches suivantes :

### A. Couche Frontend (Next.js)
1. **Rendu Statique (SSG/ISR) :** Les pages communes (hub campus, annuaire des cours) doivent utiliser la génération statique ou incrémentale (ISR). Seules les pages dynamiques (feed personnel, profil personnel, chat Aura) utilisent le rendu côté serveur ou client (SSR/CSR).
2. **Cache Vercel / CDN :** Utilisation agressive du cache CDN via Vercel pour les assets et les réponses d'API qui ne changent pas souvent.
3. **Optimisation UI & Pagination :** Implémentation stricte du *Virtual Scrolling* (défilement virtuel) pour la timeline ou les listes infinies, et une pagination (`limit=20`) sur toutes les requêtes d'Aura et de documents.

### B. Couche Base de Données (Supabase)
Le danger principal à 1000 utilisateurs simultanés est la surcharge et le "lock-out" des connexions à la base de données.
1. **Connection Pooling (PgBouncer/Supavisor) :** Activer impérativement le pooler de connexion Supabase (URL avec port 6543) pour Prisma ou les appels d'API. Cela permet de multiplexer des milliers de requêtes sur quelques connexions physiques.
2. **Indexation PostgreSQL :** Cibler les champs les plus utilisés dans le WHERE de vos requêtes (`profile_id`, `department`, `created_at`) et créer des index B-Tree pour éviter les *sequential scans* lents.
3. **Mise en Cache côté Serveur :** Utiliser **Redis** (par exemple Upstash) pour mémoriser temporairement les "Profils Populaires", "Top Documents de la semaine".

### C. Couche Média et Fichiers (Cloudinary/Supabase Storage)
1. **Uploads Directs au Client (Direct-to-Cloud) :** Aucun document lourd (PDF, vidéo) ne doit passer par votre serveur Next.js. Le client (frontend) réclame une URL pré-signée cryptographique, puis uploade directement le fichier au service de stockage (Cloudinary ou AWS S3).
2. **Miniatures à la volée :** Génération côté serveur des aperçus des documents très légers pour la timeline.

### D. File d'Attente pour l'IA (Aura)
Si 500 étudiants posent une question en même temps lors d'une session de révision, les limites (Rate Limits) des LLM exploseront.
1. **Architecture Asynchrone :** Les requêtes longues d'Aura doivent être envoyées à une file d'attente (ex: Upstash QStash, BullMQ, ou via Inngest).
2. **Streaming & Server-Sent Events :** Renvoyer la réponse d'Aura par morceaux (streaming texte) pour que l'étudiant voie que le bot écrit en direct, réduisant l'impression d'attente.

### E. Couche Temps Réel (Likes, Chat & Notifications)
Pour que les interactions (likes, commentaires, follow) s'affichent instantanément chez tout le monde sans avoir à rafraîchir la page, il faut une infrastructure basée sur les WebSockets :
1. **Supabase Realtime (L'outil recommandé) :** Puisque vous utilisez déjà Supabase, c'est l'outil parfait. Il permet au frontend de s'abonner ('subscribe') aux changements de la base (ex: dès qu'une ligne est ajoutée dans `comments`, l'UI de tous ceux qui regardent le document se met à jour).
2. **Mises à jour Optimistes (Optimistic UI avec React Query/SWR) :** Indispensable ! Lorsqu'un étudiant clique sur "Like", le cœur devient rouge *immédiatement* sur son écran, avant même que la requête n'atteigne le serveur. Cela donne l'illusion d'une vitesse absolue (0 milliseconde de latence).
3. **Partitionnement des "Channels" (Canaux) :** À 1000 utilisateurs, il ne faut surtout pas que tout le monde reçoive tous les événements de tout le site. On crée des "Rooms" : les utilisateurs ne reçoivent les mises à jour en temps réel que pour le document ou le profil qu'ils sont *actuellement* en train de regarder.

### F. Couche API et Requêtage (Transition vers GraphQL)
À mesure que la plateforme se complexifie (profils enrichis d'expériences, documents avec commentaires, flux de followers), les requêtes REST classiques multiplient les appels réseau, ce qui ralentit l'application (surtout sur mobile). La solution stratégique passe par GraphQL :
1. **L'atout Supabase (`pg_graphql`) :** Il n'est pas nécessaire de changer de base de données. Supabase expose **déjà** une API GraphQL générée automatiquement à partir de vos tables PostgreSQL via l'extension `pg_graphql`.
2. **Efficacité Absolue (No Over-fetching) :** GraphQL permet au front-end d'exiger exactement ce dont il a besoin (ex: Profil de l'étudiant + ses 5 derniers documents + ses expériences pro) en un **seul et unique appel réseau**, réduisant drastiquement le temps de chargement.
3. **Intégration Frontend :** Utiliser **Apollo Client** (ou **urql**) dans Next.js. Ces outils gèrent non seulement les requêtes GraphQL, mais automatisent aussi le cache local et se lient parfaitement avec **TypeScript** pour éviter les bugs de données manquantes sur les composants React.