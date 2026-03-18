# Documentação para construção do site ListByMarket

Site institucional/landing para o app **ListByMarket**: apresentar o produto, benefícios e CTAs para download, com foco em **visual bonito**, **animações** e **boa visibilidade** (SEO, acessibilidade, performance).

---

## 1. Objetivo do site

- **Apresentar o app**: listas de compras, plano semanal com IA, receitas e preferências alimentares.
- **Gerar conversão**: levar o visitante a baixar o app (App Store / Google Play) ou a se cadastrar.
- **Transmitir confiança**: visual profissional, claro e moderno.

**Público:** pessoas que fazem compras no mercado, querem organizar a alimentação e economizar tempo.

---

## 2. Princípios de design

### 2.1 Bonito e memorável

- **Identidade visual alinhada ao app**: usar a mesma paleta (ex.: azul claro `#E6F4FE` do ícone Android), tipografia consistente e ícones/ilustrações no mesmo estilo.
- **Hierarquia clara**: um herói forte (headline + subheadline + CTA), seções bem separadas (Hero, Benefícios, Como funciona, Depoimentos, FAQ, CTA final).
- **Espaçamento generoso**: não amontoar conteúdo; respirar entre seções e blocos.
- **Imagens de qualidade**: mockups do app em dispositivo, ilustrações ou fotos de mercado/comida que reforcem o valor (listas, refeições).
- **Evitar “template genérico”**: escolher uma paleta, fontes e componentes com personalidade (ex.: bordas arredondadas, gradientes leves, sombras suaves), sem cair no “AI slop”.

### 2.2 Animações

- **Objetivo**: guiar a atenção, dar feedback e sensação de fluidez, sem atrapalhar leitura ou performance.
- **Regras**:
  - **Entrada na viewport**: elementos (títulos, cards, imagens) entram com fade + leve movimento (slide up, scale) quando a seção aparece (Intersection Observer ou lib de scroll animation).
  - **Microinterações**: botões com hover/active (leve scale, mudança de cor), links sublinhados animados, ícones com hover.
  - **Herói**: animação sutil no headline (fade-in, ou typewriter) e no CTA; mockup do app com parallax leve ou float.
  - **Performance**: preferir `transform` e `opacity` (GPU); evitar animar `width`/`height` em excesso; reduzir movimento para usuários que preferem `prefers-reduced-motion`.
- **Ferramentas sugeridas**: CSS animations + Intersection Observer; ou libs como Framer Motion (React), GSAP, ou AOS (Animate On Scroll), conforme stack do site.

### 2.3 Boa visibilidade

- **SEO**:
  - Título único por página (ex.: “ListByMarket – Lista de compras e plano de refeições com IA”).
  - Meta description atrativa e com palavras-chave (listas de compras, plano semanal, receitas, mercado).
  - Headings em ordem (H1 → H2 → H3); texto alternativo em imagens; URLs amigáveis.
  - Schema.org (SoftwareApplication) para o app (nome, descrição, link para stores).
- **Acessibilidade**:
  - Contraste de texto (mín. 4.5:1 para texto normal; 3:1 para texto grande).
  - Foco visível em links e botões; navegação por teclado.
  - Respeitar `prefers-reduced-motion: reduce` (desabilitar ou reduzir animações).
  - Labels em formulários; ARIA quando necessário.
- **Performance**:
  - Imagens otimizadas (WebP/AVIF), lazy load, tamanhos adequados (srcset).
  - Cores de loading/placeholder para evitar CLS.
  - Scripts não bloqueantes; CSS crítico acima da dobra quando fizer sentido.

---

## 3. Estrutura sugerida do site

| Seção | Conteúdo | Sugestão visual/animação |
|-------|----------|---------------------------|
| **Header** | Logo, navegação (Benefícios, Como funciona, FAQ), CTA “Baixar app” | Fixo; fundo sólido ou glass; CTA destacado. |
| **Hero** | Headline forte, subheadline, 1–2 CTAs (App Store, Google Play) e mockup do app | Headline com fade-in; mockup com float/parallax leve; CTAs com hover. |
| **Problema / Valor** | 1–2 frases: “Organize compras e refeições em um só lugar” | Texto central; entrada ao rolar. |
| **Benefícios** | 3–4 cards: Listas inteligentes, Plano semanal com IA, Receitas, Preferências alimentares | Cards entram em sequência (stagger) ao entrar no viewport. |
| **Como funciona** | 3–4 passos: Criar lista → Gerar plano → Cozinhar e aproveitar | Números ou ícones + texto; linha do tempo ou steps horizontais; animação por step. |
| **App preview** | Screenshots ou vídeo curto do app em uso | Slider ou grid; lazy load; opcional: vídeo em autoplay mute. |
| **Preço / CTA** | Mensagem tipo “Experimente grátis” + preço (ex. R$ 9,90/mês) e botões das lojas | Destaque; possível contador ou badge “41% de economia no anual”. |
| **Depoimentos** (opcional) | 2–3 frases de usuários ou beta testers | Carrossel ou cards com fade. |
| **FAQ** | 5–7 perguntas (ex.: “Como funciona o plano semanal?”, “Posso usar offline?”) | Accordion; ícones animados ao abrir. |
| **Footer** | Logo, links (Termos, Privacidade, Contato), redes sociais, botões das lojas novamente | Layout simples; links com hover. |

---

## 4. Stack técnica sugerida

- **Opção A – Simples e estático**: HTML/CSS/JS com animações em CSS + Intersection Observer; deploy em Vercel, Netlify ou GitHub Pages.
- **Opção B – React/Next**: Next.js (SSR/SSG) para SEO, React para componentes, Framer Motion para animações; deploy Vercel.
- **Opção C – Outro framework**: Astro (conteúdo estático + ilhas de interatividade), Remix, etc.

Recomendação para “bonito + animado + visibilidade”: **Next.js ou Astro** com componentes React e Framer Motion (ou GSAP), e Tailwind para layout/cores.

---

## 5. Conteúdo mínimo para lançamento

- **Textos**: headline e subheadline do Hero; 1 frase de valor; 3–4 benefícios (título + 1 linha); 3–4 passos “Como funciona”; 1 bloco de preço/CTA; 5–7 FAQs.
- **Mídia**: ver seção 5.1 (imagens adicionadas e onde usar).
- **Legal**: links para Termos de Uso e Política de Privacidade (podem ser páginas internas ou PDFs).
- **Conversão**: botões “Baixar na App Store” e “Disponível no Google Play” (imagens oficiais) apontando para as URLs das lojas quando disponíveis; ou “Cadastre-se para ser avisado” (email).

### 5.1 Imagens e mídia (adicionadas)

Imagens disponíveis para o site e onde usá-las.

**Assets do app (reutilizáveis no site):**

| Arquivo | Caminho | Uso no site |
|--------|---------|-------------|
| Ícone do app | `assets/images/icon.png` | Favicon, Open Graph, logo em header/footer (redimensionar conforme necessário). |
| Splash | `assets/images/splash-icon.png` | Hero (ao lado do mockup) ou seção de destaque; reforça identidade. |
| Favicon | `assets/images/favicon.png` | Aba do navegador (já usado no app web). |
| Ícone Android (foreground) | `assets/images/android-icon-foreground.png` | Alternativa para logo em fundo escuro ou colorido. |
| Ícone Android (background) | `assets/images/android-icon-background.png` | Fundo do ícone; útil para composição de arte do Hero. |

**Imagens adicionadas para o site (recomendado organizar em pasta dedicada):**

Sugestão de pasta: `assets/site/` ou `docs/site-images/` (se forem só referência para quem monta o site em outro repositório).

| Uso | Nome sugerido | Especificação |
|-----|----------------|---------------|
| **Hero – mockup do app** | `hero-mockup.png` ou `hero-device.png` | Celular com tela do app (screenshot ou mockup); proporção ~9:19; fundo transparente ou alinhado à paleta. |
| **App preview – telas** | `screenshot-lista.png`, `screenshot-plano.png`, `screenshot-receita.png` | 2–3 screenshots reais do app (lista, plano semanal, receita) para slider ou grid. |
| **Logo horizontal** (opcional) | `logo-site.svg` ou `logo-horizontal.png` | Logo com nome “ListByMarket” para header; pode ser ícone + texto. |
| **OG / redes sociais** | `og-image.png` | 1200×630 px; para compartilhamento (Open Graph, Twitter Card). |

**Boas práticas:** exportar em WebP (com fallback PNG); usar `alt` descritivo; lazy load abaixo da dobra; dimensões explícitas (evitar CLS).

---

## 6. Checklist pré-lançamento

- [ ] SEO: título, meta description, headings, alt em imagens, Schema SoftwareApplication.
- [ ] Acessibilidade: contraste, foco, teclado, `prefers-reduced-motion`.
- [ ] Performance: imagens otimizadas e lazy load, cores de placeholder, scripts não bloqueantes.
- [ ] Mobile: layout responsivo; CTAs e toques com área adequada (mín. 44px).
- [ ] Links: App Store e Google Play corretos; Termos e Privacidade funcionando.
- [ ] Analytics: tag (ex.: Google Analytics 4 ou Firebase) para medir acessos e cliques nos CTAs.

---

## 7. Paleta de cores (especificada)

Cores extraídas do app para o site manter a mesma identidade.

### 7.1 Cores principais

| Nome        | Hex       | Uso no site |
|------------|-----------|-------------|
| **Primária** | `#34C759` | Botões principais (CTA), links de destaque, ícones de sucesso, badges “Destaque”. |
| **Primária clara** | `#22C55E` | Hover em botões verdes, ícones secundários. |
| **Secundária** | `#E6F4FE` | Background do ícone Android no app; usar no site para áreas de destaque leves (hero, cards, faixas). |
| **Destaque (laranja)** | `#FFB020` | Botão secundário “Pular” no app; no site: CTAs alternativos, badges de oferta. |

### 7.2 Backgrounds e superfícies

| Nome        | Hex       | Uso no site |
|------------|-----------|-------------|
| **Fundo página** | `#FAFAF9` | Corpo da página (tom levemente quente). |
| **Fundo card / seção** | `#FFFFFF` | Cards, header, modais. |
| **Fundo suave** | `#F3F4F6` | Seções alternadas, inputs. |
| **Fundo sucesso leve** | `#E8F8EB` ou `#F0FDF4` | Destaques positivos (ex.: “Incluído no plano”). |

### 7.3 Texto

| Nome        | Hex       | Uso no site |
|------------|-----------|-------------|
| **Texto principal** | `#1F2925` ou `#1F2937` | Títulos e corpo. |
| **Texto secundário** | `#6B7280` | Legendas, descrições, metadados. |
| **Texto terciário** | `#9CA3AF` | Placeholders, hints. |
| **Texto em botão primário** | `#FFFFFF` | Sobre fundo verde/escuro. |

### 7.4 Bordas e divisórias

| Nome        | Hex       |
|------------|-----------|
| **Borda padrão** | `#E5E7EB` |
| **Borda suave** | `#F3F4F6` |

### 7.5 Semânticas

| Nome        | Hex       | Uso no site |
|------------|-----------|-------------|
| **Sucesso** | `#34C759` (ou `#059669` para texto em fundo verde claro) | Mensagens de sucesso, checkmarks. |
| **Erro** | `#DC2626` | Erros, alertas destrutivos. |
| **Erro fundo** | `#FEE2E2` | Background de mensagens de erro. |

### 7.6 Uso rápido (CSS / Tailwind)

```css
:root {
  --color-primary: #34C759;
  --color-primary-light: #22C55E;
  --color-accent: #E6F4FE;
  --color-highlight: #FFB020;
  --color-bg: #FAFAF9;
  --color-surface: #FFFFFF;
  --color-text: #1F2925;
  --color-text-muted: #6B7280;
  --color-border: #E5E7EB;
}
```

**Contraste:** usar `#1F2925` ou `#1F2937` sobre `#FAFAF9` e `#FFFFFF` para texto; `#FFFFFF` sobre `#34C759` em botões (atende acessibilidade).

---

## 8. Referências rápidas

- **Cores**: ver seção 7 (paleta completa).
- **Nome e slug**: ListByMarket; domínio sugerido: listbymarket.com.br ou listbymarket.app.
- **App stores**: package `com.listbymarket.app`; quando publicar, substituir links placeholder pelos definitivos.

Com isso, o site fica alinhado ao app, bonito, animado e com boa visibilidade (SEO e acessibilidade). Se quiser, o próximo passo pode ser um guia de implementação por seção (ex.: Hero em React + Framer Motion) ou um esboço de componentes em código.
