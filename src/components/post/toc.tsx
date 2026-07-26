import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { TocItem } from '@/lib/data/types'
import { cn } from '@/lib/utils/cn'

function itemClass(item: TocItem, active: boolean) {
  return cn(
    'border-l-2 py-2 pl-3.5 text-small leading-snug transition-colors text-pretty',
    item.level === 3 && 'pl-7',
    active
      ? 'border-accent font-semibold text-ink'
      : 'border-border text-ink-muted hover:text-ink'
  )
}

/** TOC lateral sticky (desktop ≥1024px). */
export function TocSidebar({
  items,
  activeId,
  progressPct,
}: {
  items: TocItem[]
  activeId: string
  progressPct: number
}) {
  if (items.length === 0) return null
  return (
    <aside className="sticky top-[120px] hidden self-start border-l border-border pl-6 lg:block">
      <span className="mb-3.5 block text-caption font-medium uppercase tracking-[0.02em] text-ink-muted">
        Neste artigo
      </span>
      <nav className="flex flex-col">
        {items.map((t) => (
          <a key={t.id} href={`#${t.id}`} className={itemClass(t, activeId === t.id)}>
            {t.label}
          </a>
        ))}
      </nav>
      <div className="mt-7 border-t border-border pt-5 text-[13px] tabular-nums text-ink-muted">
        {progressPct}% lido
      </div>
    </aside>
  )
}

/** TOC em acordeão (mobile <1024px). */
export function TocAccordion({
  items,
  activeId,
}: {
  items: TocItem[]
  activeId: string
}) {
  const [open, setOpen] = useState(true)
  if (items.length === 0) return null
  return (
    <div className="overflow-hidden rounded-md border border-border lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between bg-surface-alt px-4 py-3.5 text-[15px] font-semibold text-ink"
      >
        Neste artigo
        <ChevronDown
          className={cn('h-4 w-4 text-accent transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      {open && (
        <nav className="flex flex-col p-2">
          {items.map((t) => (
            <a key={t.id} href={`#${t.id}`} className={itemClass(t, activeId === t.id)}>
              {t.label}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}
