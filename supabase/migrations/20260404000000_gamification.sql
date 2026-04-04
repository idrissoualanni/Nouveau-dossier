-- 20260404000000_gamification.sql
-- Ensure reputation columns exist in users (public.users)
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS reputation_points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS streak_days INTEGER DEFAULT 0;

-- Create an index for visibility strategy (sorting by reputation)
CREATE INDEX IF NOT EXISTS users_reputation_idx ON public.users (reputation_points DESC);

-- Create user_badges table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    badge_type TEXT NOT NULL,
    awarded_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, badge_type)
);

-- RLS for user_badges
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Badges are viewable by everyone" 
ON public.user_badges FOR SELECT 
USING (true);

-- Only service role or triggers should award badges, but for client-side prototype:
CREATE POLICY "Users can see their own badge updates" 
ON public.user_badges FOR ALL 
USING (auth.uid() = user_id);
