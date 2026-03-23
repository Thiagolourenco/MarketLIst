# Checklist de lançamento – ListByMarket

Use este documento para conferir se está tudo pronto antes de publicar na App Store e Google Play.

---

## ✅ Já configurado

| Item | Status |
|------|--------|
| **App** | Nome, slug, version 1.0.0, scheme `listbymarket` |
| **Ícone** | `assets/icon/icon_app.png` (Android + iOS) |
| **Splash** | Verde, centralizada, ícone do app |
| **Identificadores** | `com.listbymarket.app` (iOS + Android) |
| **Firebase** | Analytics + `google-services` / `GoogleService-Info` |
| **Supabase** | Auth, banco, Edge Functions |
| **RevenueCat** | Assinaturas, paywall, entitlement |
| **Deep link** | `listbymarket://` |
| **Secrets** | `.env` no `.gitignore`, `docs/ENV.md` |
| **Notificações** | Canal `meal-of-the-day` (Android) |
| **Legal (app)** | `LEGAL_URLS` → [market-list-site.vercel.app](https://market-list-site.vercel.app/) (`/privacy`, `/terms`) |

---

## ⚠️ Antes de publicar – obrigatório

### 1. Política de Privacidade e Termos de Uso

- **Onde:** `src/core/lib/constants.ts` → `LEGAL_URLS.PRIVACY_POLICY` e `LEGAL_URLS.TERMS_OF_SERVICE`.
- **Configurado:** `https://market-list-site.vercel.app/privacy` e `https://market-list-site.vercel.app/terms` (Settings + Paywall abrem no browser).

### 2. Chaves de produção

- **RevenueCat:** Usar `EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE` e `EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE` (não a chave de teste) no build de produção.
- **Supabase / Gemini:** Garantir que o `.env` de produção (ou secrets do EAS) tenha as chaves corretas.

### 3. Build de produção

- Gerar build release (EAS Build ou `expo run:android` / `expo run:ios` em release).
- Testar o app instalado a partir do .aab/.ipa (não só Expo Go / dev client).

---

## 📋 Recomendado (lojas e operação)

| Item | Descrição |
|------|-----------|
| **App Store Connect** | Conta Apple Developer, app criado, capturas de tela, descrição, categorias, classificação etária. |
| **Google Play Console** | Conta desenvolvedor, app criado, listing (curta/longa), capturas, política de privacidade, classificação de conteúdo. |
| **Site / landing** | Pelo menos uma página com política de privacidade (e termos, se possível); ver `docs/SITE_CONSTRUCAO.md`. |
| **Suporte** | E-mail ou link de “Fale conosco” nas configurações (opcional mas recomendado). |

---

## 🔧 Opcional (melhorias pós-lançamento)

- **Favoritos em receitas:** `app/(app)/recipe/[recipeId].tsx` tem um TODO para lógica de favoritos.
- **Menu de opções na lista:** `src/features/lists/view/components/ListHeader.tsx` tem TODO para menu.
- **Favicon web:** `app.json` usa `./assets/images/favicon.png`; conferir se o arquivo existe se for publicar web.

---

## Resumo

- **Bloqueante para submissão:** colocar URLs reais de **Política de Privacidade** e **Termos** em `constants.ts` e usar chaves de **produção** (RevenueCat, etc.) no build que será enviado às lojas.
- Depois disso, seguir os fluxos normais da App Store e Google Play (listing, capturas, formulários) e você está pronto para o lançamento.
