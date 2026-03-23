## ListByMarket — o app que transforma “lista do mercado” em comida pronta

### Resumo (o que é o app)
**ListByMarket** é um aplicativo mobile (React Native + Expo) para:
1. **Organizar listas de compras** em categorias (com check/uncheck e quantidades).
2. **Gerar um plano semanal de refeições com IA** a partir do que você já colocou na sua lista.
3. **Transformar o plano em execução**, com receitas e um **modo de preparo passo a passo** (inclui timer).
4. **Gerar receita pela foto dos alimentos** para decidir mais rápido o que cozinhar hoje.
5. **Manter histórico** das refeições concluídas e personalizar suas escolhas em **Preferências Alimentares**.

O foco é simples: você não quer passar tempo “pensando no que vai cozinhar” nem com a cabeça cheia na hora de comprar e preparar. Você quer praticidade, previsibilidade e mais confiança no dia a dia.

---

## A dor (por que esse app existe)
A experiência típica de quem tenta “organizar alimentação” costuma falhar por motivos bem comuns:

1. **Planejamento dá trabalho**
   - Montar um cardápio semanal do zero toma tempo e energia.
   - A decisão do que fazer cai sempre em cima da hora (quando a fome já chegou).

2. **Compras e receitas não “se conversam”**
   - Você faz uma lista no mercado, mas depois se perde na hora de transformar aqueles itens em pratos.
   - Resultado: sobra coisa, falta outra e você acaba improvisando.

3. **Preferências mudam e o planejamento nem sempre acompanha**
   - Dietas, restrições e preferências (vegetariano, low carb, sem glúten, etc.) exigem adaptação.
   - Sem personalização, a lista vira um “plano genérico” que não sustenta a rotina.

4. **Preparar comida pode ser confuso no momento**
   - Receitas longas e sem um fluxo de execução fazem você perder o ritmo na cozinha.
   - Um timer e passos bem guiados ajudam, mas muita gente não tem isso centralizado.

5. **Lembrar do plano não é natural**
   - Mesmo quando o plano existe, a rotina corrida faz você esquecer de consultar.
   - A decisão volta a ser “no instinto”, no horário errado.

---

## A solução (como o ListByMarket resolve)
O ListByMarket “fecha o ciclo” entre lista, planejamento e preparo:

### 1) Lista de compras organizada por categorias
- Você cria/edita listas e adiciona itens com **quantidade**.
- Itens ficam **separados por categorias**.
- Você acompanha o status com check/uncheck.
- A lista vira a base real para o próximo passo.

Isso elimina o problema de “comprei, mas não sei o que fazer com isso”.

### 2) Plano semanal com IA, guiado pela sua lista
Quando você gera o plano:
- a IA usa **o nome da lista** e **os itens da sua lista** como contexto;
- o app também lê suas **Preferências Alimentares** e envia esses labels para a IA;
- o resultado é um **plano com 7 dias**, com **2 refeições por dia** (no fluxo do app: lunch e dinner).

Na prática: você não começa do zero. Você reaproveita exatamente o que já está no seu mercado/pantry.

### 3) Execução com receitas e modo de preparo
Com o plano em mãos:
- você abre a receita e segue o fluxo de preparo;
- o **Modo de preparo** mostra **passo a passo**;
- há um **timer** para ajudar no timing da cozinha (com feedback e orientação ao usuário).

Isso reduz a fricção do “agora eu tenho que cozinhar” e torna o processo mais previsível.

### 4) Receita pela foto (quando você precisa de resposta rápida)
Se o problema é: “o que eu faço com o que eu já tenho agora?”:
- você tira uma foto dos alimentos;
- o app envia a imagem para a IA e recebe uma receita prática em português do Brasil;
- você consegue iniciar o preparo a partir dali.

É uma abordagem para o momento “decisão imediata”, sem depender de planejamento anterior.

### 5) Preferências alimentares (personalização real)
Você configura tags como restrições (ex.: vegetariano, low carb, sem glúten).
O objetivo é que a IA:
- respeite essas preferências;
- mantenha os itens da sua lista como base.

Com isso, o plano deixa de ser “genérico” e passa a refletir como você realmente quer comer.

### 6) Meal of the Day (lembrete diário do plano)
Quando habilitado:
- o app agenda uma notificação diária às **17h**;
- ao tocar, o usuário é direcionado ao **plano da semana**, onde existe a refeição sugerida para o dia.

O ganho aqui é psicologia + rotina: você reduz a chance de “esquecer” e ter que decidir do zero.

### 7) Histórico de refeições concluídas
O app reúne refeições concluídas para consulta.
Isso melhora consistência (“o que deu certo antes?”) e facilita repetir receitas/padrões.

---

## Como funciona na prática (jornada do usuário)

### Fluxo principal (planejar e cozinhar)
1. **Criar conta / entrar** (Supabase Auth).
2. **Criar ou abrir uma lista de compras** e preencher itens por categoria.
3. (Opcional, mas recomendado) **Configurar Preferências Alimentares** em Settings.
4. Tocar em **Gerar plano da semana**.
5. Abrir o plano e seguir para a **receita do dia**.
6. Iniciar o **modo de preparo passo a passo** (com timer).
7. Marcar refeições como feitas e consultar o **Meal History** quando quiser.

### Fluxo alternativo (decidir pelo agora)
1. Abrir a funcionalidade de **receita por foto**.
2. Tirar a foto dos alimentos.
3. Receber a receita e seguir direto para o preparo.

---

## Diferenciais (o que torna o app diferente)
1. **IA guiada pela sua lista de compras**: o plano nasce do seu contexto, não de um template.
2. **Personalização por preferências**: restrições e estilo de alimentação entram no prompt.
3. **Execução com timer e passos**: o app não para na receita; ele acompanha a cozinha.
4. **Modo de receita por foto**: reduz o tempo entre “quero cozinhar” e “tenho um plano”.
5. **Lembrete diário do plano**: reduz esquecimento e improviso.

---

## Premium / Pro (posicionamento)
O app possui uma tela de **assinatura (Paywall)** com o objetivo de liberar recursos premium, comunicando benefícios como:
- **Unlimited AI Meal Plans**
- **Advanced Recipe Filters**
- **Scan Ingredients from Your Pantry**
- **Save Favorite Recipes**

A oferta normalmente inclui **trial** e acesso ao “setup de preferências” para personalização das receitas.

---

## Para quem é
- Pessoas que querem **organizar compras e refeições no mesmo lugar**.
- Quem faz lista no mercado, mas se perde na hora de transformar itens em pratos.
- Quem quer **planejamento semanal prático** sem passar horas montando cardápio.
- Quem busca consistência e previsibilidade na rotina de alimentação.
- Quem tem preferências/restrições alimentares e quer que o plano acompanhe.

## Para quem não é
- Quem procura apenas receitas soltas, sem vínculo com lista de compras.
- Quem não quer configurar preferências e pretende fazer sempre “do jeito que a IA sugerir” sem personalização.

---

## Benefícios (resultado esperado)
Com ListByMarket, o objetivo é:
- **economizar tempo** (planejar e decidir mais rápido);
- **melhorar organização** (lista estruturada por categorias);
- **aumentar consistência** (preferências respeitadas no plano);
- **reduzir desperdício por planejamento melhor** (você compra e cozinha com mais alinhamento);
- **diminuir o estresse da cozinha** (passo a passo + timer).

---

## Pronto para usar? (mensagem para a landing)
Transforme sua lista de compras em refeições reais para a semana inteira:
crie uma lista, gere o plano com IA, siga no modo de preparo e ganhe paz no dia a dia.

