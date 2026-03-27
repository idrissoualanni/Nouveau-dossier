-- 20260322000003_profiles_and_documents.sql
-- Add missing columns to users table (extending it to be the profile table)
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS major text,
ADD COLUMN IF NOT EXISTS skills text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS github_url text,
ADD COLUMN IF NOT EXISTS linkedin_url text,
ADD COLUMN IF NOT EXISTS portfolio_url text,
ADD COLUMN IF NOT EXISTS banner_color text DEFAULT 'blue',
ADD COLUMN IF NOT EXISTS location text,
ADD COLUMN IF NOT EXISTS is_open_to_work boolean DEFAULT false;

-- Create user_documents table
CREATE TABLE IF NOT EXISTS public.user_documents (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title        text NOT NULL,
  category     text NOT NULL,
  description  text,
  file_url     text NOT NULL,
  file_type    text,
  file_size    int,
  is_public    boolean DEFAULT true,
  created_at   timestamptz DEFAULT now()
);

-- Enable RLS for user_documents
ALTER TABLE public.user_documents ENABLE ROW LEVEL SECURITY;

-- Policies for user_documents
CREATE POLICY "Public documents are viewable by everyone"
  ON public.user_documents FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can create their own documents"
  ON public.user_documents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own documents"
  ON public.user_documents FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own documents"
  ON public.user_documents FOR DELETE
  USING (auth.uid() = user_id);

-- Storage setup (if not already handled via UI)
-- Note: Insert into storage.buckets for user-documents and avatars
INSERT INTO storage.buckets (id, name, public) 
VALUES ('user-documents', 'user-documents', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public access to documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'user-documents');

CREATE POLICY "Users can upload their own documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'user-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own documents"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'user-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public access to avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
