# Análise Global do App (Mar/2026)

## Escopo desta análise

Esta análise cobre o app inteiro, com foco em:

- autenticação e onboarding;
- assinatura/paywall;
- listas, plano semanal e receitas;
- settings/perfil/preferências;
- integrações Supabase/IA/notificações;
- pontos já entregues, pontos parciais e o que falta.

---

## Resumo executivo

O app já está funcional no fluxo principal de valor:

1. usuário autentica;
2. cria/gerencia lista;
3. gera plano semanal com IA;
4. acompanha preparo e histórico;
5. ajusta preferências e configurações.

Os maiores gaps hoje estão em:

- monetização real (paywall ainda sem lógica de assinatura);
- robustez de alguns fluxos (tratamento de erro/sucesso em pontos críticos);
- limpeza de código legado e placeholders;
- fechamento de detalhes de produto (links legais reais, upload de avatar, analytics).

---

## O que já foi feito (por área)

## 1) Auth e recuperação de senha

**Implementado**

- Sign in / Sign up com Supabase.
- Onboarding visual (3 slides).
- Fluxo completo de “forgot password” com código OTP e reset de senha.
- Validações de email/senha e tratamento de erro de rede.

**Status**: Bom e funcional.

## 2) Paywall e assinatura

**Implementado**

- Tela de paywall com seleção de plano.
- Navegação pós-CTA para setup de preferências.

**Parcial**

- Lógica real de assinatura não implementada (ainda há `TODO` no fluxo).

**Status**: Parcial (UI pronta, regra de negócio pendente).

## 3) Preferências alimentares

**Implementado**

- CRUD de preferências em Settings.
- Tela de setup pós-paywall com seleção inicial.
- Persistência em `user_profiles.preferences.dietary_tags`.
- Uso das preferências no prompt da IA para geração do plano.
- Banner na Home quando usuário ainda não configurou.

**Status**: Funcional e com impacto real na geração.

## 4) Listas de compras

**Implementado**

- Home com overview de listas.
- Criação de lista via bottom sheet (categorias + itens).
- Detalhe da lista com check/uncheck e adição de itens.
- Navegação para geração de plano semanal.

**Parcial**

- Rota/tela `list/create` ainda está como placeholder legado.

**Status**: Funcional no fluxo principal.

## 5) Plano semanal e receitas (IA)

**Implementado**

- Geração do plano com Gemini.
- Persistência de plano/refeições/ingredientes/passos.
- Tentativa de geração de imagem e upload.
- Week view, detalhe por semana, cooking mode.
- Histórico de refeições concluídas.

**Parcial**

- Regras de consistência ainda podem permitir dados incompletos em falhas intermediárias.

**Status**: Forte funcionalmente, precisa endurecer robustez.

## 6) Settings e perfil

**Implementado**

- Hub de Settings com refresh por foco.
- Edição de nome do perfil.
- Toggle “Meal of the Day” com persistência e notificação local.
- Meal history navegável.
- Modal explicativo de “Meal of the Day”.

**Parcial**

- Avatar upload ainda não implementado (placeholder).
- Subscription em Settings está stub.
- URLs legais ainda em `example.com`.

**Status**: Bom, com pendências claras de acabamento.

## 7) Supabase e segurança (RLS)

**Implementado**

- Correção de RLS para `user_profiles` com migração dedicada.
- Documento operacional para troubleshooting.

**Status**: Resolvido para o erro atual reportado.

---

## O que falta fazer (priorizado)

## Alta prioridade

- Implementar lógica real de assinatura no paywall (compra, validação e estado).
- Garantir “sucesso de persistência” no setup de preferências antes de avançar para Home.
- Adicionar guardas de rota no grupo `(app)` para evitar acesso sem sessão/deep link indevido.
- Tornar geração de plano mais resiliente (transação/rollback/compensação em falhas).

## Média prioridade

- Remover código legado de preferências pendentes (estratégia antiga do onboarding), se não for mais usado.
- Persistir dismiss do banner da Home por usuário/dispositivo.
- Corrigir histórico para respeitar limite de forma consistente e atualizar por foco.
- Ajustar “meal of the day” da Home para refletir refeição realmente atual (não fixar na primeira).
- Implementar tela de subscription do Settings (ou remover até ficar pronta).

## Baixa prioridade

- Substituir URLs legais placeholder por URLs reais.
- Concluir upload de avatar.
- Ativar botões sociais (Google/Apple) ou ocultar até implementar.
- Padronizar idioma PT/EN em todas as superfícies.
- Instrumentar analytics do funil (auth → paywall → preferences → first plan).

---

## Riscos residuais

- Sem assinatura real, o fluxo de monetização não protege acesso premium.
- Falhas silenciosas de persistência podem gerar inconsistência de UX.
- Ausência de telemetria dificulta priorização orientada por dados.

---

## Roadmap sugerido (curto prazo)

## Sprint 1 (estabilidade + monetização)

- Assinatura real no paywall.
- Tratamento robusto de erro/sucesso no setup de preferências.
- Guard de autenticação no layout `(app)`.
- URLs legais reais.

## Sprint 2 (qualidade e acabamento)

- Robustez transacional na geração de plano.
- Limpeza de código legado e placeholders.
- Avatar upload.
- Analytics de funil.

---

## Conclusão

O produto já entrega valor fim a fim no core de listas + plano semanal com IA + preparo.
Para ficar “produção robusta”, o principal é fechar monetização, reforçar consistência de fluxo e completar os acabamentos críticos de Settings/conta.

