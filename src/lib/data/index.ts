import type {
  Category,
  DataSource,
  PagedResult,
  Post,
  PostSummary,
  SearchGroup,
} from './types'
import { MOCK_CATEGORIES, MOCK_POSTS } from './mock'

/* ==========================================================================
   API pública de dados — as páginas (getStaticProps) só falam com este módulo.
   A fonte é escolhida por env: Notion se configurado, senão mock.
   ========================================================================== */

export const DEFAULT_PAGE_SIZE = 12
export const HOME_FEED_SIZE = 9

export function hasNotionEnv(): boolean {
  return Boolean(
    process.env.NOTION_TOKEN &&
      process.env.NOTION_POSTS_DB_ID &&
      process.env.NOTION_CATEGORIES_DB_ID
  )
}

/** Fonte mock (padrão até o Notion ser vinculado na Fase 6). */
const mockSource: DataSource = {
  async fetchCategories() {
    return MOCK_CATEGORIES
  },
  async fetchPostSummaries() {
    return MOCK_POSTS.map(toSummary)
  },
  async fetchPostBySlug(slug) {
    return MOCK_POSTS.find((p) => p.slug === slug) ?? null
  },
  async fetchPostCoverUrl(slug) {
    return MOCK_POSTS.find((p) => p.slug === slug)?.cover.src ?? null
  },
}

let cachedSource: DataSource | null = null
async function getSource(): Promise<DataSource> {
  if (cachedSource) return cachedSource
  if (hasNotionEnv()) {
    const { notionSource } = await import('./notion')
    cachedSource = notionSource
  } else {
    cachedSource = mockSource
  }
  return cachedSource
}

function toSummary(post: Post): PostSummary {
  const { id, slug, title, excerpt, category, author, date, readingTime, cover } = post
  return { id, slug, title, excerpt, category, author, date, readingTime, cover }
}

function byDateDesc(a: PostSummary, b: PostSummary): number {
  return b.date.localeCompare(a.date)
}

async function allSummaries(): Promise<PostSummary[]> {
  const src = await getSource()
  const posts = await src.fetchPostSummaries()
  return [...posts].sort(byDateDesc)
}

/* ------------------------------- categorias -------------------------------- */

/** Categorias ordenadas por `order`, com contagem derivada dos posts. */
export async function getCategories(): Promise<Category[]> {
  const src = await getSource()
  const [categories, summaries] = await Promise.all([
    src.fetchCategories(),
    allSummaries(),
  ])
  const counts = new Map<string, number>()
  for (const s of summaries) {
    counts.set(s.category.slug, (counts.get(s.category.slug) ?? 0) + 1)
  }
  return [...categories]
    .map((c) => ({ ...c, count: counts.get(c.slug) ?? 0 }))
    .sort((a, b) => a.order - b.order)
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories()
  return categories.find((c) => c.slug === slug) ?? null
}

/* --------------------------------- posts ----------------------------------- */

type GetPostsOptions = {
  page?: number
  pageSize?: number
  categorySlug?: string
}

export async function getPosts({
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  categorySlug,
}: GetPostsOptions = {}): Promise<PagedResult<PostSummary>> {
  let items = await allSummaries()
  if (categorySlug) {
    items = items.filter((p) => p.category.slug === categorySlug)
  }
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, page), totalPages)
  const start = (current - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageSize,
    total,
    totalPages,
  }
}

/** Todos os posts (resumos) ordenados por data desc — para páginas com paginação client-side. */
export async function getAllPostSummaries(): Promise<PostSummary[]> {
  return allSummaries()
}

/** Posts mais recentes (feed da home), opcionalmente excluindo um slug. */
export async function getRecentPosts(
  limit = HOME_FEED_SIZE,
  excludeSlug?: string
): Promise<PostSummary[]> {
  const items = await allSummaries()
  return items.filter((p) => p.slug !== excludeSlug).slice(0, limit)
}

/** Post em destaque = o mais recente. */
export async function getFeaturedPost(): Promise<PostSummary | null> {
  const items = await allSummaries()
  return items[0] ?? null
}

export async function getAllPostSlugs(): Promise<string[]> {
  const items = await allSummaries()
  return items.map((p) => p.slug)
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const src = await getSource()
  return src.fetchPostBySlug(slug)
}

/** Só a URL (fresca, não-proxeada) da capa — rápido, sem corpo do post. Ver `/api/og-image`. */
export async function getPostCoverBySlug(slug: string): Promise<string | null> {
  const src = await getSource()
  return src.fetchPostCoverUrl(slug)
}

/** Relacionados: mesma categoria (exclui o próprio), completando com recentes. */
export async function getRelatedPosts(
  post: Pick<PostSummary, 'slug' | 'category'>,
  limit = 3
): Promise<PostSummary[]> {
  const items = await allSummaries()
  const sameCat = items.filter(
    (p) => p.slug !== post.slug && p.category.slug === post.category.slug
  )
  const others = items.filter(
    (p) => p.slug !== post.slug && p.category.slug !== post.category.slug
  )
  return [...sameCat, ...others].slice(0, limit)
}

/* --------------------------------- busca ----------------------------------- */

export async function searchPosts(
  query: string,
  limitPerGroup = 4
): Promise<SearchGroup[]> {
  const q = query.trim().toLowerCase()
  const items = await allSummaries()
  const matched = q
    ? items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q)
      )
    : items.slice(0, 6) // estado vazio: posts recentes como sugestão

  const groups = new Map<string, PostSummary[]>()
  for (const p of matched) {
    const list = groups.get(p.category.name) ?? []
    if (list.length < limitPerGroup) list.push(p)
    groups.set(p.category.name, list)
  }
  return [...groups.entries()].map(([category, list]) => ({
    category,
    items: list,
  }))
}
