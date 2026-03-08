# RLS em `user_profiles` – erro ao salvar preferências

## Erro

Ao salvar **Food Preferences** (ou qualquer dado em `user_profiles`), aparece:

```text
new row violates row-level security policy for table "user_profiles"
```

Isso indica que a **Row Level Security (RLS)** da tabela `user_profiles` está bloqueando o `INSERT` ou `UPDATE`.

## Causas comuns

1. A migração `001_user_profiles.sql` não foi aplicada no projeto Supabase.
2. As políticas RLS foram removidas ou alteradas.
3. O perfil do usuário ainda não existe (ex.: usuário criado antes do trigger `handle_new_user`) e o `upsert` tenta fazer `INSERT`, que falha se a política de INSERT não existir ou estiver incorreta.

## Solução 1: Rodar a migração de correção

No terminal, na pasta do projeto:

```bash
npx supabase db push
```

Ou aplique só o arquivo de correção de RLS:

- Arquivo: `supabase/migrations/006_user_profiles_rls_preferences.sql`
- No **Supabase Dashboard** → **SQL Editor** → New query → cole o conteúdo do arquivo → Run.

## Solução 2: Ajustar manualmente no Dashboard

1. Acesse **Supabase Dashboard** → seu projeto → **Authentication** → **Policies** (ou **Table Editor** → `user_profiles` → RLS).
2. Na tabela **`public.user_profiles`**, confira se existem estas políticas:

| Policy name                    | Operation | Definition              |
|--------------------------------|-----------|-------------------------|
| Users can view own profile     | SELECT    | `(auth.uid() = id)`      |
| Users can update own profile    | UPDATE    | `(auth.uid() = id)`      |
| Users can insert own profile   | INSERT    | `WITH CHECK (auth.uid() = id)` |

3. Se alguma faltar ou estiver diferente, crie/edite:

- **SELECT:**  
  - Name: `Users can view own profile`  
  - Expression: `auth.uid() = id`

- **UPDATE:**  
  - Name: `Users can update own profile`  
  - Expression: `auth.uid() = id`

- **INSERT:**  
  - Name: `Users can insert own profile`  
  - Expression (WITH CHECK): `auth.uid() = id`

## Solução 3: SQL direto no SQL Editor

Cole e execute no **SQL Editor** do Supabase:

```sql
-- Garantir RLS ativado
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas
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
```

## Verificar se funcionou

1. No app: vá em **Settings** → **Food Preferences** → adicione uma preferência e salve.
2. Não deve mais aparecer o erro de RLS; as preferências devem ser gravadas em `user_profiles.preferences`.

## Perfil inexistente

Se o usuário foi criado antes do trigger que insere em `user_profiles`, pode não existir linha para esse `id`. O app faz `upsert` (INSERT ou UPDATE). Com as políticas acima:

- **INSERT** só é permitido quando `id = auth.uid()` (o que o app envia).
- **UPDATE** só é permitido quando `id = auth.uid()`.

Depois de corrigir as políticas, o próprio `upsert` do app deve criar o perfil na primeira vez que salvar preferências (ou qualquer outro campo de `user_profiles`).
