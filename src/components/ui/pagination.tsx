import Link from 'next/link'
import type { UrlObject } from 'url'
import { cn } from '@/lib/utils/cn'

type Href = string | UrlObject

function pageWindow(current: number, total: number, size = 5): number[] {
  const half = Math.floor(size / 2)
  let start = Math.max(1, current - half)
  const end = Math.min(total, start + size - 1)
  start = Math.max(1, end - size + 1)
  const pages: number[] = []
  for (let n = start; n <= end; n++) pages.push(n)
  return pages
}

const arrowBase =
  'inline-flex h-11 items-center rounded-md border border-primary px-4 text-small text-cafe transition-colors hover:bg-surface-alt'
const arrowDisabled = 'pointer-events-none opacity-40'

export function Pagination({
  page,
  totalPages,
  hrefForPage,
}: {
  page: number
  totalPages: number
  hrefForPage: (page: number) => Href
}) {
  if (totalPages <= 1) return null
  const hasPrev = page > 1
  const hasNext = page < totalPages
  const pages = pageWindow(page, totalPages)

  return (
    <>
      {/* Desktop / tablet: numerada */}
      <div className="hidden items-center justify-center gap-2 sm:flex">
        {hasPrev ? (
          <Link href={hrefForPage(page - 1)} className={arrowBase} rel="prev">
            ‹ Anterior
          </Link>
        ) : (
          <span className={cn(arrowBase, arrowDisabled)} aria-disabled>
            ‹ Anterior
          </span>
        )}
        {pages.map((n) => {
          const active = n === page
          return (
            <Link
              key={n}
              href={hrefForPage(n)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'grid h-11 w-11 place-items-center rounded-md text-[15px] tabular-nums transition-colors',
                active
                  ? 'bg-primary-fill text-white'
                  : 'border border-primary text-primary hover:border-accent'
              )}
            >
              {n}
            </Link>
          )
        })}
        {hasNext ? (
          <Link href={hrefForPage(page + 1)} className={arrowBase} rel="next">
            Próxima ›
          </Link>
        ) : (
          <span className={cn(arrowBase, arrowDisabled)} aria-disabled>
            Próxima ›
          </span>
        )}
      </div>

      {/* Mobile: simplificada */}
      <div className="flex items-center justify-between gap-3 sm:hidden">
        {hasPrev ? (
          <Link href={hrefForPage(page - 1)} className={arrowBase} rel="prev">
            ‹ Anterior
          </Link>
        ) : (
          <span className={cn(arrowBase, arrowDisabled)} aria-disabled>
            ‹ Anterior
          </span>
        )}
        <span className="text-small tabular-nums text-ink-muted">
          Página {page} de {totalPages}
        </span>
        {hasNext ? (
          <Link href={hrefForPage(page + 1)} className={arrowBase} rel="next">
            Próxima ›
          </Link>
        ) : (
          <span className={cn(arrowBase, arrowDisabled)} aria-disabled>
            Próxima ›
          </span>
        )}
      </div>
    </>
  )
}
