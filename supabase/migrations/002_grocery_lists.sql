-- ============================================
-- MIGRAÇÃO: Listas de Compras, Categorias e Itens
-- ============================================
-- Depende de: 001_user_profiles (auth.users, update_updated_at_column)
-- Suporta: remover categoria (menu 3 pts), remover item (swipe) via DELETE.

-- =========================
-- 1) LISTAS
-- =========================
CREATE TABLE IF NOT EXISTS public.grocery_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'done', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_grocery_lists_user_id ON public.grocery_lists(user_id);
CREATE INDEX IF NOT EXISTS idx_grocery_lists_created_at ON public.grocery_lists(created_at DESC);

-- =========================
-- 2) CATEGORIAS (por lista)
-- =========================
CREATE TABLE IF NOT EXISTS public.grocery_list_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES public.grocery_lists(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (list_id, name)
);

CREATE INDEX IF NOT EXISTS idx_categories_list_id ON public.grocery_list_categories(list_id);

-- =========================
-- 3) ITENS (por categoria)
-- =========================
CREATE TABLE IF NOT EXISTS public.grocery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES public.grocery_lists(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.grocery_list_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  quantity NUMERIC,
  unit TEXT,
  checked BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_items_list_id ON public.grocery_items(list_id);
CREATE INDEX IF NOT EXISTS idx_items_category_id ON public.grocery_items(category_id);
CREATE INDEX IF NOT EXISTS idx_items_checked ON public.grocery_items(checked);

-- =========================
-- 4) FUNÇÃO updated_at + TRIGGERS
-- =========================
-- Garante que a função existe (idempotente se 001_user_profiles já rodou).
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lists_updated_at ON public.grocery_lists;
CREATE TRIGGER trg_lists_updated_at
  BEFORE UPDATE ON public.grocery_lists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.grocery_list_categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.grocery_list_categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_items_updated_at ON public.grocery_items;
CREATE TRIGGER trg_items_updated_at
  BEFORE UPDATE ON public.grocery_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================
-- 5) RLS
-- =========================
ALTER TABLE public.grocery_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grocery_list_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grocery_items ENABLE ROW LEVEL SECURITY;

-- Lists
CREATE POLICY "lists_select_own"
  ON public.grocery_lists FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "lists_insert_own"
  ON public.grocery_lists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "lists_update_own"
  ON public.grocery_lists FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "lists_delete_own"
  ON public.grocery_lists FOR DELETE
  USING (auth.uid() = user_id);

-- Categories (belongs to user's list) – DELETE permite "Remover categoria" via menu 3 pts
CREATE POLICY "categories_select_own"
  ON public.grocery_list_categories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_list_categories.list_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "categories_insert_own"
  ON public.grocery_list_categories FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_list_categories.list_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "categories_update_own"
  ON public.grocery_list_categories FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_list_categories.list_id AND l.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_list_categories.list_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "categories_delete_own"
  ON public.grocery_list_categories FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_list_categories.list_id AND l.user_id = auth.uid()
    )
  );

-- Items (belongs to user's list) – DELETE permite "Remover item" (ex.: swipe)
CREATE POLICY "items_select_own"
  ON public.grocery_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_items.list_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "items_insert_own"
  ON public.grocery_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_items.list_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "items_update_own"
  ON public.grocery_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_items.list_id AND l.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_items.list_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "items_delete_own"
  ON public.grocery_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.grocery_lists l
      WHERE l.id = grocery_items.list_id AND l.user_id = auth.uid()
    )
  );
