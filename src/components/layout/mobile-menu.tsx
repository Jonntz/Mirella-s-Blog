import { useEffect } from 'react'
import Link from 'next/link'
import { Moon, Sun, X } from 'lucide-react'
import type { Category } from '@/lib/data/types'
import { useTheme } from '@/components/theme-provider'

export function MobileMenu({
  open,
  onClose,
  categories,
}: {
  open: boolean
  onClose: () => void
  categories: Category[]
}) {
  const { theme, mounted, toggle } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[120] lg:hidden">
      <div
        className="absolute inset-0 bg-[rgba(36,22,16,0.4)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div className="absolute right-0 top-0 flex h-full w-[82%] max-w-[340px] animate-pop flex-col gap-1.5 overflow-y-auto bg-surface p-5 shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[19px] font-bold tracking-[-0.02em] text-primary">
            Mirella&apos;s
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface-alt"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <Link
          href="/posts"
          onClick={onClose}
          className="rounded-md px-3 py-3.5 text-[17px] text-ink transition-colors hover:bg-surface-alt"
        >
          Todas as Postagens
        </Link>
        <Link
          href="/categorias"
          onClick={onClose}
          className="rounded-md px-3 py-3.5 text-[17px] text-ink transition-colors hover:bg-surface-alt"
        >
          Todas as Categorias
        </Link>

        <span className="mb-1.5 mt-3.5 px-3 text-caption font-medium uppercase tracking-[0.02em] text-ink-muted">
          Categorias
        </span>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/categoria/${c.slug}`}
            onClick={onClose}
            className="flex items-center justify-between rounded-md px-3 py-3 text-base text-ink transition-colors hover:bg-surface-alt"
          >
            <span>{c.name}</span>
            <span className="text-small text-ink-muted">{c.count}</span>
          </Link>
        ))}

        <button
          type="button"
          onClick={toggle}
          className="mt-auto flex items-center justify-between rounded-md border border-border px-3 py-3.5 text-base text-ink"
        >
          <span>{mounted && isDark ? 'Modo claro' : 'Modo escuro'}</span>
          {mounted && isDark ? (
            <Sun className="h-4 w-4 text-accent" aria-hidden />
          ) : (
            <Moon className="h-4 w-4 text-accent" aria-hidden />
          )}
        </button>
      </div>
    </div>
  )
}
