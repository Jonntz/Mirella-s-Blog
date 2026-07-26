# Mirella's — Design System & Identidade Visual

*Blog de Gestão Empresarial — especificação de design para implementação futura em Next.js + Notion API*

> Este documento reúne a identidade visual e o sistema de design do Mirella's: paleta, tipografia, componentes e o layout de cada tela do blog. Serve tanto como briefing visual (para gerar os protótipos no Claude Design) quanto como referência técnica para o desenvolvimento.

## Sumário

1. [Visão Geral da Marca](#1-visão-geral-da-marca)
2. [Cores](#2-cores)
3. [Tipografia](#3-tipografia)
4. [Grid, Espaçamento e Breakpoints](#4-grid-espaçamento-e-breakpoints)
5. [Elevação, Bordas e Efeitos](#5-elevação-bordas-e-efeitos)
6. [Princípios de Design](#6-princípios-de-design)
7. [Biblioteca de Componentes](#7-biblioteca-de-componentes)
8. [Especificação das Telas](#8-especificação-das-telas)
9. [Skeletons e Loading States](#9-skeletons-e-loading-states)
10. [Motion e Transições](#10-motion-e-transições)
11. [Acessibilidade](#11-acessibilidade)
12. [Notas Técnicas para Next.js e Notion API](#12-notas-técnicas-para-nextjs-e-notion-api)
13. [Tokens Prontos para Implementação](#13-tokens-prontos-para-implementação)

---

## 1. Visão Geral da Marca

**Nome:** Mirella's
**Segmento:** Gestão Empresarial — conteúdo editorial de autoridade para gestores, empreendedores e profissionais de negócios
**Direção estética:** minimalismo funcional (referência Apple) + rigor estrutural de componentes (referência shadcn/ui)

A combinação de uma paleta terrosa/vinho com tipografia serifada (Lora) foge do padrão "corporativo azul + sans-serif genérica" da maioria dos blogs de negócios — o resultado se aproxima mais de uma publicação editorial de autoridade do que de um blog institucional. Esse é o ponto de partida de todas as decisões abaixo: o conteúdo é o protagonista, a marca aparece com poucas cores usadas de forma consistente, e cada elemento de interface é discreto o suficiente para não competir com o texto.

**Elemento de assinatura:** a barra de progresso de leitura em Dourado combinada com o índice (TOC) de marcador ativo é o detalhe visual que identifica uma página de post do Mirella's à primeira vista — reforça a ideia de "leitura guiada", o que combina com um blog de conteúdo mais denso como gestão empresarial.

---

## 2. Cores

### 2.1 Paleta de marca (fornecida por você)

| Nome | Hex | RGB | Papel | Uso recomendado |
|---|---|---|---|---|
| **Vinho** | `#800000` | 128, 0, 0 | Primária | CTAs principais, links ativos, wordmark, estado ativo da navegação |
| **Café** | `#633A2C` | 99, 58, 44 | Secundária | Rodapé, botões secundários, título alternativo |
| **Dourado** | `#B8860B` | 184, 134, 11 | Acento interativo | Hover de links, foco, ícones, marcador ativo do TOC, barra de progresso |
| **Dourado Suave** | `#B88A2C` | 184, 138, 44 | Acento decorativo | Fundo de tags/badges, divisores, detalhes |
| **Areia** | `#E0D6B8` | 224, 214, 184 | Superfície quente | Fundos alternados, skeletons, blocos de destaque |

### 2.2 Paleta neutra (complemento proposto)

A paleta original é inteiramente composta por tons quentes — não há neutros para texto de leitura longa nem para fundos "de respiro". Para não recorrer a um cinza genérico (que quebraria a identidade), a escala abaixo foi derivada matematicamente da própria paleta, misturando um marrom quase preto com branco:

| Nome | Hex | Uso |
|---|---|---|
| Branco | `#FFFFFF` | Fundo base |
| Areia Clara | `#EEE8D8` | Fundo alternado de seções (background-alt) |
| Borda | `#E9E8E7` | Bordas, divisores, contorno de inputs |
| Tinta Suave | `#716864` | Texto secundário, metadados, legendas |
| Tinta | `#241610` | Texto de corpo e títulos — substitui o preto puro |

### 2.3 Cores semânticas (uso pontual)

| Nome | Hex | Uso |
|---|---|---|
| Sucesso | `#4C7A5B` | Confirmação de inscrição na newsletter |
| Erro | `#B23B3B` | Validação de formulário (busca, newsletter) |

Use com moderação — a paleta de marca continua sendo a protagonista visual.

### 2.4 Contraste (WCAG) — validado

Calculado a partir da luminância relativa de cada cor:

| Combinação | Contraste | Texto normal (min. 4.5:1) | Texto grande / UI (min. 3:1) |
|---|---|---|---|
| Tinta sobre Branco | 17,54:1 | ✅ AAA | ✅ |
| Vinho sobre Branco | 10,95:1 | ✅ AAA | ✅ |
| Café sobre Branco | 9,67:1 | ✅ AAA | ✅ |
| Branco sobre Vinho (botão primário) | 10,95:1 | ✅ AAA | ✅ |
| Branco sobre Café (rodapé) | 9,67:1 | ✅ AAA | ✅ |
| Vinho sobre Areia | 7,55:1 | ✅ AAA | ✅ |
| Café sobre Areia | 6,67:1 | ✅ AA | ✅ |
| Tinta Suave sobre Branco | 5,43:1 | ✅ AA | ✅ |
| **Dourado sobre Branco** | **3,25:1** | ❌ Falha | ✅ (só UI/texto grande) |
| **Dourado Suave sobre Branco** | **3,13:1** | ❌ Falha | ✅ (no limite) |

**Regra prática:** Vinho, Café e Tinta podem ser usados como cor de texto em qualquer tamanho. Os dois tons de Dourado **não devem ser usados em texto corrido pequeno** — reserve-os para ícones, bordas, fundos de badge, sublinhados e a barra de progresso, onde a área maior do elemento compensa o contraste mais baixo.

---

## 3. Tipografia

**Família única:** [Lora](https://fonts.google.com/specimen/Lora) (serifada), pesos 400 / 500 / 600 / 700, com itálico correspondente em cada peso.

**Sublinhado:** tratado como `text-decoration`, não como variante da fonte. Usado em links dentro do corpo do artigo (convenção editorial clássica — ajuda a diferenciar link de ênfase mesmo numa fonte serifada) e como microinteração (sublinhado animado) em links de navegação e botões "link".

> O sistema usa Lora em 100% da interface — títulos, corpo e elementos de UI — conforme especificado. Se, na implementação, textos muito pequenos (labels de formulário, timestamps) ficarem "pesados" em serifada, uma sans-serif de sistema pode entrar como exceção pontual só ali — mas o padrão do sistema permanece 100% Lora.

### 3.1 Escala tipográfica

| Estilo | Desktop | Mobile | Peso | Line-height | Uso |
|---|---|---|---|---|---|
| Display | 48px / 3rem | 32px / 2rem | 700 | 1,15 | Título do Hero, H1 do post |
| H1 | 36px | 28px | 700 | 1,2 | Títulos de página (Categorias, Todas as Postagens) |
| H2 | 28px | 24px | 600 | 1,25 | Seções, H2 dentro do artigo |
| H3 | 22px | 20px | 600 | 1,3 | Subseções do artigo |
| H4 | 18px | 17px | 600 | 1,4 | Título de card |
| Lead | 18px | 16px | 400 itálico | 1,6 | Excerpt no Hero e nos cards |
| Corpo | 17px | 16px | 400 | 1,75 | Texto corrido do artigo |
| Pequeno | 14px | 14px | 400 / 500 | 1,5 | Data, autor, tempo de leitura |
| Caption/Tag | 12px | 12px | 500, uppercase, +0,02em | 1,4 | Badges e tags |

Nos tamanhos Display e H1, aplique `letter-spacing: -0.02em` — aperta levemente o rastreamento e dá o acabamento "premium" que aproxima do padrão Apple. No corpo do artigo, mantenha `line-height: 1.75`: é leitura longa, então a folga entre linhas importa mais do que densidade.

---

## 4. Grid, Espaçamento e Breakpoints

### 4.1 Breakpoints

| Nome | Largura | Colunas do feed | Padding lateral |
|---|---|---|---|
| Mobile | < 640px | 1 | 20px |
| Tablet | 640–1023px | 2 | 32px |
| Desktop | 1024–1279px | 3 | 48px |
| Wide | ≥ 1280px | 3 (container centralizado) | 48px |

**Container:** largura máxima de 1280px, centralizado.
**Coluna de artigo:** largura máxima de 720px (ideal para leitura em Lora 17px — em torno de 70–75 caracteres por linha).

### 4.2 Espaçamento

Escala compatível com Tailwind, para facilitar a implementação 1:1:

| Token | Valor | Uso típico |
|---|---|---|
| space-1 | 4px | Espaço entre ícone e texto |
| space-2 | 8px | Padding interno pequeno |
| space-3 | 12px | Padding de badge/tag |
| space-4 | 16px | Padding padrão de card |
| space-6 | 24px | Espaço entre elementos de um bloco |
| space-8 | 32px | Espaço entre cards do grid |
| space-12 | 48px | Espaço entre blocos menores de uma seção |
| space-16 | 64px | Espaço entre seções |
| space-24 | 96px | Espaço acima/abaixo do Hero e blocos principais |

---

## 5. Elevação, Bordas e Efeitos

### 5.1 Raio de borda

| Token | Valor | Uso |
|---|---|---|
| radius-sm | 6px | Badges pequenos, inputs |
| radius-md | 10px | Botões |
| radius-lg | 16px | Cards |
| radius-xl | 24px | Imagem do Hero, capa do post |
| radius-full | 9999px | Pills, tags, avatar |

### 5.2 Sombra

Sombras suaves com base na cor Tinta em vez de preto puro — mantém o tom quente mesmo na sombra:

```
shadow-sm:    0 2px 8px rgba(36, 22, 16, 0.06)
shadow-md:    0 8px 24px rgba(36, 22, 16, 0.08)
shadow-lg:    0 16px 48px rgba(36, 22, 16, 0.12)
shadow-hover: 0 12px 32px rgba(36, 22, 16, 0.14)   /* hover de card */
```

### 5.3 Navbar com blur

`backdrop-filter: blur(12px)` + fundo branco a 85% de opacidade — o efeito "vidro fosco" característico da Apple, usado só na navbar sticky.

---

## 6. Princípios de Design

- **Conteúdo primeiro** — a hierarquia tipográfica guia o olho; nenhum elemento decorativo compete com o texto.
- **Espaço em branco generoso** — mínimo de 64–96px entre seções principais.
- **Poucas cores, usadas com intenção** — Vinho e Dourado aparecem como acento pontual, nunca dominando grandes áreas.
- **Motion sutil e funcional** — toda animação orienta o usuário; nada se move só para chamar atenção.
- **Consistência via componentização** — todo elemento nasce do mesmo pequeno conjunto de tokens, a mesma filosofia por trás do shadcn/ui: componentes previsíveis, acessíveis e compostos a partir de peças pequenas.

---

## 7. Biblioteca de Componentes

Cada componente abaixo é referenciado nas telas da seção 8 — leia esta parte como o catálogo de peças do sistema.

### 7.1 Navbar (sticky)
- Altura: 72px desktop / 64px mobile. Fundo com blur (ver 5.3); ganha `shadow-sm` sutil ao rolar a página (transição 200ms).
- Estrutura: **logo** "Mirella's" (Lora 700) à esquerda · **navegação** central (Categorias ▾, Todas as Postagens, Todas as Categorias) · **busca + newsletter** (opcional) à direita.
- Dropdown de Categorias lista as categorias com contagem de posts.
- Mobile (< 1024px): logo + ícone de busca + hambúrguer → abre um painel lateral (Sheet) com todos os links empilhados.
- Referência shadcn/ui: `NavigationMenu`, `Sheet` (mobile), `DropdownMenu`.

### 7.2 Busca
- Gatilho: ícone de lupa na navbar + atalho `⌘K` / `Ctrl K`.
- Abre um modal centralizado tipo command palette: campo de busca no topo, resultados agrupados por categoria (miniatura + título + categoria).
- Estado vazio: mostra os posts mais recentes como sugestão.
- Referência shadcn/ui: `Command` + `Dialog`.

### 7.3 Card de Postagem
- Imagem de capa 16:9 (`radius-lg`), badge de categoria sobreposta no canto superior, título (H4, truncado em 2 linhas), excerpt (Pequeno, truncado em 2 linhas), rodapé do card com data + tempo de leitura.
- Fundo branco, borda 1px na cor Borda.
- Hover: eleva (`translateY(-4px)` + `shadow-hover`) e a imagem aplica `scale(1.04)` — transição 250ms ease-out.
- Referência shadcn/ui: `Card` + `Badge`.

### 7.4 Hero (post em destaque)
- Desktop: split 55/45 — imagem grande à esquerda (`radius-xl`), conteúdo à direita (badge, título Display, lead, meta, botão "Ler artigo").
- Mobile: empilhado, imagem no topo.
- Fundo do bloco em Areia Clara, para diferenciar visualmente do feed abaixo.

### 7.5 Badge / Tag
- **Badge de categoria:** pill com fundo Dourado Suave a 15% de opacidade, texto em Café, `radius-full`.
- **Tag de artigo:** outline (borda 1px Dourado), texto Café, fundo transparente, `radius-full`.
- Referência shadcn/ui: `Badge`.

### 7.6 Botões

| Variante | Fundo | Texto | Hover |
|---|---|---|---|
| Primário | Vinho | Branco | Escurece 8%, `shadow-sm` |
| Secundário | Transparente, outline Café | Café | Fundo Areia Clara |
| Ghost/Link | Transparente | Dourado | Sublinhado desliza da esquerda (200ms) |

Tamanhos: sm (36px), md (44px), lg (52px) de altura. Referência shadcn/ui: `Button`.

### 7.7 Índice automático (TOC)
- Gerado a partir dos headings H2/H3 do conteúdo vindo do Notion.
- Desktop: sidebar sticky à direita da coluna de artigo (offset = altura da navbar + 24px); item da seção ativa ganha barra vertical Dourado + peso 600.
- Mobile: colapsado num accordion "Neste artigo" logo abaixo do cabeçalho do post.
- Scroll suave ao clicar em qualquer item. Referência shadcn/ui: `ScrollArea`, `Accordion` (mobile).

### 7.8 Barra de progresso de leitura
- Fixa no topo da viewport, 3px de altura, preenchimento em Dourado sobre trilho em Areia Clara.
- Acompanha apenas o progresso dentro do conteúdo do artigo, não a página toda. Visível só na página de post.

### 7.9 Compartilhamento social
- Ícones minimalistas de traço (estilo Lucide): WhatsApp, LinkedIn, X, Facebook, Copiar link.
- Desktop: rail vertical sticky à esquerda da coluna de artigo.
- Mobile: linha horizontal abaixo do cabeçalho do post.
- WhatsApp em destaque — o público brasileiro compartilha majoritariamente por lá.

### 7.10 Paginação
- Números de página + Anterior/Próxima; página atual com fundo Vinho e texto branco, demais em outline Café.
- Mobile: simplificada para "‹ Anterior — Página X de Y — Próxima ›". Referência shadcn/ui: `Pagination`.

### 7.11 Rodapé
- Fundo Café, texto em Branco/Areia.
- Colunas: sobre o Mirella's, categorias principais, newsletter (opcional), redes sociais. Copyright na base, separado por uma linha sutil (Borda a 20% sobre Café).

### 7.12 Página 404
- Layout centralizado, bastante espaço em branco.
- "404" em Display, com Dourado ou outline Vinho.
- Mensagem curta e direta, campo de busca centralizado, botão "Voltar para o início".
- Opcional: 3 posts recentes/populares logo abaixo, para reter quem chegou ali por engano.

---

## 8. Especificação das Telas

### 8.1 Homepage
1. Navbar sticky
2. **Hero** com o post mais recente (componente 7.4)
3. Seção "Publicações Recentes" (H2) com grid das ~10 postagens seguintes — 3 colunas desktop / 2 tablet / 1 mobile (componente 7.3)
4. Botão "Ver todos os artigos →" ao final da grid
5. *(Opcional)* bloco de newsletter
6. Rodapé

### 8.2 Todas as Postagens (paginado)
1. Navbar sticky
2. Cabeçalho H1 "Todos os Artigos" + contador total de posts
3. *(Opcional)* filtro por categoria + ordenação
4. Grid igual ao da home — 12 posts por página
5. Paginação (componente 7.10)
6. Rodapé

### 8.3 Todas as Categorias
1. Navbar sticky
2. Cabeçalho H1 "Categorias"
3. Grid de cards de categoria — 1 col mobile / 2 tablet / 3–4 desktop. Cada card: nome (H4), contagem de posts, descrição curta opcional, barra de acento em Dourado Suave no topo do card
4. Rodapé

### 8.4 Postagens por Categoria
1. Navbar sticky
2. Breadcrumb: Início > Categorias > [Nome da categoria]
3. Cabeçalho: nome da categoria (H1), descrição, contagem de posts
4. Grid paginado igual ao de 8.2, filtrado pela categoria
5. Rodapé

### 8.5 Página de Post
1. Barra de progresso de leitura fixa no topo (componente 7.8)
2. Navbar sticky
3. Breadcrumb: Início > [Categoria] > [Título, truncado]
4. Cabeçalho: badge de categoria, título Display, meta (autor opcional, data, tempo de leitura)
5. Imagem de capa full-width (`radius-xl`)
6. **Desktop (≥1024px):** duas colunas — conteúdo (max 720px) + sidebar com TOC sticky (componente 7.7); compartilhamento em rail lateral (7.9)
7. Corpo do artigo em Lora: H2/H3 estilizados, blockquote com borda esquerda Dourado, imagens com legenda em Pequeno/Tinta Suave
8. Tags ao final do conteúdo (7.5)
9. Compartilhamento — mobile: linha horizontal abaixo do título
10. *(Opcional)* bio do autor
11. "Posts Relacionados" — 3 cards (7.3)
12. Rodapé

**Mobile (< 1024px):** o TOC vira um accordion "Neste artigo" logo abaixo do cabeçalho, em vez da sidebar.

### 8.6 Página 404
Ver componente 7.12 — layout de página única, sem os itens de navegação de categorias (mantém só logo + busca).

---

## 9. Skeletons e Loading States

- **Skeleton de card:** retângulo pulsante no lugar da imagem + 2 barras (título) + 1 barra menor (excerpt) + 1 barra pequena (meta), com o mesmo `radius-lg` do card real.
- **Skeleton do Hero:** mesma lógica, em escala maior.
- **Skeleton do artigo:** barra de título larga, barra de meta, blocos de parágrafo com larguras variadas.
- **Animação:** pulso de opacidade 0,6 ↔ 1, 1,5s ease-in-out infinito, usando Areia Clara como base — evita o cinza genérico e mantém a identidade mesmo em estado de carregamento.
- **Quando usar:** ao buscar dados da API do Notion no client, ou como fallback de `Suspense` no Next.js durante a geração/revalidação da página.

---

## 10. Motion e Transições

| Interação | Transição |
|---|---|
| Hover de card | elevação + zoom da imagem, 250ms ease-out |
| Navbar ao rolar | fundo/sombra, 200ms |
| Troca de página | fade + `translateY(8px→0)`, 300ms (Framer Motion) |
| Abertura de modal (busca, menu mobile) | `scale(0.96→1)` + fade, 200ms |
| Link sublinhado (hover) | `width 0→100%`, 200ms |

Easing padrão: `cubic-bezier(0.16, 1, 0.3, 1)` — suave e sem "bounce", próximo do que a Apple usa. Sempre respeitar `prefers-reduced-motion`, desativando ou reduzindo as animações quando o usuário preferir.

---

## 11. Acessibilidade

- Contraste validado na seção 2.4 — nenhum texto usa os tons de Dourado em corpo pequeno.
- Foco visível em todo elemento interativo: `outline: 2px solid` na cor Dourado, com `offset: 2px` — nunca remover o outline sem um substituto equivalente.
- HTML semântico: `<nav>`, `<main>`, `<article>`, `<aside>` para o TOC, hierarquia correta de headings (nunca pular de H1 para H3).
- Texto alternativo obrigatório em toda imagem (puxado da propriedade correspondente no Notion).
- Navegação completa por teclado: menu mobile, busca, TOC e paginação.

---

## 12. Notas Técnicas para Next.js e Notion API

- **Fonte:** carregar via `next/font/google` (subset `latin`, pesos `400/500/600/700`, estilos `normal` e `italic`, `display: 'swap'`) — snippet completo na seção 13.
- **Conteúdo:** consumir a API oficial do Notion (`@notionhq/client`) com um conversor de blocos (`react-notion-x` ou `notion-to-md`) para renderizar o corpo do artigo.
- **Cache:** o conteúdo do Notion não muda em tempo real, então ISR com `revalidate` (ex.: 3600s) ou regeneração via webhook do Notion é suficiente — evita bater na API a cada request.
- **Imagens do Notion:** as URLs de arquivo do Notion expiram. Vale re-hospedar/fazer proxy das imagens (storage próprio ou serviço de cache) antes de servir via `next/image`.
- **Tempo de leitura:** calcular a partir da contagem de palavras do conteúdo renderizado (~200 palavras/minuto em português).
- **TOC automático:** extrair os blocos `heading_1/2/3` da resposta do Notion, gerar um slug para cada um e usar como anchor.
- **SEO:** metadata dinâmica (title, description, og:image) por post a partir das properties do Notion.
- **Stack sugerida:** Next.js (App Router) + Tailwind CSS + shadcn/ui + `lucide-react` (ícones) + Framer Motion (transições).
- Sem página de administração — a criação/edição de conteúdo acontece inteiramente no Notion; o Next.js só consome e renderiza.

---

## 13. Tokens Prontos para Implementação

### CSS custom properties

```css
:root {
  /* Marca */
  --color-primary: #800000;       /* Vinho */
  --color-secondary: #633A2C;     /* Café */
  --color-accent: #B8860B;        /* Dourado */
  --color-accent-soft: #B88A2C;   /* Dourado Suave */
  --color-surface-warm: #E0D6B8;  /* Areia */

  /* Neutros */
  --color-background: #FFFFFF;
  --color-background-alt: #EEE8D8; /* Areia Clara */
  --color-border: #E9E8E7;
  --color-ink: #241610;
  --color-ink-muted: #716864;

  /* Semânticas */
  --color-success: #4C7A5B;
  --color-error: #B23B3B;

  /* Raio */
  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;
  --radius-full: 9999px;

  /* Sombra */
  --shadow-sm: 0 2px 8px rgba(36, 22, 16, 0.06);
  --shadow-md: 0 8px 24px rgba(36, 22, 16, 0.08);
  --shadow-lg: 0 16px 48px rgba(36, 22, 16, 0.12);
}
```

### tailwind.config.js

```js
theme: {
  extend: {
    colors: {
      primary: '#800000',
      secondary: '#633A2C',
      accent: { DEFAULT: '#B8860B', soft: '#B88A2C' },
      surface: { warm: '#E0D6B8', alt: '#EEE8D8' },
      ink: { DEFAULT: '#241610', muted: '#716864' },
      border: '#E9E8E7',
    },
    fontFamily: {
      sans: ['var(--font-lora)', 'serif'],
      serif: ['var(--font-lora)', 'serif'],
    },
    borderRadius: {
      sm: '0.375rem',
      md: '0.625rem',
      lg: '1rem',
      xl: '1.5rem',
    },
  },
},
```

### Carregamento da fonte (next/font)

```ts
import { Lora } from 'next/font/google';

export const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-lora',
});
```

---

*Documento pronto para ser usado como briefing no Claude Design ou como referência de implementação no projeto Next.js.*
