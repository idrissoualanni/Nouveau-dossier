-- =============================================================================
-- Migration : Tables manquantes + corrections sécurité
-- Campus Connect — 2026-04-10
-- =============================================================================
-- Formalise les tables existantes en production mais absentes des migrations,
-- et corrige 3 failles de sécurité dans les RLS policies.
-- =============================================================================


-- ─────────────────────────────────────────────────────────────────────────────
-- FEATURE 1 : Feed / Projets — Commentaires
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.project_comments (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  uuid        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES public.users(id)    ON DELETE CASCADE,
  content     text        NOT NULL,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE public.project_comments ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'project_comments' AND policyname = 'Comments are viewable by everyone') THEN
    CREATE POLICY "Comments are viewable by everyone"
      ON public.project_comments FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'project_comments' AND policyname = 'Users can post comments') THEN
    CREATE POLICY "Users can post comments"
      ON public.project_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'project_comments' AND policyname = 'Users can delete own comments') THEN
    CREATE POLICY "Users can delete own comments"
      ON public.project_comments FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_project_comments_project_id ON public.project_comments(project_id);
CREATE INDEX IF NOT EXISTS idx_project_comments_user_id    ON public.project_comments(user_id);


-- ─────────────────────────────────────────────────────────────────────────────
-- FEATURE 2 : Carrières — Offres d'emploi & Candidatures
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.job_offers (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id   uuid        REFERENCES public.users(id) ON DELETE CASCADE,
  title        text        NOT NULL,
  description  text,
  location     text,
  type         text        CHECK (type IN ('stage', 'cdi', 'cdd', 'freelance', 'alternance')),
  skills       text[]      DEFAULT '{}',
  salary_range text,
  is_active    boolean     DEFAULT true,
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE public.job_offers ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'job_offers' AND policyname = 'Job offers viewable by everyone') THEN
    CREATE POLICY "Job offers viewable by everyone"
      ON public.job_offers FOR SELECT USING (is_active = true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'job_offers' AND policyname = 'Companies can manage their offers') THEN
    CREATE POLICY "Companies can manage their offers"
      ON public.job_offers FOR ALL USING (auth.uid() = company_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_job_offers_company_id ON public.job_offers(company_id);
CREATE INDEX IF NOT EXISTS idx_job_offers_is_active  ON public.job_offers(is_active);

-- Candidatures

CREATE TABLE IF NOT EXISTS public.job_applications (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id     uuid        NOT NULL REFERENCES public.job_offers(id) ON DELETE CASCADE,
  student_id   uuid        NOT NULL REFERENCES public.users(id)      ON DELETE CASCADE,
  cover_letter text,
  status       text        DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'viewed')),
  created_at   timestamptz DEFAULT now(),
  UNIQUE(offer_id, student_id)
);

ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'job_applications' AND policyname = 'Students can see their own applications') THEN
    CREATE POLICY "Students can see their own applications"
      ON public.job_applications FOR SELECT USING (auth.uid() = student_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'job_applications' AND policyname = 'Companies can see applications to their offers') THEN
    CREATE POLICY "Companies can see applications to their offers"
      ON public.job_applications FOR SELECT USING (
        EXISTS (
          SELECT 1 FROM public.job_offers
          WHERE id = offer_id AND company_id = auth.uid()
        )
      );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'job_applications' AND policyname = 'Students can apply') THEN
    CREATE POLICY "Students can apply"
      ON public.job_applications FOR INSERT WITH CHECK (auth.uid() = student_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'job_applications' AND policyname = 'Companies can update application status') THEN
    CREATE POLICY "Companies can update application status"
      ON public.job_applications FOR UPDATE USING (
        EXISTS (
          SELECT 1 FROM public.job_offers
          WHERE id = offer_id AND company_id = auth.uid()
        )
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_job_applications_offer_id   ON public.job_applications(offer_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_student_id ON public.job_applications(student_id);


-- ─────────────────────────────────────────────────────────────────────────────
-- FEATURE 3 : Clubs — Annonces
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.club_announcements (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id    uuid        NOT NULL REFERENCES public.clubs(id)  ON DELETE CASCADE,
  author_id  uuid        NOT NULL REFERENCES public.users(id)  ON DELETE CASCADE,
  title      text        NOT NULL,
  content    text        NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.club_announcements ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'club_announcements' AND policyname = 'Club members can see announcements') THEN
    CREATE POLICY "Club members can see announcements"
      ON public.club_announcements FOR SELECT USING (
        EXISTS (
          SELECT 1 FROM public.club_members
          WHERE club_id = public.club_announcements.club_id
            AND user_id = auth.uid()
            AND status = 'active'
        )
      );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'club_announcements' AND policyname = 'Club admins can post announcements') THEN
    CREATE POLICY "Club admins can post announcements"
      ON public.club_announcements FOR INSERT WITH CHECK (
        auth.uid() = author_id AND
        EXISTS (
          SELECT 1 FROM public.clubs
          WHERE id = club_id AND created_by = auth.uid()
        )
      );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'club_announcements' AND policyname = 'Club admins can delete announcements') THEN
    CREATE POLICY "Club admins can delete announcements"
      ON public.club_announcements FOR DELETE USING (auth.uid() = author_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_club_announcements_club_id ON public.club_announcements(club_id);


-- ─────────────────────────────────────────────────────────────────────────────
-- FEATURE 4 : Tutorat — Séances entre étudiants
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.tutoring_sessions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id    uuid        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  student_id   uuid        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject      text        NOT NULL,
  description  text,
  status       text        DEFAULT 'pending'
                           CHECK (status IN ('pending', 'accepted', 'completed', 'cancelled')),
  scheduled_at timestamptz,
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE public.tutoring_sessions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tutoring_sessions' AND policyname = 'Users can see their own tutoring sessions') THEN
    CREATE POLICY "Users can see their own tutoring sessions"
      ON public.tutoring_sessions FOR SELECT USING (
        auth.uid() = mentor_id OR auth.uid() = student_id
      );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tutoring_sessions' AND policyname = 'Students can request tutoring') THEN
    CREATE POLICY "Students can request tutoring"
      ON public.tutoring_sessions FOR INSERT WITH CHECK (auth.uid() = student_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tutoring_sessions' AND policyname = 'Participants can update session status') THEN
    CREATE POLICY "Participants can update session status"
      ON public.tutoring_sessions FOR UPDATE USING (
        auth.uid() = mentor_id OR auth.uid() = student_id
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_tutoring_sessions_mentor_id  ON public.tutoring_sessions(mentor_id);
CREATE INDEX IF NOT EXISTS idx_tutoring_sessions_student_id ON public.tutoring_sessions(student_id);


-- ─────────────────────────────────────────────────────────────────────────────
-- FEATURE 5 : Coworking — Salles d'étude virtuelles
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.study_rooms (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL,
  subject     text,
  created_by  uuid        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  is_active   boolean     DEFAULT true,
  max_members int         DEFAULT 10,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE public.study_rooms ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'study_rooms' AND policyname = 'Active rooms are visible to authenticated users') THEN
    CREATE POLICY "Active rooms are visible to authenticated users"
      ON public.study_rooms FOR SELECT USING (is_active = true AND auth.uid() IS NOT NULL);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'study_rooms' AND policyname = 'Users can create rooms') THEN
    CREATE POLICY "Users can create rooms"
      ON public.study_rooms FOR INSERT WITH CHECK (auth.uid() = created_by);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'study_rooms' AND policyname = 'Owners can update rooms') THEN
    CREATE POLICY "Owners can update rooms"
      ON public.study_rooms FOR UPDATE USING (auth.uid() = created_by);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'study_rooms' AND policyname = 'Owners can delete rooms') THEN
    CREATE POLICY "Owners can delete rooms"
      ON public.study_rooms FOR DELETE USING (auth.uid() = created_by);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_study_rooms_created_by ON public.study_rooms(created_by);
CREATE INDEX IF NOT EXISTS idx_study_rooms_is_active  ON public.study_rooms(is_active);


-- ─────────────────────────────────────────────────────────────────────────────
-- CORRECTIONS SÉCURITÉ
-- ─────────────────────────────────────────────────────────────────────────────

-- FIX 1 : notifications INSERT — with_check: true permettait de créer des
-- notifications pour n'importe quel user_id sans être authentifié.
DROP POLICY IF EXISTS "Authenticated users can create notifications" ON public.notifications;
DROP POLICY IF EXISTS "Anyone can insert notifications"              ON public.notifications;

CREATE POLICY "Authenticated users can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);


-- FIX 2 : notifications type CHECK — 'info' utilisé dans le code (ProjectCard)
-- mais absent du CHECK, causant des erreurs silencieuses.
ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE public.notifications
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN (
    'like', 'comment', 'message', 'event_invite',
    'club_join', 'system', 'help_request', 'follow', 'info'
  ));


-- FIX 3 : projects double INSERT policy — logique OR permettait à un user
-- suspendu de satisfaire la policy sans vérification de suspension.
DROP POLICY IF EXISTS "Users can create their own projects" ON public.projects;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'projects'
      AND policyname = 'No suspended user can create projects'
  ) THEN
    CREATE POLICY "No suspended user can create projects"
      ON public.projects FOR INSERT
      WITH CHECK (auth.uid() = user_id AND public.is_not_suspended());
  END IF;
END $$;
