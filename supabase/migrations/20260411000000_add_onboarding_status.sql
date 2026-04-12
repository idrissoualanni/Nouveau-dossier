-- Migration: Add onboarding_completed flag
-- This flag is used to track whether a user has completed the onboarding flow.

ALTER TABLE public.users 
ADD COLUMN onboarding_completed boolean DEFAULT false;

-- Si une entreprise est en attente de vérification, on la marquera plus facilement
-- Mais pas besoin de toucher à la table company ou reports ici.
