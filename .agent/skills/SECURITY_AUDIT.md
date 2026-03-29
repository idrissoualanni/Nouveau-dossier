# Skill : Audit de Sécurité Automatique

Ce skill permet d'automatiser l'analyse des vulnérabilités de Campus Connect.

## Instructions d'Exécution

1.  **Vérification des RLS via Supabase** :
    - Utiliser `list_tables` avec `verbose=true`.
    - Vérifier si `rls_enabled` est `true` pour CHAQUE table.
    - Si `false`, générer immédiatement une migration SQL `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.

2.  **Audit du Code Client** :
    - Utiliser `grep_search` pour trouver :
        - `.select('*')` (Vérifier si des données sensibles sont exposées).
        - `process.env.NEXT_PUBLIC_...` (S'assurer que ce ne sont pas des clés privées).

3.  **Analyse des Politiques de Mot de Passe** :
    - Vérifier que seules les tables nécessaires sont `public`.

## Rapport de Sortie
- Liste des tables vulnérables.
- Liste des fichiers exposant potentiellement des données.
- Niveau de Risque Global (Score 0-100).
