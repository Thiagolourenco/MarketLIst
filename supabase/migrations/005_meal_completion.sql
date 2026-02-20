ALTER TABLE public.plan_meals
  ADD COLUMN IF NOT EXISTS is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_plan_meals_plan_completed
  ON public.plan_meals(plan_id, is_completed, sort_order);
