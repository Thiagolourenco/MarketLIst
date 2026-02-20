-- ============================================
-- MIGRACAO: Planos semanais e receitas geradas por IA
-- ============================================
-- Depende de: 002_grocery_lists.sql

-- =========================
-- 1) WEEK PLANS
-- =========================
CREATE TABLE IF NOT EXISTS public.week_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_list_id UUID REFERENCES public.grocery_lists(id) ON DELETE SET NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'generated' CHECK (status IN ('generated', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_week_plans_user_created
  ON public.week_plans(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_week_plans_source_list
  ON public.week_plans(source_list_id);

-- =========================
-- 2) PLAN MEALSr
-- =========================
CREATE TABLE IF NOT EXISTS public.plan_meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.week_plans(id) ON DELETE CASCADE,
  day_index INT NOT NULL CHECK (day_index BETWEEN 0 AND 6),
  meal_type TEXT NOT NULL CHECK (meal_type IN ('lunch', 'dinner')),
  title TEXT NOT NULL,
  summary TEXT,
  prep_time_minutes INT NOT NULL DEFAULT 30,
  image_prompt TEXT,
  image_url TEXT,
  ai_tip TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_plan_meals_plan
  ON public.plan_meals(plan_id, day_index, meal_type);

-- =========================
-- 3) MEAL INGREDIENTS
-- =========================
CREATE TABLE IF NOT EXISTS public.meal_ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES public.plan_meals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity TEXT,
  unit TEXT,
  is_from_list BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meal_ingredients_meal
  ON public.meal_ingredients(meal_id, sort_order);

-- =========================
-- 4) MEAL STEPS
-- =========================
CREATE TABLE IF NOT EXISTS public.meal_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES public.plan_meals(id) ON DELETE CASCADE,
  step_number INT NOT NULL,
  title TEXT,
  description TEXT NOT NULL,
  estimated_minutes INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (meal_id, step_number)
);

CREATE INDEX IF NOT EXISTS idx_meal_steps_meal
  ON public.meal_steps(meal_id, step_number);

-- =========================
-- 5) updated_at TRIGGERS
-- =========================
DROP TRIGGER IF EXISTS trg_week_plans_updated_at ON public.week_plans;
CREATE TRIGGER trg_week_plans_updated_at
  BEFORE UPDATE ON public.week_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_plan_meals_updated_at ON public.plan_meals;
CREATE TRIGGER trg_plan_meals_updated_at
  BEFORE UPDATE ON public.plan_meals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_meal_ingredients_updated_at ON public.meal_ingredients;
CREATE TRIGGER trg_meal_ingredients_updated_at
  BEFORE UPDATE ON public.meal_ingredients
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_meal_steps_updated_at ON public.meal_steps;
CREATE TRIGGER trg_meal_steps_updated_at
  BEFORE UPDATE ON public.meal_steps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================
-- 6) RLS
-- =========================
ALTER TABLE public.week_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plan_meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_steps ENABLE ROW LEVEL SECURITY;

-- week_plans
CREATE POLICY "week_plans_select_own"
  ON public.week_plans FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "week_plans_insert_own"
  ON public.week_plans FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "week_plans_update_own"
  ON public.week_plans FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "week_plans_delete_own"
  ON public.week_plans FOR DELETE
  USING (auth.uid() = user_id);

-- plan_meals (via week_plans ownership)
CREATE POLICY "plan_meals_select_own"
  ON public.plan_meals FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.week_plans wp
      WHERE wp.id = plan_meals.plan_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "plan_meals_insert_own"
  ON public.plan_meals FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.week_plans wp
      WHERE wp.id = plan_meals.plan_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "plan_meals_update_own"
  ON public.plan_meals FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.week_plans wp
      WHERE wp.id = plan_meals.plan_id
      AND wp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.week_plans wp
      WHERE wp.id = plan_meals.plan_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "plan_meals_delete_own"
  ON public.plan_meals FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.week_plans wp
      WHERE wp.id = plan_meals.plan_id
      AND wp.user_id = auth.uid()
    )
  );

-- meal_ingredients (via plan_meals ownership)
CREATE POLICY "meal_ingredients_select_own"
  ON public.meal_ingredients FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_ingredients.meal_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "meal_ingredients_insert_own"
  ON public.meal_ingredients FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_ingredients.meal_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "meal_ingredients_update_own"
  ON public.meal_ingredients FOR UPDATE
  USING (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_ingredients.meal_id
      AND wp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_ingredients.meal_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "meal_ingredients_delete_own"
  ON public.meal_ingredients FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_ingredients.meal_id
      AND wp.user_id = auth.uid()
    )
  );

-- meal_steps (via plan_meals ownership)
CREATE POLICY "meal_steps_select_own"
  ON public.meal_steps FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_steps.meal_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "meal_steps_insert_own"
  ON public.meal_steps FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_steps.meal_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "meal_steps_update_own"
  ON public.meal_steps FOR UPDATE
  USING (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_steps.meal_id
      AND wp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_steps.meal_id
      AND wp.user_id = auth.uid()
    )
  );

CREATE POLICY "meal_steps_delete_own"
  ON public.meal_steps FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM public.plan_meals pm
      JOIN public.week_plans wp ON wp.id = pm.plan_id
      WHERE pm.id = meal_steps.meal_id
      AND wp.user_id = auth.uid()
    )
  );
