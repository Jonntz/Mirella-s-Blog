# Mirella's Blog

Blog editorial de **gestão empresarial** — Next.js (Pages Router) + Notion (API oficial) + Tailwind.
Reconstruído a partir do design do Claude Design (`Mirellas Blog.dc.html`) e do documento
`mirellas-design-system.md` (raiz).

> Este arquivo é a **memória de progresso** da reconstrução e também serve como documentação do repo.
> A cada tarefa concluída, registrar aqui o que foi feito.

## Stack
- **Next.js 16** (Pages Router, getStaticProps/ISR, Turbopack) + **React 18** + **TypeScript**.
- **ESLint 9** em flat config (`eslint.config.mjs`) — `next lint` não existe mais no Next 16; `lint` roda `eslint .`.
- **`sharp`** — otimização de imagem do Next + geração da imagem de compartilhamento (`/api/og-image`).
- **Tailwind CSS** com tokens em CSS variables (tema claro/escuro).
- **`@notionhq/client`** (API oficial) — ativado apenas quando as env vars existem.
- **`lucide-react`** (ícones), **`github-slugger`** (slugs de TOC), fontes **Lora** + **IBM Plex Mono** via `next/font`.

## Arquitetura de dados (mock → Notion)
A UI nunca fala direto com o Notion. Tudo passa por `src/lib/data/`:
- `types.ts` — tipos normalizados (`Category`, `PostSummary`, `Post`, `ContentBlock`).
- `mock.ts` — dados de exemplo (portados do protótipo).
- `notion.ts` — adapter da API oficial (mappers Notion → tipos normalizados).
- `index.ts` — API pública. **Fonte escolhida por env:** se `NOTION_TOKEN` + `NOTION_POSTS_DB_ID` +
  `NOTION_CATEGORIES_DB_ID` estiverem definidas → Notion; senão → **mock**.

### Schema Notion (bases separadas)
- **Categorias:** `Name` (title) · `Slug` (rich_text) · `Description` (rich_text) · `Order` (number, ordena o menu) · `Published` (checkbox).
- **Posts:** `Title` · `Slug` · `Category` (**relation → Categorias**) · `Excerpt` · `Cover` · `Date` · `Author` · `Tags` (multi_select) · `Published`. Corpo = blocos da página.

## Rotas
| Rota | Tela |
|---|---|
| `/` | Homepage (hero + recentes) |
| `/posts` | Todas as Postagens (paginação/ordenação client-side via `?page`/`?sort`) |
| `/categorias` | Todas as Categorias |
| `/categoria/[slug]` | Postagens por Categoria (paginação client-side via `?page`) |
| `/post/[slug]` | Página de Post |
| `/sobre` | Sobre a autora |
| `/404` | Não encontrada |
| `/api/search` | Busca ⌘K |
| `/api/notion-image/[kind]/[id]` | Proxy de arquivos do Notion (`page` = capa, `block` = imagem inline) |
| `/api/og-image/[slug]` | Imagem de compartilhamento do post (768×512, sem corte) |
| `/sitemap.xml`, `/robots.txt` | Gerados dinamicamente a partir de `NEXT_PUBLIC_SITE_URL` |

> **Nota de rota:** paginação/ordenação são **client-side sincronizadas na URL** (`?page`, `?sort`) em vez
> de rotas `/page/[n]` — cada página SSG carrega todos os resumos e fatia no cliente (hook
> `usePagedPosts`). Dá deep-link + histórico sem refetch, e evita duplicar rotas.

## Tema
Tokens de cor em CSS variables: `:root` (claro) e `[data-theme="dark"]` (escuro). Toggle persiste em
`localStorage` e respeita `prefers-color-scheme`. Script anti-FOUC em `_document`.

---

## Progresso

### Fase 0 — Fundação ✅
- [x] **0.1** — `CLAUDE.md` criado (visão geral, schema, rotas, checklist).
- [x] **0.2** — Deps atualizadas (Next 14.2 / React 18 / TS 5) + `@notionhq/client`, `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`, `github-slugger`. **Yarn 4** com `nodeLinker: node-modules` (`.yarnrc.yml`).
- [x] **0.3** — Scaffold `ijjk` removido; `next.config.js` limpo (sem hack build-rss; `images.remotePatterns` p/ Notion/Unsplash); `tsconfig.json` com alias `@/*` e strict.
- [x] **0.4** — `tailwind.config.js` (cores via CSS vars + escala de tipografia fluida, sombras, motion) + `src/styles/globals.css` (tokens claro/escuro, foco Dourado, `.ph`, reduced-motion).
- [x] **0.5** — Fontes `next/font` (Lora + IBM Plex Mono) em `src/lib/fonts.ts`; `ThemeProvider` (`src/components/theme-provider.tsx`) com toggle/persistência/prefers-color-scheme; anti-FOUC em `_document.tsx`; `_app.tsx` monta provider + fontes + `globals.css`.

### Fase 1 — Dados mock ✅
- [x] **1** — Camada de dados:
  - `src/lib/data/types.ts` — tipos normalizados (`RichSpan`, `ContentBlock`, `TocItem`, `Category`, `PostSummary`, `Post`, `PagedResult`, `SearchGroup`, contrato `DataSource`).
  - `src/lib/data/mock.ts` — 28 posts + 7 categorias (portados/expandidos do protótipo); post de Tecnologia com conteúdo real, demais com conteúdo genérico coerente; TOC/reading time derivados.
  - `src/lib/data/index.ts` — API pública (`getCategories`, `getPosts`, `getRecentPosts`, `getFeaturedPost`, `getAllPostSlugs`, `getPostBySlug`, `getRelatedPosts`, `searchPosts`) + seletor de fonte por env (`hasNotionEnv`) com import dinâmico de `notion.ts`.
  - `src/lib/data/notion.ts` — **stub** do adapter oficial (implementado na Fase 6).
  - Utils: `src/lib/utils/{slug,reading-time,format}.ts`. Contagem de categorias **derivada** dos posts.

### Fase 2 — Componentes base + layout ✅
- [x] **2** — UI base (`ui/`: `button`, `badge`, `breadcrumb`, `pagination`, `sort-select`, `skeleton`, `cover`, `container`);
  layout (`layout/`: `navbar` full/compact/minimal + `categories-dropdown` + `theme-toggle` + `search-trigger` + `mobile-menu`,
  `footer`, `layout`, `search-context`, `search-modal`); `seo`; `/api/search`; `lib/layout-props` (`getLayoutProps` + ISR).

### Fase 3 — Telas de feed ✅
- [x] **3** — `Hero`, `PostCard`, `CategoryCard`, `PostGrid`; hook `feed/use-paged-posts` (sort/paginação client-side);
  páginas `/` (index), `/posts`, `/categorias`, `/categoria/[slug]` (getStaticPaths + fallback blocking).
  **Build validado:** `yarn build` gera 12 páginas (ISR 3600s), strict TS + ESLint OK, `next/font` OK.

### Fase 4 — Página de post ✅
- [x] **4** — `post/`: `article-body` (renderizador de `ContentBlock[]` + rich text), `toc` (sidebar + acordeão),
  `use-reading-progress` (progresso + heading ativo), `reading-progress`, `share` (rail/row + links reais + copiar),
  `post-extras` (`TagList`/`AuthorBio`/`RelatedPosts`); `PostCard` ganhou variante `compact`; página `/post/[slug]`
  (getStaticPaths + fallback blocking, SEO article). **Build OK: 40 páginas** (28 posts).

### Fase 5 — 404 + polimento ✅
- [x] **5** — `pages/404.tsx` (nav minimal, busca abre ⌘K, artigos recentes). A11y/responsividade cobertas ao longo:
  foco Dourado global, HTML semântico (`nav`/`main`/`article`/`aside`), navegação por teclado (busca/menu/TOC),
  `prefers-reduced-motion`, tipografia fluida e grids 1/2/3.
  **Smoke test (`next start`):** todas as rotas 200, rota inexistente 404, `/api/search` OK, anti-FOUC + tokens dark presentes.

### Fase 6 — Vinculação Notion (por último) ✅
- [x] **6** — `src/lib/data/notion.ts` implementado (client oficial + `queryAll`/`fetchBlocks`, mappers tolerantes a
  nomes PT/EN, blocos→`ContentBlock[]`, TOC + reading time, cache TTL 60s). `.env`/`.env.example` com as 3 vars
  (vazias = mock). Doc **[NOTION-SETUP.md](NOTION-SETUP.md)** com schema das duas bases e passo a passo.
  Build OK (adapter compila; permanece inerte sem env).

---

### Ajustes pós-lançamento
- [x] **Autora** — nome unificado para **Mirella Ferreira Oliveira** (`mock.ts` + fallback do `notion.ts`);
  foto real (`assets/Mirella.jpg`) via novo `src/components/author-avatar.tsx` (`next/image`, decorativa/`alt=""`).
  Aparece na bio do post (56px, substituindo o placeholder "foto") e como avatar no byline do hero e do post (24px).
  A foto original (2600×4624, ~17 MB, com EXIF Orientation que quebrava o import do Next) foi **normalizada**
  (`-auto-orient -strip -resize x1000 -q82` → 562×1000, ~108 KB); backup do original ficou fora do repo.
- [x] **Compartilhamento** — `post/share.tsx` agora usa os **ícones das redes** (`assets/{whatsapp,instagram,facebook,twitter,linkedin}.png`)
  no lugar das abreviaturas, na ordem **WhatsApp · Instagram · Facebook · Twitter · LinkedIn** + "Copiar link".
  Os badges já são circulares (o próprio ícone é o botão) com `ring` p/ contraste no tema escuro (ex.: badge preto do X).
  Instagram não permite compartilhar link por URL → o ícone abre `INSTAGRAM_PROFILE_URL` (placeholder, ajustar p/ o @ real).
- [x] Alias `@assets/*` → `./assets/*` no `tsconfig.json` (imports estáticos de imagem da raiz). **Build OK (40 páginas).**

### Conexão com o Notion (mock → live) ✅
- [x] `.env` preenchido (Posts + Categorias) — blog lê do Notion. `.env` **removido do versionamento** (`git rm --cached`),
  já coberto pelo `.gitignore` (nenhum token no histórico).
- [x] Script **`yarn notion:check`** (`scripts/notion-check.mjs`) — valida token, lista bancos com IDs e diagnostica erros
  (inclui o de múltiplas data sources).
- [x] **Fallback p/ "múltiplas data sources"** em `notion.ts`: o Notion novo pode dividir um banco em várias *data sources*
  (não suportadas na API estável `2022-06-28`). `queryAll` tenta `databases.query`; se vier
  `multiple_data_sources_for_database`, consulta cada `child_data_source_id` via API `2025-09-03`
  (`notionDataSources.request('data_sources/{id}/query')`) e junta os resultados. `quietLogger` silencia só esse aviso.
- [x] **Conteúdo de exemplo (seed):** `scripts/seed-notion.mjs` (`yarn notion:seed`) criou **5 categorias**
  (Finanças, Estratégia, Liderança, Marketing, Operações — reaproveitando as 2 linhas vazias) e **1 post por categoria**
  (com capa Unsplash, excerpt, tags, data e corpo real). Idempotente (não duplica por slug), cria na *data source* certa.
- [x] **Fix de serialização** em `notion.ts`: `mapRich`/bloco de imagem retornavam `bold/caption: undefined`, e o Next
  não serializa `undefined` no `getStaticProps` (`Error serializing .post.content[...]`). Agora só inclui chaves verdadeiras.
  **Build live OK: 15 páginas** (5 posts + 5 categorias + base).
- [ ] Opcional (usuário): excluir a *data source* vazia do banco Categorias p/ zerar os warns.

### Footer + página Sobre ✅
- [x] Footer: removido o **Instagram**; **LinkedIn** e **Contato** apontam para o perfil da autora
  (`LINKEDIN_URL` em `src/lib/site.ts`, `target="_blank"`); **Sobre a autora** → `/sobre`.
- [x] Nova rota **`/sobre`** (`src/pages/sobre.tsx`) — foto (AuthorAvatar), nome, papel e bio editorial + CTAs
  (LinkedIn / Ler artigos). **Texto provisório**: o LinkedIn bloqueia scraping (HTTP 999), então a bio foi escrita
  a partir do contexto conhecido (Gestão Empresarial + Marketing + posicionamento do blog); refinar com dados reais.
  → Substituído pelo texto real da autora (ver abaixo).

### SEO, segurança, Next 16 e compartilhamento ✅
- [x] **Menu mobile não abria**: o drawer (`fixed inset-0`) estava dentro do `<header>` com `backdrop-blur`, que cria
  containing block para `position: fixed` — o painel ficava preso à altura da navbar. `MobileMenu` agora é irmão do header.
- [x] **SEO**: `seo.tsx` com canonical (sem `?page`/`?sort`), OG/Twitter completos (`og:image:width/height/type`),
  JSON-LD (`WebSite` sempre; `Article` + `BreadcrumbList` em post/categoria); `sitemap.xml` e `robots.txt` dinâmicos
  (só `/api/search` fica fora — os endpoints de imagem precisam ser crawláveis). **`NEXT_PUBLIC_SITE_URL`** obrigatória
  em produção (configurada na Vercel como `https://www.mirellaferreira.com.br`); sem ela cai em `localhost:3000`.
- [x] **Segurança**: headers em `next.config.js` (CSP, HSTS, X-Frame-Options, nosniff, Referrer/Permissions-Policy),
  `poweredByHeader: false`. CSP usa `'unsafe-inline'` por causa do script anti-FOUC + dados de hidratação.
- [x] **Next 14 → 16** (React 18 mantido, aceito pelo peer dep): ESLint flat config; `data-scroll-behavior="smooth"` no
  `<Html>` (o Next 16 parou de neutralizar o `scroll-behavior: smooth` global na navegação); `tsconfig` com
  `jsx: react-jsx` (exigido pelo Turbopack). Regra `react-hooks/set-state-in-effect` desligada (pegava padrões legítimos).
- [x] **Links do Notion expiram (~1h)**: capas/imagens hospedadas no Notion passam por `/api/notion-image`, que resolve
  a URL assinada fresca e retransmite os bytes (cache em memória 30min). Arquivos `external` (Unsplash) seguem diretos.
- [x] **Imagem de compartilhamento**: `/api/og-image/[slug]` gera 768×512 com `fit: contain` (nunca corta).
  Usa `getPostCoverBySlug` → query filtrada pela property `Slug` (não o `loadAll()` com corpo de todos os posts,
  que levava 5s+ e estourava o timeout do crawler do WhatsApp). Capa na página do post em **3:2** (antes 21:9 cortava).
- [x] **Compartilhamento preso no primeiro post**: `share.tsx` guardava `window.location.href` só no mount; entre dois
  posts o Next reaproveita a página, então a URL não mudava. Agora é derivada de `router.asPath` via `canonicalUrl()`
  (`src/lib/site.ts`), a mesma do `og:url`.
- [x] **Viewport** declarado em `_app.tsx` via `next/head` (no `_document` duplicava a tag padrão do Next).
- [x] **Autora**: nova foto em `assets/Mirella.jpg` (751×1000) e texto real da bio em `/sobre` (Fatec Cotia).

---

## Estado
Blog no ar em **https://www.mirellaferreira.com.br** (Vercel, deploy automático a cada push na `main`),
lendo do **Notion**. Sem as env vars do Notion, roda em modo **mock** (ver `NOTION-SETUP.md`).
Atenção: o build com muitos workers pode tomar **rate limit do Notion (429)** — cada worker busca o banco inteiro.

---

## Comandos
```bash
yarn dev      # desenvolvimento (usa mock sem env vars do Notion)
yarn build    # type-check + build SSG
yarn start    # produção
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
