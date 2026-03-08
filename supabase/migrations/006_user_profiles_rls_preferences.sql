-- ============================================
-- Ajuste RLS user_profiles (preferências e perfil)
-- ============================================
-- Corrige erro: "new row violates row-level security policy for table user_profiles"
-- ao salvar preferências. Garante que SELECT, INSERT e UPDATE funcionem para o próprio usuário.

-- Remover políticas antigas (podem ter nome ligeiramente diferente ou estar ausentes)
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_profiles;

-- Recriar políticas
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
