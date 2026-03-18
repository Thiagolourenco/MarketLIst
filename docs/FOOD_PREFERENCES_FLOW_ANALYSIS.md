# Análise do Fluxo de Food Preferences (Mar/2026)

## Objetivo da mudança

Ajustar a entrada de **Food Preferences** para um momento com maior intenção do usuário:

- **antes:** tentativa no onboarding;
- **agora:** após sucesso na seleção de plano (paywall), com fallback visível na Home e edição contínua em Settings.

---

## O que foi implementado

### 1) Fluxo de navegação

- `Onboarding` voltou para 3 slides e não contém mais seleção de preferências.
- `Paywall` agora redireciona para `/(app)/preferences-setup` após o CTA.
- Nova rota registrada no stack: `preferences-setup`.
- Nova tela de setup:
  - seleção de múltiplas preferências;
  - limite de 6 opções;
  - botão **Continuar** (salva e vai para Home);
  - botão **Pular** (vai para Home sem salvar).

### 2) Persistência e domínio

- `usePreferencesVM` ganhou `savePreferences(items)` para salvar lista completa.
- Preferências seguem persistidas em `user_profiles.preferences.dietary_tags` (Supabase).
- Integração com geração de plano semanal permanece ativa:
  - `MealPlansRepository` lê `dietary_tags`;
  - labels entram no prompt da IA na geração.

### 3) Descoberta em Home

- Banner vazio na Home quando o usuário não possui preferências:
  - CTA para `/(app)/settings/preferences`;
  - opção de fechar o banner localmente.

### 4) Correção de infra (Supabase RLS)

- Criada migração `supabase/migrations/006_user_profiles_rls_preferences.sql`.
- Criado guia operacional `docs/SUPABASE_RLS_USER_PROFILES.md`.
- Resultado: corrigido erro de RLS (`new row violates row-level security policy...`) ao salvar preferências.

---

## Resultado funcional atual

Fluxo principal:

1. Onboarding → Paywall  
2. Paywall → Preferences Setup  
3. Preferences Setup → Home  
4. Home (sem preferências) → banner com CTA  
5. Settings → Preferences (edição recorrente)

O comportamento atende ao objetivo de não depender do onboarding para coleta de preferências.

---

## Análise de gaps (o que ainda falta)

### Alta prioridade

- **Validação de sucesso no setup pós-paywall**
  - Na tela `PreferencesSetupView`, o app navega para Home mesmo se `savePreferences` falhar.
  - Recomendado: bloquear navegação quando salvar falhar, exibir erro e permitir retry.

- **Gatilho de entrada condicionado ao sucesso real da assinatura**
  - `PaywallView` ainda possui `TODO` de assinatura e hoje sempre navega ao setup.
  - Recomendado: entrar em `preferences-setup` apenas após confirmação da compra/trial (receipt/webhook/estado de assinatura).

### Média prioridade

- **Limpeza técnica de código legado**
  - Ainda existem helpers de `pending preferences` em `tokenStorage` e aplicação desses dados na `HomeScreenView`, herdados da abordagem antiga via onboarding.
  - Com o setup pós-paywall, esse fluxo ficou redundante e pode ser removido para simplificar manutenção.

- **Persistência da dispensa do banner da Home**
  - O dismiss atual é apenas em memória da tela.
  - Recomendado: persistir decisão (AsyncStorage) por usuário/dispositivo para evitar repetição indesejada.

### Baixa prioridade

- **Telemetria de funil**
  - Não há eventos explícitos para:
    - abriu setup;
    - selecionou preferências;
    - pulou setup;
    - salvou com sucesso/erro.
  - Recomendado: instrumentar para medir adoção e impacto no plano gerado.

- **Padronização visual/textual**
  - Texto está misto entre PT/EN em alguns pontos do fluxo geral (ex.: paywall), enquanto setup e settings estão em PT.
  - Recomendado: consolidar idioma por locale.

---

## Riscos residuais

- Se o Supabase estiver indisponível/intermitente, usuário pode concluir setup sem persistência (gap de alta prioridade citado acima).
- Enquanto assinatura real não for validada no paywall, o fluxo de pós-plano pode gerar inconsistência de produto/negócio.

---

## Próximos passos sugeridos

1. Tratar erro de `savePreferences` no setup e só navegar em sucesso (ou pulo explícito).  
2. Integrar sucesso real de assinatura no paywall antes de abrir setup.  
3. Remover fluxo legado de `pending preferences` em Home + `tokenStorage` para reduzir complexidade.  
4. Adicionar eventos de analytics no funil de preferências.

