-- Migration: Add journey and resources to projects
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS journey text,
ADD COLUMN IF NOT EXISTS resources jsonb DEFAULT '[]'::jsonb;

-- Update RLS if necessary (usually inherited, but good to check)
COMMENT ON COLUMN public.projects.journey IS 'Le parcours détaillé de l''étudiant pour ce projet';
COMMENT ON COLUMN public.projects.resources IS 'Liste des ressources associées au projet (liens, docs, etc.)';
