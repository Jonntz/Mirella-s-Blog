/* ==========================================================================
   Tipos normalizados — a UI só conhece estes tipos, nunca a forma do Notion.
   Tanto o mock quanto o adapter do Notion produzem exatamente estas estruturas.
   ========================================================================== */

/** Trecho de texto rico com anotações (mapeia 1:1 com rich_text do Notion). */
export type RichSpan = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strikethrough?: boolean
  code?: boolean
  href?: string | null
}

export type ContentBlock =
  | { type: 'paragraph'; rich: RichSpan[] }
  | { type: 'heading'; level: 2 | 3; text: string; id: string }
  | { type: 'quote'; rich: RichSpan[] }
  | { type: 'list'; ordered: boolean; items: RichSpan[][] }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'divider' }

/** Item do índice automático (TOC), extraído dos headings H2/H3. */
export type TocItem = { id: string; label: string; level: 2 | 3 }

export type Category = {
  id: string
  name: string
  slug: string
  description: string
  /** Ordem de exibição no menu — controlada no Notion (propriedade `Order`). */
  order: number
  /** Nº de posts publicados — derivado (não armazenado). */
  count: number
}

/** Referência leve à categoria dentro de um post. */
export type CategoryRef = { name: string; slug: string }

export type Cover = { src: string | null; alt: string }

/** Dados de card/listagem (sem o corpo do artigo). */
export type PostSummary = {
  id: string
  slug: string
  title: string
  excerpt: string
  category: CategoryRef
  author: string
  /** Data de publicação em ISO (YYYY-MM-DD). */
  date: string
  /** Tempo de leitura em minutos. */
  readingTime: number
  cover: Cover
}

/** Post completo (página de artigo). */
export type Post = PostSummary & {
  content: ContentBlock[]
  toc: TocItem[]
  tags: string[]
}

export type PagedResult<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

/** Resultados da busca agrupados por categoria (command palette ⌘K). */
export type SearchGroup = { category: string; items: PostSummary[] }

/**
 * Contrato de fonte de dados. `mock` e `notion` implementam exatamente isto;
 * a lógica de paginação/filtro/busca/contagem vive em `data/index.ts`.
 */
export interface DataSource {
  fetchCategories(): Promise<Category[]>
  fetchPostSummaries(): Promise<PostSummary[]>
  fetchPostBySlug(slug: string): Promise<Post | null>
  /**
   * Caminho rápido só para a URL da capa (sem corpo/blocos do post) — usado
   * pelo endpoint de imagem de compartilhamento, onde latência é crítica
   * (crawlers do WhatsApp/LinkedIn têm timeout curto).
   */
  fetchPostCoverUrl(slug: string): Promise<string | null>
}
