import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import type { Category } from '@/lib/data/types'
import { cn } from '@/lib/utils/cn'

export function CategoriesDropdown({
  categories,
  active,
}: {
  categories: Category[]
  active?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          'flex items-center gap-1.5 py-1.5 text-[15px] transition-colors hover:text-accent',
          active || open ? 'text-primary' : 'text-ink'
        )}
      >
        Categorias
        <ChevronDown
          className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-[-16px] top-10 z-50 w-72 animate-pop rounded-lg border border-border bg-surface p-2 shadow-lg"
        >
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/categoria/${c.slug}`}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-md px-3 py-2.5 text-[15px] text-ink transition-colors hover:bg-surface-alt hover:text-primary"
            >
              <span>{c.name}</span>
              <span className="tabular-nums text-small font-medium text-ink-muted">
                {c.count}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
