# Skill : Revue de Design Automatique (UX/UI)

Ce skill permet d'analyser l'interface pour s'assurer qu'elle respecte les standards Premium de Campus Connect.

## Instructions d'Exécution

1.  **Vérification de `global.css`** :
    - Rechercher les variables de thème (`--primary`, `--background`).
    - S'assurer que les couleurs ne sont pas des valeurs hexadécimales brutes dans les composants, mais des tokens.

2.  **Audit de l'Accessibilité** :
    - Vérifier les attributs `aria-label` sur tous les boutons interactifs.
    - S'assurer que le contraste est respecté sur les éléments de texte.

3.  **Analyse de la Hiérarchie Visuelle** :
    - S'assurer qu'il n'y a qu'un seul titre `<h1>` par page.
    - Vérifier l'utilisation des marges et paddings coherents (`p-4`, `p-6`).

4.  **Optimisation Glassmorphism** :
    - Rechercher les composants sans `backdrop-blur` ou `border-white/10`.
    - Proposer des corrections esthétiques.

## Rapport de Sortie
- Score d'Aesthétique (0-100).
- Liste des composants à améliorer visuellement.
- Snippets de code corrigés pour le design.
