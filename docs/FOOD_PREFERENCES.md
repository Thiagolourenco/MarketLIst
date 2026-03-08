# Food Preferences – como funciona e como afeta o app

A seção **Food Preferences** em Settings é uma opção importante: ela personaliza os pratos gerados pela IA de acordo com o que o usuário escolheu (vegetariano, low carb, sem glúten, etc.).

---

## Como o usuário usa

1. **Em Settings**  
   O usuário vê a seção "FOOD PREFERENCES" com as tags já escolhidas (ex.: Vegetarian, Low Carb) e dois caminhos:
   - **Edit** (verde) → abre a tela **Food Preferences**, onde pode adicionar ou remover preferências.
   - **Botão "+"** (quadrado com borda tracejada) → também abre a mesma tela para adicionar.

2. **Na tela Food Preferences**  
   - Texto explicativo: *"Suas preferências influenciam os pratos gerados pela IA ao criar planos semanais."*
   - Lista das preferências selecionadas (até 6); dá para remover tocando em uma.
   - Botão para abrir o bottom sheet e **adicionar** novas (ex.: Vegetarian, Low Carb, Budget Friendly, Sem glúten).

3. **Onde fica salvo**  
   As preferências são gravadas em **Supabase**, na tabela `user_profiles`, coluna **`preferences`** (JSON). Exemplo:
   - `preferences.dietary_tags`: array de `{ id, label, color, bgColor }`.

---

## Como afeta o app (fluxo técnico)

- **Geração do plano semanal**  
  Quando o usuário gera um plano a partir de uma lista (Home → lista → "Gerar plano da semana" ou fluxo equivalente):
  1. O app busca as **preferências** do usuário (`user_profiles.preferences.dietary_tags`).
  2. Os **labels** (ex.: "Vegetarian", "Low Carb") são enviados para o **prompt da IA** (Gemini).
  3. O prompt inclui uma seção **"PREFERÊNCIAS ALIMENTARES DO USUÁRIO (obrigatório respeitar)"** com esses labels.
  4. A IA gera o plano **respeitando** essas preferências (ex.: só receitas vegetarianas, ou low carb), ainda usando os itens da lista de compras.

- **Resumo**  
  | Onde | Efeito |
  |------|--------|
  | Settings → Food Preferences | Usuário adiciona/remove preferências; salvas em `user_profiles.preferences`. |
  | Geração do plano (lista → plano semanal) | IA recebe os labels e adapta todas as refeições às preferências. |

Assim, a parte de Food Preferences afeta diretamente o conteúdo do plano semanal: o usuário usa Settings para definir *como* quer comer, e o app usa isso na hora de gerar o plano.
