# Variáveis de ambiente (.env)

O arquivo **`.env`** fica na raiz do projeto e **não deve ser commitado** (está no `.gitignore`). Há um **`.env.example`** na raiz (pode ir pro Git): copie com `cp .env.example .env` e preencha. Use este documento como referência para CI/EAS também.

---

## App (Expo / React Native)

Copie o bloco abaixo para um arquivo `.env` na raiz e preencha os valores.

### Obrigatórias

| Variável | Descrição | Onde é usada |
|----------|-----------|--------------|
| `EXPO_PUBLIC_SUPABASE_URL` | URL do projeto Supabase (ex.: `https://xxxx.supabase.co`) | `src/core/lib/supabase.ts`, `src/core/lib/env.ts` |
| `EXPO_PUBLIC_SUPABASE_KEY` | Chave anônima (anon key) do Supabase | `src/core/lib/supabase.ts` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Alternativa a `EXPO_PUBLIC_SUPABASE_KEY` (compatibilidade) | `src/core/lib/env.ts`, `app/(auth)/sign-up.tsx` |

### Google Gemini (IA no app)

| Variável | Descrição | Onde é usada |
|----------|-----------|--------------|
| `EXPO_PUBLIC_GOOGLE_GEMINI_KEY` | API Key do Google AI (Gemini) para geração de receitas e plano de refeições no app | `src/features/meal-plans/data/generateMealPlan.ts`, `src/features/recipes/data/generateRecipeFromPhoto.ts` |

### RevenueCat (assinaturas)

| Variável | Descrição | Onde é usada |
|----------|-----------|--------------|
| `EXPO_PUBLIC_REVENUECAT_API_KEY_TEST` | Chave de **teste** (iOS + Android); recomendada para dev | `src/features/subscriptions/data/revenueCatService.ts` |
| `EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE` | Chave pública do app **Apple** (produção) | `src/features/subscriptions/data/revenueCatService.ts` |
| `EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE` | Chave pública do app **Google** (produção) | `src/features/subscriptions/data/revenueCatService.ts` |
| `EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID` | Identifier do entitlement no RevenueCat (padrão: `pro`) | `src/features/subscriptions/data/revenueCatService.ts` |
| `EXPO_PUBLIC_USD_TO_BRL_RATE` | Taxa USD → BRL para exibir preços em R$ (ex.: `6`) | `src/features/subscriptions/utils/formatPriceDisplay.ts` |

### Opcionais (login social / outros)

| Variável | Descrição | Referência |
|----------|-----------|------------|
| `EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID` | Client ID OAuth **Web** do Google (para Sign in com Google) | `docs/SOCIAL_LOGIN_CHECKLIST.md` |
| `EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID` | Service ID para Sign in with Apple (se usado) | `docs/SOCIAL_LOGIN_CHECKLIST.md` |
| `EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI` | Redirect URI para Sign in with Apple (se usado) | `docs/SOCIAL_LOGIN_CHECKLIST.md` |

---

## Supabase Edge Functions (backend Deno)

As Edge Functions usam **secrets** configurados no Supabase, **não** o `.env` do app.

| Variável (secret) | Descrição | Onde é usada |
|-------------------|-----------|--------------|
| `OPENAI_API_KEY` | Chave da API OpenAI (para geração de plano de refeições na Edge Function) | `supabase/functions/generate-meal-plan/index.ts` |
| `SUPABASE_URL` | URL do projeto (geralmente injetada pelo Supabase) | `supabase/functions/generate-meal-plan/index.ts` |
| `SUPABASE_ANON_KEY` | Anon key (geralmente injetada pelo Supabase) | `supabase/functions/generate-meal-plan/index.ts` |

Configurar no dashboard: **Supabase → Project Settings → Edge Functions → Secrets**.

---

## Exemplo de `.env` (app)

```env
# Supabase (obrigatório)
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sua-anon-key
# ou: EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key

# Google Gemini (obrigatório para receitas/plano no app)
EXPO_PUBLIC_GOOGLE_GEMINI_KEY=sua-gemini-api-key

# RevenueCat — dev: use apenas a chave de teste
EXPO_PUBLIC_REVENUECAT_API_KEY_TEST=test_xxxx
# Produção (quando for publicar):
# EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE=appl_xxxx
# EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE=goog_xxxx
# EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID=pro
# EXPO_PUBLIC_USD_TO_BRL_RATE=6

# Opcional: login com Google
# EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID=xxxx.apps.googleusercontent.com
```

---

## Observações

- **Nunca** commite o `.env` ou chaves no repositório. O `.env` está no `.gitignore`.
- Variáveis que começam com `EXPO_PUBLIC_` são embutidas no bundle do app (podem ser lidas no cliente). Não coloque segredos sensíveis nelas; use apenas chaves públicas (anon key, chaves de API públicas, etc.).
- Para **OpenAI** (plano de refeições na nuvem), a chave fica nos **secrets** da Edge Function no Supabase, não no `.env` do app.
- Documentação detalhada: `docs/REVENUECAT_SETUP.md`, `docs/SOCIAL_LOGIN_CHECKLIST.md`, `docs/SUPABASE_EMAIL_TEMPLATE_RESET_PASSWORD.md`.
