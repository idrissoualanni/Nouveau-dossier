---
description: Workflow d'audit et de correction continue pour Campus Connect
---

# Agent de Correction : Guide de Maintenance

Ce workflow doit être systématiquement suivi lors des phases de révision ou avant chaque déploiement majeur.

## 1. Audit de Sécurité Automatisé
- [ ] Lancer `npm run health-check` (Script `scripts/check_health.ts`).
- [ ] Vérifier que toutes les tables ont le flag `rls_enabled: true`.
- [ ] Confirmer que les clés API critiques ne sont pas exposées en clair.

## 2. Intégrité des Données & Contenu
- [ ] **Wiki** : Scanner les 5 derniers articles pour vérifier l'orthographe et la navigation.
- [ ] **Documents** : S'assurer que les nouveaux PDF ne dépassent pas 10MB (optimisation).
- [ ] **Marketplace** : Vérifier que les annonces signalées sont traitées.

## 3. Cohérence visuelle (UI/UX)
- [ ] Vérifier l'accessibilité (contraste des boutons, labels ARIA).
- [ ] S'assurer que les icônes `lucide-react` sont consistantes.
- [ ] Vérifier la responsivité sur le format mobile.

## 4. Cycle d'Amélioration (Evo Agent)
- [ ] Identifier une faiblesse récurrente dans les dernières sessions.
- [ ] **Mise à jour** : Ajouter une nouvelle règle de détection dans ce workflow pour ne plus répéter l'erreur.
