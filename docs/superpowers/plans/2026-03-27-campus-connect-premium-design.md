# Refonte Visuelle Premium Campus Connect Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harmoniser l'intégralité du site avec l'esthétique immersive Blue Indigo de la page de login.

**Architecture:** Application d'une couche globale de background immersif via `globals.css`, refonte de la `Navbar` pour un aspect Glassmorphism premium, et standardisation des composants de contenu (Cartes).

**Tech Stack:** Next.js, Tailwind CSS v4, Lucide React, Framer Motion.

---

### Task 1: Mise à jour de la Fondation CSS (Identité Blue/Indigo)

**Files:**
- Modify: `apps/web/src/app/globals.css`

- [ ] **Step 1: Définir les variables de thème finales**
Mettre à jour les variables `:root` et `.dark` avec les teintes exactes de la spécification.

```css
:root {
  --primary: oklch(0.55 0.22 262); 
  --background: oklch(1 0 0);
  /* ... */
}
.dark {
  --background: oklch(0.129 0.042 264.695); /* Slate-950 */
  --primary: oklch(0.60 0.21 245);
  /* ... */
}
```

- [ ] **Step 2: Implémenter le Layout Global Immersif**
Ajouter les effets de lueur (`glows`) et le dégradé de fond dans le `layout.tsx` ou via `globals.css` sur le `body`.

- [ ] **Step 3: Commit**
```bash
git add apps/web/src/app/globals.css
git commit -m "style: update visual foundation to premium blue indigo"
```

### Task 2: Refonte de la Navbar (Glassmorphism)

**Files:**
- Modify: `apps/web/src/components/Navbar.tsx`

- [ ] **Step 1: Appliquer le style dépoli (Glassmorphism)**
Mettre à jour le header pour utiliser `bg-background/80`, `backdrop-blur-xl` et une bordure `border-white/5`.

- [ ] **Step 2: Harmoniser le Logo et les Boutons**
Mettre à jour les gradients du logo et les styles de boutons pour utiliser la nouvelle couleur `primary`.

- [ ] **Step 3: Commit**
```bash
git add apps/web/src/components/Navbar.tsx
git commit -m "style: modernize navbar with glassmorphism"
```

### Task 3: Harmonisation du Feed et des Cartes

**Files:**
- Modify: `apps/web/src/app/feed/page.tsx`
- Modify: `apps/web/src/components/ProductCard.tsx`

- [ ] **Step 1: Nettoyer le fond du Feed**
S'assurer que la page `/feed` laisse transparaître le background immersif global.

- [ ] **Step 2: Appliquer le style premium aux cartes**
Mettre à jour les cartes pour un aspect plus léger (bg-white/[0.02]) et des ombres douces.

- [ ] **Step 3: Commit**
```bash
git add apps/web/src/app/feed/page.tsx apps/web/src/components/ProductCard.tsx
git commit -m "style: harmonize feed and cards with immersive theme"
```
