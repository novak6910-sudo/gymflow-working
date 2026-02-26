-- Align all tables to match what the app code needs
-- nutrition_logs: add log_date, serving_size (they may exist from 006, but add IF NOT EXISTS)
ALTER TABLE public.nutrition_logs
  ADD COLUMN IF NOT EXISTS serving_size TEXT,
  ADD COLUMN IF NOT EXISTS log_date DATE DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS protein NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS carbs NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fats NUMERIC DEFAULT 0;

-- water_intake: add log_date
ALTER TABLE public.water_intake
  ADD COLUMN IF NOT EXISTS log_date DATE DEFAULT CURRENT_DATE;

-- workout_plans: add missing columns the app uses
ALTER TABLE public.workout_plans
  ADD COLUMN IF NOT EXISTS duration_weeks INTEGER,
  ADD COLUMN IF NOT EXISTS days_per_week INTEGER,
  ADD COLUMN IF NOT EXISTS notes TEXT;

-- profiles: add full_name as alias for display_name, and total_xp alias for xp
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS total_xp INTEGER DEFAULT 0;

-- Sync existing data: copy display_name -> full_name, xp -> total_xp
UPDATE public.profiles SET full_name = display_name WHERE full_name IS NULL AND display_name IS NOT NULL;
UPDATE public.profiles SET total_xp = xp WHERE total_xp = 0 AND xp > 0;
