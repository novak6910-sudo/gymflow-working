-- Create xp_actions table
CREATE TABLE IF NOT EXISTS public.xp_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('generate_plan', 'save_plan', 'log_food', 'daily_complete')),
  xp_earned INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.xp_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "xp_actions_select_own" ON public.xp_actions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "xp_actions_insert_own" ON public.xp_actions FOR INSERT WITH CHECK (auth.uid() = user_id);
