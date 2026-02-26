-- Add missing columns to nutrition_logs and water_intake, and fix workout_plans schema
ALTER TABLE public.nutrition_logs
  ADD COLUMN IF NOT EXISTS serving_size TEXT,
  ADD COLUMN IF NOT EXISTS log_date DATE NOT NULL DEFAULT CURRENT_DATE;

ALTER TABLE public.water_intake
  ADD COLUMN IF NOT EXISTS log_date DATE NOT NULL DEFAULT CURRENT_DATE;

ALTER TABLE public.workout_plans
  ADD COLUMN IF NOT EXISTS duration_weeks INTEGER,
  ADD COLUMN IF NOT EXISTS days_per_week INTEGER,
  ADD COLUMN IF NOT EXISTS notes TEXT;
