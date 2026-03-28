# Spécification du Design Premium Campus Connect

**Date** : 2026-03-27
**Topic** : Refonte Visuelle Premium (Blue/Indigo Immersif)

## 1. Direction Artistique
Le design est de type **Immersif & Atmosphérique**, s'inspirant de la page de login existante. Il privilégie la profondeur visuelle, le contraste élevé et les micro-interactions fluides.

## 2. Système de Couleurs (Bleu Indigo)
L'identité visuelle repose sur un équilibre précis entre le bleu électrique et l'indigo profond.

- **Background Sombre** : `Slate-950` avec dégradé radial (`via-blue-900/10`).
- **Primaire (Bleu Indigo)** : `oklch(0.55 0.22 262)` (ex: `#4f46e5`).
- **Surface (Glassmorphism)** : `oklch(1 0 0 / 3%)` avec `backdrop-blur-xl` et bordures `border-white/5`.
- **Accents (Vibrant Blue)** : `blue-500` (`#3b82f6`) pour les hover states.

## 3. Composants Clés
### 3.1. Navbar (Refonte)
- Position fixe avec `backdrop-filter: blur(20px)`.
- Fond `bg-background/80` (Slate-950 avec opacité).
- Logo avec gradient `from-primary to-indigo-600` et effet de lueur au survol.

### 3.2. Background Immersif (Layout Global)
- Ajout de deux conteneurs de lueur (`glows`) en arrière-plan :
  - Haut gauche : `bg-primary/20 blur-[120px]`.
  - Bas droite : `bg-indigo-500/10 blur-[100px]`.

### 3.3. Cartes de Contenu
- Retrait des bordures rigides sur les cartes du flux (Feed).
- Utilisation de `bg-white/[0.02]` avec bordures subtiles au survol.
- Typographie `Geist` ou `Inter` avec un espacement (tracking) ajusté pour un aspect plus moderne.

## 4. Plan de Migration
1. Mise à jour de `globals.css` (Variables & Global Layout).
2. Refonte de `src/components/Navbar.tsx`.
3. Application du style immersif sur `src/app/feed/page.tsx` et `MarketplaceClient.tsx`.
4. Tests de contraste et d'accessibilité.
