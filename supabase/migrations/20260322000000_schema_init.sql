-- Campus Connect - Schema Init Migration
-- Phase 1: All 14 tables from the design spec

-- 1. Users
CREATE TABLE public.users (
  id           uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name    text NOT NULL,
  email        text UNIQUE NOT NULL,
  university   text,
  bio          text,
  avatar_url   text,
  role         text DEFAULT 'student' CHECK (role IN ('student', 'company', 'club_admin', 'admin')),
  is_suspended boolean DEFAULT false,
  created_at   timestamptz DEFAULT now()
);

-- 2. Projects
CREATE TABLE public.projects (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid REFERENCES public.users(id) ON DELETE CASCADE,
  title        text NOT NULL,
  description  text,
  skills       text[],
  media_urls   text[],
  likes_count  int DEFAULT 0,
  is_flagged   boolean DEFAULT false,
  created_at   timestamptz DEFAULT now()
);

-- 3. Clubs
CREATE TABLE public.clubs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  university   text,
  description  text,
  avatar_url   text,
  status       text DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
  created_by   uuid REFERENCES public.users(id),
  created_at   timestamptz DEFAULT now()
);

-- 4. Club Posts
CREATE TABLE public.club_posts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id      uuid REFERENCES public.clubs(id) ON DELETE CASCADE,
  title        text NOT NULL,
  body         text,
  type         text CHECK (type IN ('event', 'news', 'recruitment')),
  is_flagged   boolean DEFAULT false,
  created_at   timestamptz DEFAULT now()
);

-- 5. Club Members
CREATE TABLE public.club_members (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid REFERENCES public.users(id) ON DELETE CASCADE,
  club_id      uuid REFERENCES public.clubs(id) ON DELETE CASCADE,
  status       text DEFAULT 'active' CHECK (status IN ('pending', 'active'))
);

-- 6. Help Requests
CREATE TABLE public.help_requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  from_user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  message      text,
  status       text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'closed')),
  created_at   timestamptz DEFAULT now()
);

-- 7. Messages
CREATE TABLE public.messages (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id    uuid REFERENCES public.users(id) ON DELETE CASCADE,
  receiver_id  uuid REFERENCES public.users(id) ON DELETE CASCADE,
  content      text NOT NULL,
  read         boolean DEFAULT false,
  created_at   timestamptz DEFAULT now()
);

-- 8. Listings (Marketplace)
CREATE TABLE public.listings (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id    uuid REFERENCES public.users(id) ON DELETE CASCADE,
  title        text NOT NULL,
  description  text,
  price_fcfa   int NOT NULL,
  type         text CHECK (type IN ('product', 'service')),
  status       text DEFAULT 'active' CHECK (status IN ('active', 'sold', 'suspended')),
  images       text[],
  is_flagged   boolean DEFAULT false,
  created_at   timestamptz DEFAULT now()
);

-- 9. Orders
CREATE TABLE public.orders (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id       uuid REFERENCES public.users(id),
  listing_id     uuid REFERENCES public.listings(id),
  status         text DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'completed', 'disputed')),
  payment_method text CHECK (payment_method IN ('wave', 'orange_money', 'other')),
  created_at     timestamptz DEFAULT now()
);

-- 10. Companies
CREATE TABLE public.companies (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  sector     text,
  email      text UNIQUE NOT NULL,
  verified   boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 11. Company Contacts
CREATE TABLE public.company_contacts (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id),
  student_id uuid REFERENCES public.users(id),
  message    text,
  status     text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at timestamptz DEFAULT now()
);

-- 12. Project Likes
CREATE TABLE public.project_likes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- 13. Follows
CREATE TABLE public.follows (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id  uuid REFERENCES public.users(id) ON DELETE CASCADE,
  following_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  created_at   timestamptz DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- 14. Reports
CREATE TABLE public.reports (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id   uuid REFERENCES public.users(id),
  target_type   text CHECK (target_type IN ('project', 'listing', 'club_post', 'user')),
  target_id     uuid NOT NULL,
  reason        text NOT NULL,
  status        text DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
  resolved_by   uuid REFERENCES public.users(id),
  created_at    timestamptz DEFAULT now()
);

-- 15. Admin Logs
CREATE TABLE public.admin_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    uuid REFERENCES public.users(id),
  action      text NOT NULL,
  target_type text,
  target_id   uuid,
  note        text,
  created_at  timestamptz DEFAULT now()
);

-- ========================================
-- ROW LEVEL SECURITY
-- ========================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- Users: everyone can read profiles, users can update their own
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.users FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE USING (auth.uid() = id);

-- Projects: everyone can read, owners can CRUD
CREATE POLICY "Projects are viewable by everyone"
  ON public.projects FOR SELECT USING (true);

CREATE POLICY "Users can create their own projects"
  ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON public.projects FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON public.projects FOR DELETE USING (auth.uid() = user_id);

-- Admin-only tables
CREATE POLICY "Admin only: admin_logs"
  ON public.admin_logs FOR ALL USING (
    auth.uid() IN (SELECT id FROM public.users WHERE role = 'admin')
  );

CREATE POLICY "Admin only: reports select"
  ON public.reports FOR SELECT USING (
    auth.uid() IN (SELECT id FROM public.users WHERE role = 'admin')
    OR auth.uid() = reporter_id
  );

CREATE POLICY "Anyone can create a report"
  ON public.reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Messages: only sender/receiver can see
CREATE POLICY "Users can see their own messages"
  ON public.messages FOR SELECT USING (
    auth.uid() = sender_id OR auth.uid() = receiver_id
  );

CREATE POLICY "Users can send messages"
  ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
