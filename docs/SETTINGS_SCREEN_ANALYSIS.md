# Análise da tela Settings

Resumo do que já está implementado e do que falta na tela de configurações.

---

## Já implementado

| Área | O que funciona |
|------|----------------|
| **Header** | Título "Settings" e botão "Log Out" (chama `signOut` e redireciona para sign-in). |
| **Perfil** | Nome, email e avatar vindos do perfil/Supabase (ou iniciais no placeholder). "Edit Profile" navega para `/(app)/settings/edit-profile`. |
| **Food Preferences** | Lista de preferências vinda do perfil; botão "+" e "Edit" navegam para `/(app)/settings/preferences`. |
| **General** | "Meal History" navega para `/(app)/settings/meal-history`. "Meal of the Day" tem toggle que persiste em `user_profiles.preferences.meal_of_the_day_enabled` e agenda/cancela a notificação (5 PM). |
| **Refresh** | Ao focar na tela (`useFocusEffect`), perfil e preferências são recarregados. |
| **Banner Upgrade** | Desativado (`SHOW_UPGRADE_BANNER = false`); pode ser reativado quando houver nova funcionalidade. |

---

## O que falta

### 1. Botão da câmera no avatar
- O ícone de câmera no canto do avatar **não tem `onPress`**.
- **Falta:** abrir câmera ou galeria, fazer upload da foto e atualizar `avatar_url` no perfil (Supabase Storage + `user_profiles`).

### 2. Privacy Policy e Terms of Service
- Os dois links no rodapé são `TouchableOpacity` **sem `onPress`**.
- **Falta:** ao tocar, abrir uma URL (WebBrowser) ou tela in-app com o texto das políticas. Definir as URLs (ou páginas) e conectar nos `onPress`.

### 3. Versão do app dinâmica
- A versão está **fixa** no código: `"Version 1.0.2 (Build 45)"`.
- No `app.json` a versão é `"1.0.0"`.
- **Falta:** usar `expo-application` (`Application.nativeApplicationVersion` e `nativeBuildVersion`) para exibir a versão e o build reais na tela.

### 4. (Opcional) Edição de avatar na tela Edit Profile
- A tela Edit Profile hoje edita **nome** (e exibe email).
- **Falta (opcional):** permitir trocar avatar também na tela Edit Profile, ou garantir que o botão da câmera em Settings faça essa ação de forma clara para o usuário.

---

## Prioridade sugerida

1. **Alta:** Privacy Policy e Terms of Service (links funcionando, mesmo que abrindo URL externa).
2. **Alta:** Versão dinâmica (evitar texto fixo errado em produção).
3. **Média:** Botão da câmera no avatar (troca de foto de perfil).
4. **Baixa:** Revisar se o avatar também deve ser editável na tela Edit Profile para manter um único fluxo.

---

## Como "Meal of the Day" e "Meal History" se relacionam ao plano da semana

### Geração do plano semanal
- O plano da semana é gerado a partir de uma **lista de compras** (fluxo: Listas → escolher lista → Gerar plano da semana). O `useGeneratePlanVM` chama `repository.generateFromList(listId, userId)`; não usa Meal History para gerar.
- **Meal History** é a lista de refeições que o usuário já teve (histórico exibido em Settings → Meal History). Serve só para consulta; não alimenta a geração do plano.
- **Meal of the Day** é apenas um **lembrete**: ao ativar, o app agenda uma notificação diária às 17h ("Sua sugestão de refeição do dia está pronta!"). Ao tocar, abre `/(app)/week` (plano da semana). Ou seja, não gera nem escolhe a refeição; só lembra o usuário de abrir o app e ver o plano que já foi gerado.

### Resumo
| Item | Função |
|------|--------|
| Plano da semana | Gerado a partir da lista de compras (Home/Listas). |
| Meal History | Histórico de refeições passadas; só visualização. |
| Meal of the Day | Lembrete diário às 17h; ao tocar, abre o plano da semana. |

Foi adicionado um **modal explicativo** em Settings (ícone "i" ao lado de "Meal of the Day") que explica isso ao usuário.

---

## Atualizações feitas

- **Privacy Policy e Terms of Service:** links no rodapé abrem URL em browser externo (`LEGAL_URLS` em `src/core/lib/constants.ts`; substituir pelas URLs reais).
- **Versão:** exibida dinamicamente com `Constants.expoConfig?.version` (ex.: "Version 1.0.0").
- **Modal "Meal of the Day":** ícone "i" ao lado do toggle abre um modal explicando o lembrete e a relação com o plano da semana.
- **Botão da câmera no avatar:** passa a abrir a tela Edit Profile (troca de foto pode ser implementada depois em Edit Profile ou via picker direto no Settings).
