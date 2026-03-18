# Configuração do Firebase

Coloque aqui os arquivos de configuração do seu projeto Firebase:

| Plataforma | Arquivo | Onde obter |
|------------|---------|------------|
| **Android** | `google-services.json` | Firebase Console → Project settings → Your apps → Android app → Download |
| **iOS**     | `GoogleService-Info.plist` | Firebase Console → Project settings → Your apps → iOS app → Download |

**Como gerar no Firebase:**

1. Acesse [Firebase Console](https://console.firebase.google.com/) e abra seu projeto (ou crie um).
2. Clique na engrenagem → **Project settings**.
3. Em **Your apps**, adicione um app **Android** (package name: ex. `com.suaempresa.listbymarket`, igual ao do `app.json` / Expo).
4. Baixe o `google-services.json` e coloque nesta pasta com esse nome.
5. Para iOS, adicione um app **iOS** (Bundle ID igual ao do projeto) e baixe `GoogleService-Info.plist` nesta pasta.

Depois de colocar o(s) arquivo(s), rode `npx expo prebuild --clean` (e instale os pacotes Firebase se ainda não instalou). Veja `docs/ANALYTICS.md`.

**Segurança:** Estes arquivos estão no `.gitignore`. Para EAS Build, use [EAS Secrets](https://docs.expo.dev/build-reference/variables/#using-secrets-in-your-build) ou permita o arquivo no repositório conforme sua política.
