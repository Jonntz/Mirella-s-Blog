# Mirella's Blog

Blog editorial de **gestão empresarial** — Next.js (Pages Router) + API oficial do Notion + Tailwind,
implementado a partir do design do Claude Design e do sistema de design em
[mirellas-design-system.md](mirellas-design-system.md).

## Destaques
- **Categorias dinâmicas** vindas de uma base própria no Notion, ordenáveis (campo `Order`) e refletidas no menu.
- **Posts** criados no Notion, vinculados a uma categoria via *relation*.
- Todas as telas do design: home (hero + recentes), todas as postagens (filtro/ordenação/paginação),
  todas as categorias, posts por categoria, página de post (progresso de leitura, TOC, compartilhamento,
  relacionados) e 404.
- **Tema claro/escuro** com persistência e `prefers-color-scheme`; busca ⌘K (command palette); tipografia Lora.
- **Camada de dados desacoplada**: roda com **mock** por padrão e troca para o **Notion** só preenchendo
  o `.env` — sem mudança de código.

## Rodando
```bash
yarn install
yarn dev      # http://localhost:3000 (usa dados mock)
```
```bash
yarn build && yarn start   # produção (SSG + ISR)
```

## Ligar o Notion
Preencha `NOTION_TOKEN`, `NOTION_POSTS_DB_ID` e `NOTION_CATEGORIES_DB_ID` no `.env`
(modelo em `.env.example`). Passo a passo e schema das bases em **[NOTION-SETUP.md](NOTION-SETUP.md)**.

## Estrutura
- `src/pages` — rotas (Pages Router) + `api/search`.
- `src/components` — UI (`ui/`), chrome (`layout/`), cards, e componentes da página de post (`post/`).
- `src/lib/data` — `types`, `mock`, `notion` (adapter oficial) e `index` (API pública + seleção de fonte).
- `src/styles/globals.css` + `tailwind.config.js` — tokens do design (claro/escuro via CSS variables).

Notas de progresso e decisões de arquitetura em **[CLAUDE.md](CLAUDE.md)**.
