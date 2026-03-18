# Login social (Google e Apple) — O que é preciso antes de implementar

Antes de implementar os botões de "Entrar com Google" e "Entrar com Apple", é necessário configurar contas, credenciais e URLs. Este documento lista **tudo o que você precisa ter em mãos** e **onde configurar**.

---

## 1. Supabase (obrigatório para os dois)

| Onde | O que fazer |
|------|----------------|
| **Dashboard Supabase** → **Authentication** → **URL Configuration** | Em **Redirect URLs**, adicione a URL de callback do app. Com o scheme atual do projeto (`listbymarket`), use: **`listbymarket://**`** (ou `listbymarket://auth/callback`). Sem isso, o OAuth não redireciona de volta para o app. |
| **Authentication** → **Providers** | Habilite **Google** e **Apple** e preencha os campos que aparecerem (Client ID / Secret etc. — ver seções 2 e 3). |

---

## 2. Google (entrar com Google)

| Onde | O que fazer |
|------|----------------|
| **Google Cloud Console** | Crie um projeto (ou use um existente) em [console.cloud.google.com](https://console.cloud.google.com). |
| **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID** | Crie **dois** clientes OAuth 2.0: |
| | 1. **Tipo "Web application"** (para o Supabase): em "Authorized redirect URIs" adicione a URL que o Supabase indica (ex.: `https://<SEU_PROJECT_REF>.supabase.co/auth/v1/callback`). Copie o **Client ID** e o **Client Secret** e cole no Supabase (Providers → Google). |
| | 2. **Tipo "Android"** (para o app): Package name = `com.listbymarket.app` (igual ao do seu `app.json`). Gere o SHA-1 do keystore (debug e release se for publicar). O **Client ID** Android pode ser usado no app se for usar SDK nativo; para o fluxo só com Supabase OAuth, às vezes só o Web client basta. |
| **OAuth consent screen** | Configure a tela de consentimento (tipo "External", nome do app, email de suporte). Em modo "Testing" você pode adicionar usuários de teste. |
| **Variável de ambiente** | No `.env`: **`EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID`** = Client ID do cliente **Web** (o mesmo que você coloca no Supabase). |

**Resumo do que você precisa trazer:**  
- Client ID (Web) e Client Secret (Web) → Supabase + `EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID` no .env  
- Se usar build nativo: Client ID Android + SHA-1 (opcional, conforme abordagem escolhida)

---

## 3. Apple (Sign in with Apple)

| Onde | O que fazer |
|------|----------------|
| **Apple Developer Account** (pago) | É obrigatório ter conta Apple Developer para usar "Sign in with Apple" em produção. |
| **Certificates, Identifiers & Profiles** → **Identifiers** | Confirme que o **App ID** do app (ex.: `com.listbymarket.app`) tem a capability **Sign in with Apple** marcada. |
| **Identifiers** → **Services IDs** | Crie um **Services ID** (ex.: `com.listbymarket.app.signin`). Em "Sign in with Apple", marque como habilitado. Configure **Domains and Subdomains** e **Return URLs**: a Return URL deve ser a que o Supabase usa (ex.: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`). |
| **Keys** → **Create a Key** | Crie uma **Key** com "Sign in with Apple" habilitado. Baixe o arquivo `.p8` (só uma vez). Anote o **Key ID**. No Supabase (Providers → Apple) você precisará informar: **Services ID**, **Secret** (gerado a partir da Key + Team ID + Key ID + Bundle ID + .p8). |
| **Supabase** → **Providers** → **Apple** | Preencha **Services ID**, **Secret** (o JWT gerado com a key Apple). No Supabase há documentação de como gerar o secret. |
| **Variáveis de ambiente** (opcional, conforme implementação) | Algumas implementações usam: **`EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID`**, **`EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI`**. |
| **app.json** (Expo) | No `ios`, adicione **`"usesAppleSignIn": true`**. Adicione o plugin **`expo-apple-authentication`** (para iOS nativo) ou use abordagem com Web (tunnel) para Android. |

**Resumo do que você precisa:**  
- App ID com Sign in with Apple  
- Services ID configurado com Return URL do Supabase  
- Key .p8 + Key ID + Team ID + Bundle ID para gerar o Secret e colar no Supabase  
- No app: `usesAppleSignIn: true` e plugin no app.json  

---

## 4. App (Expo / deep link)

| Item | Status no seu projeto |
|------|------------------------|
| **Scheme** | Já existe em `app.json`: **`"scheme": "listbymarket"`**. O redirect do OAuth pode usar `listbymarket://auth/callback` (ou similar). |
| **Redirect URL no Supabase** | Deve incluir esse scheme, ex.: **`listbymarket://**`** ou **`listbymarket://auth/callback`** em "Redirect URLs" do Supabase. |

---

## 5. Resumo rápido — o que preciso ter antes de codar

- [ ] **Supabase:** Redirect URL com `listbymarket://` (ou `listbymarket://auth/callback`) configurada.  
- [ ] **Google:** Projeto no Google Cloud, OAuth Web client criado, Client ID e Secret no Supabase, `EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID` no .env.  
- [ ] **Apple:** Conta Developer, App ID com Sign in with Apple, Services ID, Key .p8, Secret no Supabase, `usesAppleSignIn: true` e plugin no app.json.  
- [ ] **Deep link no app:** Tratar a abertura da URL (ex.: `Linking.useURL`) e trocar o código/token por sessão Supabase (`setSession`), conforme documentação Supabase para React Native / Expo.

Quando isso estiver pronto, a implementação no app consiste em:  
1) Chamar `signInWithOAuth({ provider: 'google' | 'apple', options: { redirectTo: ... } })`;  
2) Abrir o browser com a URL retornada (ex.: `WebBrowser.openAuthSessionAsync`);  
3) Ao voltar ao app via deep link, ler a URL, extrair tokens e chamar `supabase.auth.setSession`;  
4) Conectar os botões "Google" e "Apple" nas telas de login/cadastro a esse fluxo.

Se quiser, na próxima etapa podemos implementar o fluxo no código usando exatamente esse checklist (Supabase + Google + Apple + deep link).
