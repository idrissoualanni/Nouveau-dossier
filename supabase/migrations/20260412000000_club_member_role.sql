-- Add role column to club_members for moderator management
ALTER TABLE public.club_members
  ADD COLUMN IF NOT EXISTS role text DEFAULT 'member'
  CHECK (role IN ('member', 'moderator'));
