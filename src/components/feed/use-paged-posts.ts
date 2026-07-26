import { useMemo } from 'react'
import { useRouter } from 'next/router'
import type { UrlObject } from 'url'
import type { PostSummary } from '@/lib/data/types'
import type { SortValue } from '@/components/ui/sort-select'

function parseSort(raw: unknown): SortValue {
  return raw === 'antigos' || raw === 'lidos' ? raw : 'recentes'
}

function parsePage(raw: unknown): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1
}

function sortPosts(posts: PostSummary[], sort: SortValue): PostSummary[] {
  const copy = [...posts]
  switch (sort) {
    case 'antigos':
      return copy.sort((a, b) => a.date.localeCompare(b.date))
    case 'lidos':
      return copy.sort(
        (a, b) => b.readingTime - a.readingTime || b.date.localeCompare(a.date)
      )
    default:
      return copy.sort((a, b) => b.date.localeCompare(a.date))
  }
}

/**
 * Ordenação + paginação client-side sincronizadas com a URL (`?page`, `?sort`).
 * Mantém deep-link e navegação por histórico sem refetch (dados já vêm do SSG).
 */
export function usePagedPosts(posts: PostSummary[], pageSize = 12, sortable = true) {
  const router = useRouter()
  const sort = sortable ? parseSort(router.query.sort) : 'recentes'
  const requestedPage = parsePage(router.query.page)

  const sorted = useMemo(() => sortPosts(posts, sort), [posts, sort])
  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requestedPage, totalPages)
  const items = sorted.slice((page - 1) * pageSize, page * pageSize)

  const buildQuery = (next: Record<string, string | number | undefined>) => {
    const query: Record<string, string | number> = {}
    for (const [k, v] of Object.entries({ ...router.query, ...next })) {
      if (v !== undefined && v !== '' && typeof v !== 'object') query[k] = v as string
    }
    return query
  }

  const hrefForPage = (n: number): UrlObject => ({
    pathname: router.pathname,
    query: buildQuery({ page: n === 1 ? undefined : n }),
  })

  const setSort = (s: SortValue) => {
    router.replace(
      { pathname: router.pathname, query: buildQuery({ sort: s === 'recentes' ? undefined : s, page: undefined }) },
      undefined,
      { shallow: true, scroll: false }
    )
  }

  return { items, page, totalPages, total, sort, setSort, hrefForPage }
}
