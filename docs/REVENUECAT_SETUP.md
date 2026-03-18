# Configuração do RevenueCat

Este documento descreve o que você precisa fazer no **RevenueCat** (e nas lojas) para que as assinaturas funcionem no app.

---

## 1. Conta e projeto no RevenueCat

1. Crie uma conta em [app.revenuecat.com](https://app.revenuecat.com/signup) (plano gratuito cobre até ~$2.5k MRR).
2. Crie um **Project** (ex.: "ListByMarket").
3. No project, você vai configurar **Apps** (iOS e Android) e **Products**.

---

## 2. O que configurar no RevenueCat (por app)

### 2.1 Adicionar app iOS

- Em **Project** → **Apps** → **+ New**.
- Escolha **Apple App Store**.
- Nome: ex. "ListByMarket iOS".
- **App-Specific Shared Secret**: vem do App Store Connect (veja abaixo).
- **Bundle ID**: o mesmo do seu `app.json` / `expo` (ex.: `com.suaempresa.listbymarket`).

Depois de salvar, o RevenueCat gera uma **Public API Key** (começa com `appl_`). Essa é a chave que você usa no app para iOS.

### 2.2 Adicionar app Android

- **+ New** → **Google Play Store**.
- Nome: ex. "ListByMarket Android".
- **Package name**: o mesmo do Android no seu projeto (ex.: `com.suaempresa.listbymarket`).
- **Service account credentials**: JSON da conta de serviço do Google Play (veja documentação RevenueCat/Google Play).

A chave pública gerada para Android costuma começar com `goog_`.

### 2.3 Entitlement (acesso premium)

- Em **Project** → **Entitlements** → **+ New** (ou use um já existente).
- **Identifier**: o valor que você definir aqui é o que o app usa para saber se o usuário tem acesso Pro. Por padrão o app espera **`pro`**. Se no dashboard o identifier for outro (ex.: **`MarketList Pro`**), defina no `.env`:
  - `EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID=pro` (padrão) ou
  - `EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID="MarketList Pro"` (se o identifier no RevenueCat tiver espaço; use aspas no .env).
- Os **Products** (Monthly, Yearly) precisam estar ligados a esse entitlement em **Entitlements** → [seu entitlement] → **Associated products**.

### 2.4 Products (produtos nas lojas)

- Em **Project** → **Products** → **+ New**.
- Crie pelo menos dois produtos (os mesmos que você criar no App Store Connect e no Google Play):
  - **Annual**: ex. `annual_pro` ou `listbymarket_annual`.
  - **Monthly**: ex. `monthly_pro` ou `listbymarket_monthly`.

Cada produto precisa ter o **Product ID** idêntico ao cadastrado na loja (Apple/Google).

### 2.5 Offering (ofertas)

- Em **Project** → **Offerings** → **+ New**.
- **Identifier**: use **`default`** (o código usa `REVENUECAT_DEFAULT_OFFERING_ID = "default"`).
- Adicione **Packages** ao offering:
  - Um package do tipo **Annual** ligado ao product anual.
  - Um package do tipo **Monthly** ligado ao product mensal.

Assim o app recebe “default” como offering atual e lista os pacotes anuais e mensais.

---

## 3. App Store Connect (iOS)

1. Crie os **In-App Purchases** (assinaturas):
   - **Subscription Group**: ex. "ListByMarket Premium".
   - Dentro do grupo, crie:
     - Assinatura **anual** (ex. "Annual Plan") com preço e trial se quiser.
     - Assinatura **mensal** (ex. "Monthly Plan").
2. Os **Product IDs** (ex.: `annual_pro`, `monthly_pro`) devem ser **exatamente** os mesmos que você colocou nos **Products** do RevenueCat.
3. Em **App Information** → **App-Specific Shared Secret**: gere um shared secret e cole no RevenueCat (app iOS).

---

## 4. Google Play Console (Android)

1. Em **Monetize** → **Products** → **Subscriptions**, crie as assinaturas:
   - Uma **anual** e uma **mensal** com os mesmos **Product IDs** usados no RevenueCat.
2. Crie uma **Service Account** (JSON) com permissão para a API do Google Play e faça o upload desse JSON no RevenueCat (app Android).

---

## 5. Chaves no seu projeto (.env)

### Opção 1: Teste (recomendado para dev)

Use uma **única** chave de teste do RevenueCat (válida para iOS e Android no dashboard):

```env
# RevenueCat – modo teste (dashboard RevenueCat → Project → API Keys → pode usar uma "test" key)
EXPO_PUBLIC_REVENUECAT_API_KEY_TEST=test_cSeNgMBMXHxYZSCkvOJwBLJlkOz
```

Com `EXPO_PUBLIC_REVENUECAT_API_KEY_TEST` definida, o app usa essa chave em ambas as plataformas e o log do SDK fica em **VERBOSE** em desenvolvimento.

### Opção 2: Produção (por plataforma)

Para compras reais, use as Public API Keys por plataforma:

```env
EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE=appl_xxxxxxxxxxxx
EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE=goog_xxxxxxxxxxxx
```

- **iOS**: chave do app Apple no RevenueCat (`appl_...`).
- **Android**: chave do app Google no RevenueCat (`goog_...`).

### Entitlement (identifier)

Se no RevenueCat o entitlement tiver **Identifier** diferente de `pro` (ex.: "MarketList Pro"):

```env
EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID="MarketList Pro"
```

Se tiver espaço no nome, use aspas no .env. Se não definir, o app usa `pro`.

### Prioridade

Se **EXPO_PUBLIC_REVENUECAT_API_KEY_TEST** estiver definida, ela tem prioridade (teste). Caso contrário, o app usa as chaves Apple/Google conforme a plataforma.

Sem nenhuma chave, o SDK não inicializa e o paywall mostra planos estáticos e o botão “Continuar” segue para o fluxo pós-paywall (útil para desenvolvimento sem loja).

---

## 6. Onde definir os valores (preços)

Os **valores em dinheiro** (R$, etc.) são definidos nas **lojas**, não no RevenueCat:

| Onde | O que fazer |
|------|----------------|
| **App Store Connect** (iOS) | Ao criar cada assinatura (Annual / Monthly), você define o **preço** (ex.: R$ 89,99/ano, R$ 9,99/mês). |
| **Google Play Console** (Android) | Ao criar cada assinatura, você define o **preço** e a moeda. |

No **RevenueCat** você não coloca o valor em reais. Você só:

1. Cria **Products** com o **mesmo Product ID** que você usou na App Store / Google Play (ex.: `annual_pro`, `monthly_pro`).
2. Cria o **Offering** `default` e adiciona **Packages** (Annual, Monthly) ligados a esses products.

O app recebe os pacotes do RevenueCat e exibe **product.priceString** — esse valor vem da loja (Apple/Google). Ou seja: **preço = na loja; RevenueCat = espelha e entrega no app.**

### 6.1. Preço em dólar em vez de reais (Brasil)

Se o valor aparece em **USD** (ex.: $79.99) para usuários no Brasil, **não é necessário converter no app**. O app só mostra o que a loja envia; a correção é nas **lojas**, com preços localizados:

| Loja | O que fazer |
|------|----------------|
| **App Store Connect** | No produto da assinatura → **Pricing** → **Add Pricing** (ou editar territórios). Para **Brazil**, defina o preço em **BRL** (ex.: R$ 79,99). A Apple usa a tabela de preços ou você define manualmente por território. |
| **Google Play Console** | Na assinatura → **Pricing** → defina preços por país. Para **Brasil**, escolha **BRL** e o valor (ex.: R$ 79,99). |

Depois disso, a loja passa a devolver `priceString` em reais (ex.: "R$ 79,99") e o app continua exibindo esse valor sem nenhuma conversão.

**Sobre o dashboard do RevenueCat:** o "Total Spent" em **USD** é a moeda de relatório do RevenueCat (normalização para comparação). O que o usuário foi cobrado de fato é a moeda do país dele na loja (ex.: BRL no Brasil). Ou seja, "USD 79,99" no perfil do cliente pode ser o valor convertido para relatório; o cliente no Brasil pode ter pago em reais se você tiver configurado preço em BRL na loja.

### 6.2. Conversão de exibição USD → R$ no app

Se a loja ainda devolve preço em **USD** (ex.: $79,98) e você quer que o app **exiba** em reais, o projeto faz essa conversão na interface: quando o `priceString` vem em dólar, o app converte com uma taxa e mostra em "R$ X,XX". A taxa padrão é **6** (1 USD = 6 BRL). Para ajustar, defina no `.env`:

```env
EXPO_PUBLIC_USD_TO_BRL_RATE=6
```

A **cobrança** continua sendo a que a loja aplica (USD ou BRL conforme a configuração da loja). A conversão é só para exibição.

---

## 7. Por que o botão não faz a compra? (hasOfferings: false)

Se no log aparece **`hasOfferings: false`** ou **`[PaywallVM] Nenhum pacote disponível`**, o RevenueCat não está devolvendo nenhum pacote. O app então mostra os planos estáticos (R$89,99 / R$9.99) e, ao tocar em "Continuar", **não** chama a loja — só segue para a tela de preferências.

**O que conferir no RevenueCat:**

1. **Offerings** → existe um offering com identifier **`default`**?
2. Nesse offering, você adicionou **Packages** (ex.: Annual, Monthly)?
3. Cada package está ligado a um **Product** que tem o **Product ID** igual ao da App Store / Google Play?
4. **Apps** → o app (iOS e/ou Android) está criado e a **Store** está conectada (Shared Secret / Service Account)?

Se estiver usando **chave de teste** (`EXPO_PUBLIC_REVENUECAT_API_KEY_TEST`), o RevenueCat ainda precisa ter o **Offering "default"** e pelo menos um **Package** configurado. Sem isso, a API devolve ofertas vazias e o app não inicia a compra.

---

## 7.1. "Compra não ativada" (entitlement ativo: false)

Se a compra conclui na loja mas o app mostra **"Compra não ativada"** ou **"Compra registrada, mas o acesso Pro não foi ativado"**, o RevenueCat não está concedendo o entitlement **`pro`** após a compra.

**Correção no RevenueCat:**

1. Vá em **Project** → **Entitlements** e confirme o **Identifier** do entitlement (ex.: `pro` ou `MarketList Pro`). O app usa esse valor; se for diferente de `pro`, defina `EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID` no .env (veja seção 5).
2. Vá em **Project** → **Products**. Cada produto (ex.: `monthly`, `yearly`) precisa estar **ligado a esse entitlement**. Em **Entitlements** → [seu entitlement] → **Associated products** devem aparecer os products.
3. Nos **Offerings** → **default**, os **Packages** usam esses products; ao comprar, o RevenueCat concede o entitlement dos products. Se os products não tiverem o entitlement **pro** associado, o app recebe `entitlement ativo: false`.

Depois de ligar os products ao entitlement **pro**, teste de novo ou use **Restaurar compras** no app.

---

## 7.2. App mostra erro mas o RevenueCat mostra a compra

Se a compra aparece em **RevenueCat** (Customers, Recent sandbox transactions) mas o app exibe erro, há duas causas comuns:

| Causa | Sintoma no app | O que fazer |
|--------|-----------------|-------------|
| **SDK não configurado a tempo** | Log `[RevenueCat] getOfferings: SDK não configurado` e "Nenhum pacote disponível". Às vezes o paywall carrega antes do SDK terminar de configurar. | O app agora configura o RevenueCat no **root layout** (ao abrir o app) e o paywall **tenta carregar os pacotes de novo** após 800 ms se a primeira vez falhar. Se ainda falhar, confira se a chave no `.env` está correta e se o app foi reiniciado após alterar o `.env`. |
| **Identifier do entitlement diferente** | Compra conclui mas o app mostra "Compra não ativada". No dashboard o entitlement tem Identifier "MarketList Pro" (ou outro). | Defina no `.env`: `EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID="MarketList Pro"` (igual ao Identifier do RevenueCat). Veja seção 5. |
| **Entitlement não ligado aos products** | Mesmo com products ligados, o app não ativa. | Confirme em **Entitlements** → [seu entitlement] → **Associated products** que Monthly e Yearly estão listados. Veja a seção 7.1. |

Em ambos os casos a transação pode estar registrada no RevenueCat; o app só considera sucesso quando o **entitlement** (com o identifier configurado no app) está ativo após a compra.

---

## 8. Build do app (compras reais)

- Compras reais **não** funcionam no **Expo Go**.
- É necessário um **development build** (ex.: `eas build` ou `expo prebuild` + build nativo).
- Teste em dispositivo real ou simulador com Store configurada (sandbox Apple / licença de teste Google).

---

## 9. Resumo do que o RevenueCat precisa ter

| Onde           | O quê                                                                 |
|----------------|-----------------------------------------------------------------------|
| **Apps**       | 1 app iOS (Bundle ID + Shared Secret) e 1 app Android (Package + JSON). |
| **Entitlement**| Um entitlement com identifier **`pro`**.                              |
| **Products**   | Pelo menos 2 products com IDs iguais aos da App Store e Google Play.  |
| **Offering**   | Um offering com identifier **`default`** e 2 packages (annual, monthly). |
| **Seu .env**   | `EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE` e `EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE`. |

Depois disso, o app:

- Inicializa o RevenueCat no layout do app e identifica o usuário com o `userId` do Supabase.
- No paywall (UI própria), carrega o offering **default** e exibe os pacotes com preços reais.
- Ao comprar ou restaurar, atualiza o status em **Supabase** e redireciona para a tela de preferências.
- Em **Settings** → **Gerenciar assinatura** abre o **Customer Center** do RevenueCat (se `react-native-purchases-ui` estiver instalado); caso contrário, abre o paywall para restaurar compras.

---

## 10. Customer Center (opcional)

Para que **Gerenciar assinatura** abra a tela nativa do RevenueCat (cancelar, restaurar, ver ofertas):

```bash
npx expo install react-native-purchases-ui
```

Sem esse pacote, o botão “Gerenciar assinatura” leva o usuário ao paywall, onde ele pode tocar em “Restaurar compras”.
