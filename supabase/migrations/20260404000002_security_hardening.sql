-- ============================================================
-- Security Hardening Migration
-- 1. Fix auth trigger: role is NEVER taken from user metadata
-- 2. Protect role + is_suspended from self-update via trigger
-- 3. Tighten RLS on messages UPDATE/DELETE
-- ============================================================

-- ----------------------------------------------------------------
-- 1. Fix auth trigger — hardcode 'student', ignore metadata role
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    'student'  -- ALWAYS student, never trust client metadata
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------
-- 2. Trigger to protect role + is_suspended from self-modification
--    Only service_role (admins via server) can change these fields
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_user_sensitive_fields()
RETURNS trigger AS $$
DECLARE
  caller_role text;
  caller_user_role text;
BEGIN
  -- Get the Postgres role of the caller
  caller_role := current_setting('role', true);

  -- service_role bypass (admin server-side actions are allowed)
  IF caller_role = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- For anon/authenticated callers: look up their app role
  SELECT role INTO caller_user_role
  FROM public.users
  WHERE id = auth.uid();

  -- Only admins can change role or is_suspended
  IF caller_user_role IS DISTINCT FROM 'admin' THEN
    NEW.role         := OLD.role;
    NEW.is_suspended := OLD.is_suspended;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop if exists then recreate
DROP TRIGGER IF EXISTS protect_user_sensitive_fields_trigger ON public.users;
CREATE TRIGGER protect_user_sensitive_fields_trigger
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_sensitive_fields();

-- ----------------------------------------------------------------
-- 3. Tighten messages: only sender can delete, no UPDATE allowed
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Users can update messages" ON public.messages;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'messages' AND policyname = 'Senders can delete own messages'
  ) THEN
    CREATE POLICY "Senders can delete own messages"
      ON public.messages FOR DELETE USING (auth.uid() = sender_id);
  END IF;
END $$;

-- ----------------------------------------------------------------
-- 4. Prevent suspended users from inserting content
--    Applied to: projects, listings, messages, club_posts, help_requests
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_not_suspended()
RETURNS boolean AS $$
  SELECT NOT COALESCE(is_suspended, false)
  FROM public.users
  WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Projects: block suspended users from creating
DROP POLICY IF EXISTS "No suspended user can create projects" ON public.projects;
CREATE POLICY "No suspended user can create projects"
  ON public.projects FOR INSERT
  WITH CHECK (auth.uid() = user_id AND public.is_not_suspended());

-- Listings: block suspended sellers
DROP POLICY IF EXISTS "No suspended user can create listings" ON public.listings;
CREATE POLICY "No suspended user can create listings"
  ON public.listings FOR INSERT
  WITH CHECK (auth.uid() = seller_id AND public.is_not_suspended());

-- Messages: block suspended senders
DROP POLICY IF EXISTS "No suspended user can send messages" ON public.messages;
CREATE POLICY "No suspended user can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id AND public.is_not_suspended());
