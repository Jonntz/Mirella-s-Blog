import { Client, LogLevel } from '@notionhq/client'
import GithubSlugger from 'github-slugger'
import type {
  Category,
  CategoryRef,
  ContentBlock,
  DataSource,
  Post,
  PostSummary,
  RichSpan,
} from './types'
import { slugify } from '@/lib/utils/slug'
import { readingTimeFromBlocks } from '@/lib/utils/reading-time'

/* ==========================================================================
   Adapter da API oficial do Notion (@notionhq/client).
   Só é carregado (import dinâmico em data/index.ts) quando as três env vars
   existem — em modo mock este arquivo nunca executa.

   Schema esperado (nomes PT ou EN aceitos):
   • Base Categorias: title · Slug · Description/Descrição · Order/Ordem · Published/Publicado
   • Base Posts: title · Slug · Category/Categoria (relation → Categorias) · Excerpt/Resumo ·
                 Cover/Capa (files) · Date/Data · Author/Autor · Tags · Published/Publicado
   Corpo do post = blocos da página.
   ========================================================================== */

// Silencia só o aviso esperado de "múltiplas data sources" (já tratado no
// fallback de queryAll); os demais logs do SDK seguem normais.
function quietLogger(level: LogLevel, message: string, extra: Record<string, unknown>) {
  const detail = (extra as { message?: unknown })?.message
  if (typeof detail === 'string' && detail.includes('multiple data sources')) return
  ;(level === LogLevel.ERROR ? console.error : console.warn)(
    `@notionhq/client ${level}:`,
    message,
    extra
  )
}

const notion = new Client({ auth: process.env.NOTION_TOKEN, logger: quietLogger })
// Cliente auxiliar na API 2025-09-03 — usado só como fallback quando o Notion
// dividiu um banco em várias "data sources" (a API estável não suporta isso).
const notionDataSources = new Client({
  auth: process.env.NOTION_TOKEN,
  notionVersion: '2025-09-03',
  logger: quietLogger,
})
const POSTS_DB = process.env.NOTION_POSTS_DB_ID as string
const CATEGORIES_DB = process.env.NOTION_CATEGORIES_DB_ID as string

// Respostas do Notion são tipadas como uniões grandes; usamos `any` nos acessos
// pontuais às properties e produzimos estritamente os tipos normalizados.

// ---- leitura tolerante de properties (nomes variam entre bases) ------------

function findProp(page: any, names: string[]): any {
  for (const n of names) {
    if (page?.properties?.[n]) return page.properties[n]
  }
  return undefined
}

function titleProp(page: any): any {
  return Object.values(page?.properties ?? {}).find((p: any) => p?.type === 'title')
}

function plainFromRich(rich: any[] = []): string {
  return rich.map((t) => t.plain_text).join('')
}

function richTextOf(prop: any): string {
  return plainFromRich(prop?.rich_text ?? [])
}

function numberOf(prop: any): number | undefined {
  return typeof prop?.number === 'number' ? prop.number : undefined
}

function multiSelectOf(prop: any): string[] {
  return (prop?.multi_select ?? []).map((o: any) => o.name)
}

function relationIds(prop: any): string[] {
  return (prop?.relation ?? []).map((r: any) => r.id)
}

function dateOf(prop: any): string | undefined {
  return prop?.date?.start
}

function peopleName(prop: any): string | undefined {
  return prop?.people?.[0]?.name
}

/**
 * Caminho estável (não expira) para um arquivo hospedado no Notion — resolve
 * a URL assinada fresca sob demanda via `/api/notion-image` (ver aquele
 * arquivo para o porquê). Arquivos `external` (Unsplash etc.) não passam por
 * aqui: já são permanentes.
 */
function proxyUrl(kind: 'page' | 'block', id: string): string {
  return `/api/notion-image/${kind}/${id}`
}

/** Resolve o arquivo de capa "cru" (URL real, sem passar pelo proxy) — usado
 * tanto pelo mapeamento normal (que decide se proxeia) quanto pelo caminho
 * rápido do og-image (que já tem a página fresca em mãos e não precisa do
 * proxy pra si mesmo). */
function resolveCoverFile(page: any): { file: boolean; url: string } | null {
  const p = findProp(page, ['Cover', 'Capa', 'Imagem', 'cover'])
  const f = (p?.files ?? [])[0]
  if (f?.file?.url) return { file: true, url: f.file.url }
  if (f?.external?.url) return { file: false, url: f.external.url }
  if (page?.cover?.file?.url) return { file: true, url: page.cover.file.url }
  if (page?.cover?.external?.url) return { file: false, url: page.cover.external.url }
  return null
}

function coverUrl(page: any): string | null {
  const resolved = resolveCoverFile(page)
  if (!resolved) return null
  return resolved.file ? proxyUrl('page', page.id) : resolved.url
}

/** Considera publicado quando não há checkbox de publicação (só oculta se `false`). */
function isPublished(page: any): boolean {
  const p = findProp(page, ['Published', 'Publicado', 'Publicada', 'Publicar'])
  return p?.type === 'checkbox' ? p.checkbox !== false : true
}

// ---- rich text e blocos -----------------------------------------------------

function mapRich(rich: any[] = []): RichSpan[] {
  // Só inclui chaves verdadeiras — `undefined` quebra a serialização do getStaticProps.
  return rich.map((rt) => {
    const a = rt.annotations ?? {}
    const span: RichSpan = { text: rt.plain_text ?? '' }
    if (a.bold) span.bold = true
    if (a.italic) span.italic = true
    if (a.underline) span.underline = true
    if (a.strikethrough) span.strikethrough = true
    if (a.code) span.code = true
    if (rt.href) span.href = rt.href
    return span
  })
}

function blocksToContent(blocks: any[]): ContentBlock[] {
  const out: ContentBlock[] = []
  const slugger = new GithubSlugger()
  let i = 0

  while (i < blocks.length) {
    const b = blocks[i]
    const t = b.type

    // Agrupa itens de lista consecutivos do mesmo tipo num único bloco `list`.
    if (t === 'numbered_list_item' || t === 'bulleted_list_item') {
      const ordered = t === 'numbered_list_item'
      const items: RichSpan[][] = []
      while (i < blocks.length && blocks[i].type === t) {
        items.push(mapRich(blocks[i][t].rich_text))
        i++
      }
      out.push({ type: 'list', ordered, items })
      continue
    }

    switch (t) {
      case 'paragraph': {
        const rich = mapRich(b.paragraph.rich_text)
        if (rich.some((s) => s.text.trim())) out.push({ type: 'paragraph', rich })
        break
      }
      case 'heading_1':
      case 'heading_2':
      case 'heading_3': {
        const level = t === 'heading_3' ? 3 : 2
        const text = plainFromRich(b[t].rich_text)
        out.push({ type: 'heading', level, text, id: slugger.slug(text || 'secao') })
        break
      }
      case 'quote':
        out.push({ type: 'quote', rich: mapRich(b.quote.rich_text) })
        break
      case 'callout': {
        const rich = mapRich(b.callout.rich_text)
        if (rich.length) out.push({ type: 'quote', rich })
        break
      }
      case 'image': {
        const img = b.image
        const src = img.file?.url ? proxyUrl('block', b.id) : (img.external?.url ?? '')
        const caption = plainFromRich(img.caption)
        const image: Extract<ContentBlock, { type: 'image' }> = {
          type: 'image',
          src,
          alt: caption || 'imagem',
        }
        if (caption) image.caption = caption
        out.push(image)
        break
      }
      case 'code':
        out.push({
          type: 'code',
          language: b.code.language || '',
          code: plainFromRich(b.code.rich_text),
        })
        break
      case 'divider':
        out.push({ type: 'divider' })
        break
      default:
        break // toggles, embeds, etc. — ignorados por ora
    }
    i++
  }
  return out
}

async function fetchBlocks(pageId: string): Promise<any[]> {
  const all: any[] = []
  let cursor: string | undefined
  do {
    const res = await notion.blocks.children.list({
      block_id: pageId,
      start_cursor: cursor,
      page_size: 100,
    })
    all.push(...res.results)
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined
  } while (cursor)
  return all
}

/** Extrai os ids das data sources de um erro `multiple_data_sources_for_database`. */
function childDataSourceIds(e: any): string[] {
  try {
    const body = typeof e?.body === 'string' ? JSON.parse(e.body) : e?.body
    const ids = body?.additional_data?.child_data_source_ids
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

/** Query paginada de uma data source individual (API 2025-09-03). */
async function queryDataSource(dataSourceId: string): Promise<any[]> {
  const all: any[] = []
  let cursor: string | undefined
  do {
    const body: Record<string, unknown> = { page_size: 100 }
    if (cursor) body.start_cursor = cursor
    const res: any = await notionDataSources.request({
      path: `data_sources/${dataSourceId}/query`,
      method: 'post',
      body,
    })
    all.push(...res.results)
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined
  } while (cursor)
  return all
}

async function queryAll(databaseId: string): Promise<any[]> {
  try {
    const all: any[] = []
    let cursor: string | undefined
    do {
      const res = await notion.databases.query({
        database_id: databaseId,
        start_cursor: cursor,
        page_size: 100,
      })
      all.push(...res.results)
      cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined
    } while (cursor)
    return all
  } catch (e) {
    // Banco dividido em múltiplas data sources: a API estável recusa a query por
    // database_id — então consultamos cada data source (API nova) e juntamos.
    const dsIds = childDataSourceIds(e)
    if (dsIds.length) {
      const groups = await Promise.all(dsIds.map(queryDataSource))
      return groups.flat()
    }
    throw e
  }
}

/**
 * Query filtrada (1ª página só, sem paginar) — usada pelo caminho rápido do
 * og-image, que precisa de UMA página específica, não do banco inteiro.
 */
async function queryFiltered(databaseId: string, filter: any): Promise<any[]> {
  try {
    const res = await notion.databases.query({ database_id: databaseId, filter, page_size: 5 })
    return res.results
  } catch (e) {
    const dsIds = childDataSourceIds(e)
    if (dsIds.length) {
      const groups = await Promise.all(
        dsIds.map(async (id) => {
          const res: any = await notionDataSources.request({
            path: `data_sources/${id}/query`,
            method: 'post',
            body: { filter, page_size: 5 },
          })
          return res.results ?? []
        })
      )
      return groups.flat()
    }
    throw e
  }
}

// ---- mapeamento de páginas → tipos normalizados -----------------------------

function mapCategory(page: any): Category {
  const name = plainFromRich(titleProp(page)?.title ?? [])
  const slug = richTextOf(findProp(page, ['Slug', 'slug'])) || slugify(name)
  return {
    id: page.id,
    name,
    slug,
    description: richTextOf(findProp(page, ['Description', 'Descrição', 'Descricao', 'desc'])),
    order: numberOf(findProp(page, ['Order', 'Ordem', 'order'])) ?? 999,
    count: 0, // derivado em data/index.ts
  }
}

async function mapPost(page: any, catById: Map<string, CategoryRef>): Promise<Post> {
  const title = plainFromRich(titleProp(page)?.title ?? [])
  const slug = richTextOf(findProp(page, ['Slug', 'slug'])) || slugify(title)
  const catId = relationIds(findProp(page, ['Category', 'Categoria', 'Categorias']))[0]
  const category: CategoryRef = catById.get(catId) ?? {
    name: 'Sem categoria',
    slug: 'sem-categoria',
  }
  const authorProp = findProp(page, ['Author', 'Autor'])
  const date =
    dateOf(findProp(page, ['Date', 'Data', 'Publicado em', 'Published at'])) ??
    (page.created_time as string)
  const blocks = await fetchBlocks(page.id)
  const content = blocksToContent(blocks)

  return {
    id: page.id,
    slug,
    title,
    excerpt: richTextOf(findProp(page, ['Excerpt', 'Resumo', 'Descrição', 'Descricao'])),
    category,
    author: richTextOf(authorProp) || peopleName(authorProp) || 'Mirella Ferreira de Oliveira',
    date: date.slice(0, 10),
    readingTime: readingTimeFromBlocks(content),
    cover: { src: coverUrl(page), alt: title },
    content,
    toc: content
      .filter((b): b is Extract<ContentBlock, { type: 'heading' }> => b.type === 'heading')
      .map((b) => ({ id: b.id, label: b.text, level: b.level })),
    tags: multiSelectOf(findProp(page, ['Tags', 'Tag'])),
  }
}

// ---- carga com cache curto (reutiliza durante um build; refetch no ISR) ------

const TTL_MS = 60_000
let cache: { at: number; categories: Category[]; posts: Post[] } | null = null

async function loadAll() {
  if (cache && Date.now() - cache.at < TTL_MS) return cache

  const catPages = (await queryAll(CATEGORIES_DB)).filter(isPublished)
  const categories = catPages.map(mapCategory)
  const catById = new Map<string, CategoryRef>(
    categories.map((c) => [c.id, { name: c.name, slug: c.slug }])
  )

  const postPages = (await queryAll(POSTS_DB)).filter(isPublished)
  const posts = (await Promise.all(postPages.map((p) => mapPost(p, catById)))).sort(
    (a, b) => b.date.localeCompare(a.date)
  )

  cache = { at: Date.now(), categories, posts }
  return cache
}

function toSummary(post: Post): PostSummary {
  const { id, slug, title, excerpt, category, author, date, readingTime, cover } = post
  return { id, slug, title, excerpt, category, author, date, readingTime, cover }
}

/**
 * Acha a URL da capa (fresca, sem proxy) de UM post via query filtrada pelo
 * slug — sem paginar o banco inteiro nem buscar corpo/blocos. `null` quando o
 * schema não tem a property Slug preenchida (post cai no slug derivado do
 * título) — nesse caso o chamador cai para o caminho lento via `loadAll()`.
 */
async function fetchCoverFast(slug: string): Promise<string | null> {
  for (const propName of ['Slug', 'slug']) {
    try {
      const results = await queryFiltered(POSTS_DB, {
        property: propName,
        rich_text: { equals: slug },
      })
      const page = results.find(isPublished)
      if (page) return resolveCoverFile(page)?.url ?? null
    } catch {
      // nome/tipo de property não bate no schema — tenta a próxima variação
    }
  }
  return null
}

export const notionSource: DataSource = {
  async fetchCategories() {
    return (await loadAll()).categories
  },
  async fetchPostSummaries() {
    return (await loadAll()).posts.map(toSummary)
  },
  async fetchPostBySlug(slug) {
    return (await loadAll()).posts.find((p) => p.slug === slug) ?? null
  },
  async fetchPostCoverUrl(slug) {
    const fast = await fetchCoverFast(slug)
    if (fast) return fast
    const post = (await loadAll()).posts.find((p) => p.slug === slug)
    return post?.cover.src ?? null
  },
}
