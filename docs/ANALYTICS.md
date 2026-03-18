# Analytics no app

O app já dispara eventos de analytics em todo o funil. Por padrão nenhum provedor está configurado (no-op). Para enviar para o **Firebase Analytics**, siga os passos abaixo.

## Eventos disparados

| Evento                | Onde                          |
|-----------------------|-------------------------------|
| `sign_in`             | Login com sucesso             |
| `sign_up`             | Cadastro com sucesso          |
| `paywall_view`        | Tela do paywall exibida       |
| `subscription_start`  | Assinatura concluída (plan: annual \| monthly) |
| `preferences_completed` | Preferências salvas (source: setup \| settings) |
| `plan_generated`     | Plano semanal gerado (list_id) |
| `screen_view`         | Uso genérico (screen_name)    |

O `userId` do Supabase é definido ao entrar no grupo `(app)` (após login).

---

## Ativar Firebase Analytics

O Firebase Analytics em React Native exige **development build** (não funciona no Expo Go).

### 1. Instalar pacotes

```bash
npx expo install expo-dev-client @react-native-firebase/app @react-native-firebase/analytics
```

### 2. Configurar o projeto no Firebase

1. Crie um projeto em [Firebase Console](https://console.firebase.google.com/).
2. Adicione um app **Android** e um **iOS** (ou ambos), com package name / Bundle ID iguais ao do seu app (Expo).
3. Baixe os arquivos de configuração e coloque na pasta **`firebase-config/`** na raiz do projeto:
   - **Android:** `google-services.json` → salve como `firebase-config/google-services.json`.
   - **iOS:** `GoogleService-Info.plist` → salve como `firebase-config/GoogleService-Info.plist`.

   Você pode gerar o `.json` no Firebase e colar o conteúdo aqui no projeto; o `app.json` já está configurado para usar `firebase-config/google-services.json` (e o plist quando existir).

### 3. Config plugin no app.config

No `app.json` ou `app.config.js`, adicione o plugin do React Native Firebase. Exemplo em `app.config.js`:

```js
// app.config.js
export default {
  expo: {
    // ... suas configs
    plugins: [
      "@react-native-firebase/app",
      "@react-native-firebase/analytics",
    ],
  },
};
```

### 4. Gerar o build nativo

```bash
npx expo prebuild --clean
```

Depois faça o build (EAS ou local). O app já chama `initFirebaseAnalytics()` no layout `(app)` e, se o módulo estiver disponível, usa o Firebase; caso contrário continua em no-op.

---

## Usar outro provedor (ex.: PostHog)

Implemente a interface `AnalyticsImplementation` em `src/core/analytics/` e chame `setAnalyticsImplementation(suaImpl)` no início do app (ex.: no root layout ou no `(app)` layout, após o login). Os mesmos eventos já disparados pelo app serão enviados para o seu provedor.
